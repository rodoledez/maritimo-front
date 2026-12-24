"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Añade una barra de scroll horizontal ARRIBA de la tabla, sincronizada con la
 * nativa de abajo, para no tener que bajar hasta el final de una tabla larga.
 * Sólo aparece cuando las columnas no caben.
 *
 * Envuelve a un `<Table>` de `components/ui/table`: el elemento que scrollea es
 * su `data-slot="table-container"`.
 */
export function TopScrollbar({ children }: { children: React.ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  /** Ancho del contenido, o 0 si no hay nada que desplazar. */
  const [scrollWidth, setScrollWidth] = useState(0);

  useEffect(() => {
    const bar = barRef.current;
    const container = wrapperRef.current?.querySelector<HTMLElement>(
      '[data-slot="table-container"]'
    );
    if (!bar || !container) return;

    const measure = () =>
      setScrollWidth(
        container.scrollWidth > container.clientWidth
          ? container.scrollWidth
          : 0
      );
    // Asignar el mismo scrollLeft no dispara otro evento, así que no hay bucle.
    const fromBar = () => {
      container.scrollLeft = bar.scrollLeft;
    };
    const fromContainer = () => {
      bar.scrollLeft = container.scrollLeft;
    };

    const observer = new ResizeObserver(measure);
    observer.observe(container);
    if (container.firstElementChild) {
      observer.observe(container.firstElementChild);
    }
    bar.addEventListener("scroll", fromBar, { passive: true });
    container.addEventListener("scroll", fromContainer, { passive: true });
    return () => {
      observer.disconnect();
      bar.removeEventListener("scroll", fromBar);
      container.removeEventListener("scroll", fromContainer);
    };
  }, []);

  return (
    <div ref={wrapperRef}>
      {/* Duplica la barra de abajo: se oculta a lectores y al tabulador. */}
      <div
        ref={barRef}
        data-slot="table-top-scrollbar"
        aria-hidden
        tabIndex={-1}
        hidden={scrollWidth === 0}
        className="overflow-x-auto overflow-y-hidden border-b [&::-webkit-scrollbar]:h-3 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-card [&::-webkit-scrollbar-thumb]:bg-muted-foreground/50"
      >
        <div className="h-px" style={{ width: scrollWidth }} />
      </div>
      {children}
    </div>
  );
}
