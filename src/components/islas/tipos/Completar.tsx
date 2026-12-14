import type { EjCompletar } from "../../../lib/calificar";
import { Marca, type VistaProps } from "./comun";

type Resp = Record<string, string>;

export function Completar({ ej, bloqueado, resultado, respuesta, onRespuesta }: VistaProps<EjCompletar, Resp>) {
  const valores = respuesta ?? {};
  const cambiar = (id: string, v: string) => onRespuesta({ ...valores, [id]: v });
  const partes = ej.plantilla.split(/\{\{(.+?)\}\}/g);
  return (
    <div class="plantilla">
      {partes.map((p, i) => {
        if (i % 2 === 0) return <span key={i}>{p}</span>;
        const hueco = ej.huecos.find((h) => h.id === p);
        if (!hueco) return <span key={i}>{`{{${p}}}`}</span>;
        const detalle = resultado?.detalles.find((d) => d.clave === hueco.id);
        const etiqueta = `Hueco ${hueco.id}`;
        return (
          <span key={i} class="hueco">
            {hueco.opciones ? (
              <select
                aria-label={etiqueta}
                disabled={bloqueado}
                value={valores[hueco.id] ?? ""}
                onChange={(e) => cambiar(hueco.id, (e.currentTarget as HTMLSelectElement).value)}
              >
                <option value="">Elige…</option>
                {hueco.opciones.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                aria-label={etiqueta}
                autocomplete="off"
                autocapitalize="off"
                spellcheck={false}
                disabled={bloqueado}
                value={valores[hueco.id] ?? ""}
                onInput={(e) => cambiar(hueco.id, (e.currentTarget as HTMLInputElement).value)}
              />
            )}
            {detalle && <Marca ok={detalle.correcto} />}
          </span>
        );
      })}
    </div>
  );
}
