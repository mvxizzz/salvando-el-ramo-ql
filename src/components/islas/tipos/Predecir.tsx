import type { EjPredecir } from "../../../lib/calificar";
import { ListaOpciones } from "./Opcion";
import type { VistaProps } from "./comun";

export function Predecir(props: VistaProps<EjPredecir, number[]>) {
  return (
    <div>
      {props.ej.tablas.map((t) => (
        <div class="tabla-envoltorio" key={t.nombre} tabIndex={0} role="region" aria-label={`Tabla ${t.nombre}`}>
          <table>
            <caption>{t.nombre}</caption>
            <thead>
              <tr>
                {t.columnas.map((c) => (
                  <th scope="col" key={c}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.filas.map((f, i) => (
                <tr key={i}>
                  {f.map((v, j) => (
                    <td key={j}>{v === null ? <span class="nulo">NULL</span> : String(v)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <ListaOpciones {...props} />
    </div>
  );
}
