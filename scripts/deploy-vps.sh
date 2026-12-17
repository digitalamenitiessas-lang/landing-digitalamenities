#!/usr/bin/env bash
#
# Despliega la landing en el VPS (2.25.185.242).
#
# Uso, como root en el servidor:
#     deploy-digitalamenities
#
# La copia que se ejecuta vive en /usr/local/bin/deploy-digitalamenities, y NO
# en el repo: bash lee el script mientras lo corre, así que si se ejecutara el
# del repo, el despliegue podría cambiarlo a mitad de camino.
# Si editás este archivo, reinstalá la copia:
#     install -m 755 scripts/deploy-vps.sh /usr/local/bin/deploy-digitalamenities
#
# Cómo funciona: la versión nueva se instala, se compila y se prueba en una
# carpeta aparte (landing-nueva). Recién si todo salió bien se intercambia con
# la que está sirviendo, y la que estaba queda en landing-anterior.
#   - Si algo falla antes del cambio, el sitio ni se entera.
#   - Si falla después, se vuelve solo a la versión anterior.
# No compilar nunca dentro de landing/: `next build` borra los estilos y los
# scripts que el sitio está sirviendo, y si falla quedan borrados.
#
# Para ensayar cambios de este script sin tocar el sitio, con otra carpeta y
# otro servicio: DEPLOY_BASE, DEPLOY_SERVICIO, DEPLOY_PUERTO, DEPLOY_PUERTO_PRUEBA.

set -euo pipefail

APP=digitalamenities
BASE=${DEPLOY_BASE:-/home/$APP}
SERVICIO=${DEPLOY_SERVICIO:-$APP}
PUERTO=${DEPLOY_PUERTO:-3080}
PUERTO_PRUEBA=${DEPLOY_PUERTO_PRUEBA:-3089}
NODEBIN=/opt/node22/bin

DIR=$BASE/landing
NUEVA=$BASE/landing-nueva
ANTERIOR=$BASE/landing-anterior

if [ "$(id -u)" -ne 0 ]; then
  echo "Correlo como root." >&2
  exit 1
fi

exec 9>"/run/lock/deploy-$SERVICIO.lock"
if ! flock -n 9; then
  echo "Ya hay otro despliegue en curso." >&2
  exit 1
fi

# Todo lo que toca el repo corre como el usuario de la app, nunca como root, y
# con prioridad baja: el VPS tiene un solo núcleo y otras apps encima.
# Es una lista y no solo una función para poder dejar un proceso de fondo y que
# $! sea el de node (nice, setpriv y env se reemplazan, no quedan en el medio).
COMO_APP=(
  nice -n 19 setpriv --reuid="$APP" --regid="$APP" --init-groups env
  HOME="/home/$APP"
  PATH="$NODEBIN:/usr/local/bin:/usr/bin:/bin"
  NEXT_TELEMETRY_DISABLED=1
)
como_app() {
  "${COMO_APP[@]}" "$@"
}

# La home puede responder 200 y estar rota igual, sin estilos ni scripts. Por
# eso también se pide cada archivo que la home necesita.
#     revisar <puerto> <segundos que se espera a que arranque>
revisar() {
  local url="http://127.0.0.1:$1" html="" archivos archivo

  for _ in $(seq 1 "$2"); do
    html=$(curl -fsS --max-time 10 "$url/" 2>/dev/null) && break
    html=""
    sleep 1
  done

  if [ -z "$html" ]; then
    echo "    la home no respondió 200" >&2
    return 1
  fi

  archivos=$(grep -oE '/_next/static/[^"\\ ]+\.(css|js)' <<<"$html" | sort -u || true)
  if [ -z "$archivos" ]; then
    echo "    la home no trae estilos ni scripts" >&2
    return 1
  fi

  for archivo in $archivos; do
    if ! curl -fsS -o /dev/null --max-time 10 "$url$archivo" 2>/dev/null; then
      echo "    no carga $archivo" >&2
      return 1
    fi
  done

  echo "    OK: la home y sus $(wc -l <<<"$archivos") archivos responden"
}

antes=""
prueba=""      # proceso del servidor de prueba
cambiando=no   # "si" desde que se toca la carpeta en uso hasta confirmar

volver() {
  echo "==> volviendo a la versión anterior ($antes)" >&2
  if [ -d "$ANTERIOR" ]; then
    [ ! -d "$DIR" ] || mv "$DIR" "$NUEVA"
    mv "$ANTERIOR" "$DIR"
  fi
  systemctl restart "$SERVICIO"
  if revisar "$PUERTO" 30; then
    echo "El sitio sigue en línea con $antes." >&2
  else
    echo "OJO: la versión anterior tampoco responde. Revisalo ya:" >&2
    systemctl status "$SERVICIO" --no-pager -l 2>&1 | tail -20 >&2
  fi
}

