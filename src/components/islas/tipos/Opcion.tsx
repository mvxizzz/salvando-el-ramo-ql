import type { EjOpcion, EjPredecir } from "../../../lib/calificar";
import { Marca, letra, type VistaProps } from "./comun";

export function ListaOpciones({
  ej,
  bloqueado,
  resultado,
  respuesta,
  deshabilitadas = [],
  onRespuesta,
}: VistaProps<EjOpcion | EjPredecir, number[]>) {
  const multiple = "multiple" in ej ? ej.multiple : false;
  const elegidas = respuesta ?? [];
  const alternar = (i: number, marcado: boolean) => {
    if (!multiple) return onRespuesta([i]);
    onRespuesta(marcado ? [...new Set([...elegidas, i])] : elegidas.filter((x) => x !== i));
  };
  return (
    <fieldset class="opciones">
      <legend class="solo-lector">{multiple ? "Elige todas las que correspondan" : "Elige una opción"}</legend>
      {multiple && <p class="ayuda">Puede haber más de una correcta.</p>}
      {ej.opciones.map((o, i) => {
        const mala = deshabilitadas.includes(i);
        const detalle = resultado?.detalles.find((d) => d.clave === String(i));
        return (
          <label key={i} class={mala ? "opcion descartada" : "opcion"}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name={`op-${ej.id}`}
              checked={elegidas.includes(i)}
              disabled={bloqueado || mala}
              onChange={(e) => alternar(i, (e.currentTarget as HTMLInputElement).checked)}
            />
            <span class="letra">{letra(i)}</span>
            <span class="texto">{o.texto}</span>
            {mala ? <Marca ok={false} /> : detalle ? <Marca ok={detalle.correcto} /> : null}
          </label>
        );
      })}
    </fieldset>
  );
}

export function Opcion(props: VistaProps<EjOpcion, number[]>) {
  return <ListaOpciones {...props} />;
}
