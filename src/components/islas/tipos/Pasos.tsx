import type { EjPasos } from "../../../lib/calificar";
import { Marca, letra, type VistaProps } from "./comun";

type Resp = (number | undefined)[];

export function Pasos({ ej, bloqueado, resultado, respuesta, onRespuesta }: VistaProps<EjPasos, Resp>) {
  const elegidas = respuesta ?? [];
  const elegir = (k: number, i: number) => {
    const nuevo: Resp = Array.from({ length: ej.pasos.length }, (_, j) => elegidas[j]);
    nuevo[k] = i;
    onRespuesta(nuevo);
  };
  return (
    <div>
      {ej.pasos.map((p, k) => {
        const detalle = resultado?.detalles[k];
        return (
          <fieldset class="opciones" key={k}>
            <legend>
              Paso {k + 1} de {ej.pasos.length}: {p.pregunta} {detalle && <Marca ok={detalle.correcto} />}
            </legend>
            {p.opciones.map((o, i) => (
              <label key={i} class="opcion">
                <input
                  type="radio"
                  name={`paso-${ej.id}-${k}`}
                  checked={elegidas[k] === i}
                  disabled={bloqueado}
                  onChange={() => elegir(k, i)}
                />
                <span class="letra">{letra(i)}</span>
                <span class="texto">{o.texto}</span>
              </label>
            ))}
          </fieldset>
        );
      })}
    </div>
  );
}