al_salir() {
  local codigo=$?
  set +e
  trap '' INT TERM HUP PIPE
  [ -z "$prueba" ] || kill "$prueba" 2>/dev/null
  if [ "$cambiando" = si ]; then
    volver
  elif [ "$codigo" -ne 0 ] && [ -n "$antes" ]; then
    echo "No se publicó nada: el sitio sigue con $antes." >&2
  fi
  exit "$codigo"
}
trap al_salir EXIT
trap 'exit 130' INT
trap 'exit 143' TERM HUP

# Solo pasa si el servidor se apagó justo en medio del intercambio.
if [ ! -d "$DIR" ] && [ -d "$ANTERIOR" ]; then
  echo "    un despliegue anterior quedó cortado: recupero la carpeta en uso"
  mv "$ANTERIOR" "$DIR"
fi

cd "$BASE"

antes=$(como_app git -C "$DIR" rev-parse --short HEAD)
echo "==> commit actual: $antes"

# Una modificación local es algo que alguien editó a mano en el servidor: ahí
# frenamos en vez de perderla. Menos el lockfile, que lo ensucia npm install.
otros=$(como_app git -C "$DIR" status --porcelain --untracked-files=no -- . ':!package-lock.json')
if [ -n "$otros" ]; then
  echo "ERROR: hay cambios locales en el servidor:" >&2
  echo "$otros" >&2
  echo "Revisalos a mano antes de desplegar." >&2
  exit 1
fi

echo "==> trayendo cambios de origin/main"
como_app git -C "$DIR" fetch --quiet origin main
if ! como_app git -C "$DIR" merge-base --is-ancestor HEAD origin/main; then
  echo "ERROR: el servidor tiene commits que no están en origin/main." >&2
  exit 1
fi

echo "==> preparando la carpeta nueva"
como_app rm -rf "$NUEVA"
como_app mkdir "$NUEVA"
como_app cp -a "$DIR/.git" "$NUEVA/.git"
como_app git -C "$NUEVA" reset --quiet --hard origin/main
# Lo que no está en git (un .env.local, por ejemplo) también pasa a la nueva.
como_app git -C "$DIR" ls-files -z --others -x node_modules -x .next -x '*.tsbuildinfo' |
  como_app rsync -a --from0 --files-from=- "$DIR/" "$NUEVA/"
# La caché de Next acelera la compilación y guarda las imágenes ya optimizadas.
if [ -d "$DIR/.next/cache" ]; then
  como_app mkdir "$NUEVA/.next"
  como_app cp -a "$DIR/.next/cache" "$NUEVA/.next/cache"
fi

despues=$(como_app git -C "$NUEVA" rev-parse --short HEAD)
if [ "$antes" = "$despues" ]; then
  echo "    sin cambios nuevos"
else
  echo "    $antes -> $despues"
fi

cd "$NUEVA"

# npm ci y no npm install: install poda del lockfile las variantes de sharp de
# otras plataformas, y entonces el lockfile deja de servir en Windows o en Mac.
# Si npm ci se queja de que el lockfile está desincronizado, hay que
# regenerarlo EN LINUX (npm install --package-lock-only) y commitearlo.
echo "==> dependencias (npm ci)"
como_app npm ci --no-audit --no-fund

echo "==> compilando"
como_app npm run build

echo "==> probando la versión nueva en el puerto $PUERTO_PRUEBA"
if [ -n "$(ss -ltnH "sport = :$PUERTO_PRUEBA")" ]; then
  echo "ERROR: el puerto $PUERTO_PRUEBA está ocupado." >&2
  exit 1
fi
"${COMO_APP[@]}" node node_modules/next/dist/bin/next start -H 127.0.0.1 -p "$PUERTO_PRUEBA" >/dev/null 9>&- &
prueba=$!
revisar "$PUERTO_PRUEBA" 30
kill "$prueba"
wait "$prueba" 2>/dev/null || true
prueba=""

echo "==> cambiando la versión en línea"
cd "$BASE"
como_app rm -rf "$ANTERIOR"
cambiando=si
mv "$DIR" "$ANTERIOR"
mv "$NUEVA" "$DIR"
systemctl restart "$SERVICIO"

# Arranca en un segundo o dos. Si en diez no está, mejor volver que insistir.
echo "==> verificando el sitio"
revisar "$PUERTO" 10
cambiando=no

echo
echo "Desplegado: $despues (la versión anterior, $antes, quedó en $ANTERIOR)"
