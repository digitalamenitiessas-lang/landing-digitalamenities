#!/usr/bin/env bash
#
# Despliega la landing en el VPS (2.25.185.242).
#
# Uso, como root en el servidor:
#     deploy-digitalamenities
#
# La copia que se ejecuta vive en /usr/local/bin/deploy-digitalamenities, y NO
# en el repo: bash lee el script mientras lo corre, así que si se ejecutara el
# del repo, el `git pull` podría cambiarlo a mitad de camino.
# Si editás este archivo, reinstalá la copia:
#     install -m 755 scripts/deploy-vps.sh /usr/local/bin/deploy-digitalamenities
#
# Propiedad importante: si la compilación falla, NO se reinicia nada y el sitio
# sigue sirviendo la versión anterior.

set -euo pipefail

APP=digitalamenities
DIR=/home/$APP/landing
PUERTO=3080
NODEBIN=/opt/node22/bin

if [ "$(id -u)" -ne 0 ]; then
  echo "Correlo como root." >&2
  exit 1
fi

# Todo lo que toca el repo corre como el usuario de la app, nunca como root, y
# con prioridad baja: el VPS tiene un solo núcleo y otras seis apps encima.
como_app() {
  sudo -u "$APP" env \
    PATH="$NODEBIN:/usr/local/bin:/usr/bin:/bin" \
    NEXT_TELEMETRY_DISABLED=1 \
    nice -n 19 "$@"
}

cd "$DIR"

antes=$(como_app git rev-parse --short HEAD)
echo "==> commit actual: $antes"

# npm install deja el lockfile modificado. Es un residuo conocido y el repo
# manda, así que lo descartamos solo. Cualquier OTRA modificación local es algo
# que alguien editó a mano en el servidor: ahí frenamos en vez de pisarlo.
sucios=$(como_app git status --porcelain --untracked-files=no | awk '{print $2}')
if [ -n "$sucios" ]; then
  otros=$(printf '%s
' "$sucios" | grep -v '^package-lock.json

despues=$(como_app git rev-parse --short HEAD)
if [ "$antes" = "$despues" ]; then
  echo "    sin cambios nuevos"
else
  echo "    $antes -> $despues"
fi

# npm ci y no npm install: install poda del lockfile las variantes de sharp de
# otras plataformas, y entonces el lockfile deja de servir en Windows o en Mac.
# Si npm ci se queja de que el lockfile está desincronizado, hay que
# regenerarlo EN LINUX (npm install --package-lock-only) y commitearlo.
echo "==> dependencias (npm ci)"
como_app npm ci --no-audit --no-fund

echo "==> compilando"
como_app npm run build

echo "==> reiniciando el servicio"
systemctl restart "$APP"

echo "==> verificando que responda"
for intento in $(seq 1 15); do
  codigo=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "http://127.0.0.1:$PUERTO/" || true)

  if [ "$codigo" = "200" ]; then
    echo "    OK — responde 200 (intento $intento)"
    echo
    echo "Desplegado: $despues"
    exit 0
  fi

  sleep 2
done

echo "    FALLO: no respondió 200 después de 30 segundos." >&2
echo "    Últimas líneas del servicio:" >&2
systemctl status "$APP" --no-pager -l 2>&1 | tail -20 >&2
exit 1
 || true)
  if [ -n "$otros" ]; then
    echo "ERROR: hay cambios locales en el servidor que no son del lockfile:" >&2
    printf '  %s
' $otros >&2
    echo "Revisalos a mano antes de desplegar." >&2
    exit 1
  fi
  echo "    descartando el lockfile modificado por un npm install previo"
  como_app git checkout -- package-lock.json
fi

echo "==> trayendo cambios de origin/main"
como_app git pull --ff-only

despues=$(como_app git rev-parse --short HEAD)
if [ "$antes" = "$despues" ]; then
  echo "    sin cambios nuevos"
else
  echo "    $antes -> $despues"
fi

# npm ci y no npm install: install poda del lockfile las variantes de sharp de
# otras plataformas, y entonces el lockfile deja de servir en Windows o en Mac.
# Si npm ci se queja de que el lockfile está desincronizado, hay que
# regenerarlo EN LINUX (npm install --package-lock-only) y commitearlo.
echo "==> dependencias (npm ci)"
como_app npm ci --no-audit --no-fund

echo "==> compilando"
como_app npm run build

echo "==> reiniciando el servicio"
systemctl restart "$APP"

echo "==> verificando que responda"
for intento in $(seq 1 15); do
  codigo=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "http://127.0.0.1:$PUERTO/" || true)

  if [ "$codigo" = "200" ]; then
    echo "    OK — responde 200 (intento $intento)"
    echo
    echo "Desplegado: $despues"
    exit 0
  fi

  sleep 2
done

echo "    FALLO: no respondió 200 después de 30 segundos." >&2
echo "    Últimas líneas del servicio:" >&2
systemctl status "$APP" --no-pager -l 2>&1 | tail -20 >&2
exit 1
