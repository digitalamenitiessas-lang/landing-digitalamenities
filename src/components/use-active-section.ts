"use client";

import { useEffect, useState } from "react";

/**
 * Devuelve el id de la sección que cruza la franja central del viewport
 * (entre el 45% y el 50% desde arriba), o null si ninguna lo hace.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    const targets = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    if (targets.length === 0) {
      return;
    }

    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.add(entry.target.id);
          } else {
            visible.delete(entry.target.id);
          }
        });

        // Si por un instante hay dos, gana la primera en el orden del documento.
        const current = targets.find((target) => visible.has(target.id));
        setActive(current ? current.id : null);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    targets.forEach((target) => observer.observe(target));

    return () => observer.disconnect();
  }, [key]);

  return active;
}
