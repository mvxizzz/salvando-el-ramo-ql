import { useState } from "preact/hooks";
import type { EjOrdenar } from "../../../lib/calificar";
import { Marca, type VistaProps } from "./comun";

/** Mezcla determinista por id (igual en servidor y cliente) que nunca deja la solución. */
export function ordenInicial(id: string, n: number): number[] {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a.every((v, i) => v === i) ? [...a.slice(1), a[0]!] : a;
}

export function Ordenar({ ej, bloqueado, resultado, respuesta, onRespuesta }: VistaProps<EjOrdenar, number[]>) {
  const orden = respuesta ?? ordenInicial(ej.id, ej.lineas.length);
  const [arrastrando, setArrastrando] = useState<number | null>(null);
  const mover = (desde: number, hasta: number) => {
    if (hasta < 0 || hasta >= orden.length || desde === hasta) return;
    const nuevo = [...orden];
    const [x] = nuevo.splice(desde, 1);
    nuevo.splice(hasta, 0, x!);
    onRespuesta(nuevo);
  };
  return (
    <div>
      <p class="ayuda">Usa los botones Subir y Bajar de cada línea, o arrástrala.</p>
      <ol class="orden">
        {orden.map((linea, pos) => {
          const detalle = resultado?.detalles[pos];
          return (
            <li
              key={linea}
              class={arrastrando === pos ? "arrastrando" : undefined}
              draggable={!bloqueado}
              onDragStart={() => setArrastrando(pos)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (arrastrando !== null) mover(arrastrando, pos);
                setArrastrando(null);
              }}
              onDragEnd={() => setArrastrando(null)}
            >
              <code data-texto>{ej.lineas[linea]}</code>
              {detalle && <Marca ok={detalle.correcto} />}
              <span class="mover">
                <button
                  type="button"
                  class="secundario"
                  aria-label={`Subir: ${ej.lineas[linea]}`}
                  disabled={bloqueado || pos === 0}
                  onClick={() => mover(pos, pos - 1)}
                >
                  Subir
                </button>
                <button
                  type="button"
                  class="secundario"
                  aria-label={`Bajar: ${ej.lineas[linea]}`}
                  disabled={bloqueado || pos === orden.length - 1}
                  onClick={() => mover(pos, pos + 1)}
                >
                  Bajar
                </button>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
