import { useEffect, useRef, useState } from "preact/hooks";
import type { Ejercicio as TEjercicio } from "../../lib/esquema/ejercicio";
import {
  calificarCompletar,
  calificarOpcion,
  calificarOrdenar,
  calificarPasos,
  type EjCompletar,
  type EjOpcion,
  type EjOrdenar,
  type EjPasos,
  type EjPredecir,
  type Resultado,
} from "../../lib/calificar";
import { crearAlmacen, type Almacen } from "../../lib/progreso";
import { Texto, letra } from "./tipos/comun";
import { Opcion } from "./tipos/Opcion";
import { Completar } from "./tipos/Completar";
import { Ordenar } from "./tipos/Ordenar";
import { Predecir } from "./tipos/Predecir";
import { Pasos } from "./tipos/Pasos";

type Estado = "abierto" | "resuelto" | "revelado";

const AVISO = "Tu navegador no deja guardar el avance aquí. Los ejercicios funcionan igual.";
// El aviso se muestra una sola vez por página, aunque haya varias islas.
let avisoMostrado = false;

function tomarStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function hayRespuesta(ej: TEjercicio, r: unknown): boolean {
  switch (ej.tipo) {
    case "opcion":
    case "predecir":
      return Array.isArray(r) && r.length > 0;
    case "completar":
      return !!r && Object.values(r as Record<string, string>).some((v) => v.trim() !== "");
    case "ordenar":
      return Array.isArray(r);
    case "pasos":
      return (
        Array.isArray(r) && Array.from({ length: ej.pasos.length }, (_, k) => (r as unknown[])[k]).every((v) => v !== undefined)
      );
  }
}

function calificar(ej: TEjercicio, r: unknown): Resultado {
  switch (ej.tipo) {
    case "opcion":
    case "predecir":
      return calificarOpcion(ej, r as number[]);
    case "completar":
      return calificarCompletar(ej, r as Record<string, string>);
    case "ordenar":
      return calificarOrdenar(ej, r as number[]);
    case "pasos":
      return calificarPasos(ej, r as number[]);
  }
}

function Solucion({ ej }: { ej: TEjercicio }) {
  switch (ej.tipo) {
    case "opcion":
    case "predecir":
      return (
        <ul>
          {ej.opciones.map((o, i) => (
            <li key={i}>
              {letra(i)}. {o.texto} <strong>{o.correcta ? "Correcta." : "Incorrecta."}</strong>
              {o.porque.trim() !== "" && <> <Texto md={o.porque} /></>}
            </li>
          ))}
        </ul>
      );
    case "completar": {
      const texto = ej.plantilla.replace(/\{\{(.+?)\}\}/g, (_, id: string) => ej.huecos.find((h) => h.id === id)?.aceptadas[0] ?? "");
      return <pre>{texto}</pre>;
    }
    case "ordenar":
      return (
        <>
          <ol>
            {ej.lineas.map((l, i) => (
              <li key={i}>
                <code>{l}</code>
              </li>
            ))}
          </ol>
          <Texto md={ej.porque} />
        </>
      );
    case "pasos":
      return (
        <ul>
          {ej.pasos.map((p, k) => (
            <li key={k}>
              {p.pregunta} {p.opciones.find((o) => o.correcta)?.texto}
            </li>
          ))}
        </ul>
      );
  }
}

/** Frases de feedback por detalle fallido (porque de lo elegido). */
function Porques({ ej, resultado }: { ej: TEjercicio; resultado: Resultado }) {
  const fallos = resultado.detalles.filter((d) => !d.correcto);
  if (ej.tipo === "ordenar") {
    const bien = resultado.detalles.length - fallos.length;
    return <p>{bien} de {resultado.detalles.length} líneas están en su lugar.</p>;
  }
  if (fallos.length === 0) return null;
  return (
    <ul>
      {fallos.map((d) => {
        const quien =
          ej.tipo === "completar" ? `Hueco ${d.clave}` : ej.tipo === "pasos" ? `Paso ${Number(d.clave) + 1}` : `Opción ${letra(Number(d.clave))}`;
        const texto = d.porque ?? (ej.tipo === "completar" ? "Revisa esta parte." : "Esta respuesta no es la correcta.");
        return (
          <li key={d.clave}>
            {quien}: <Texto md={texto} />
          </li>
        );
      })}
    </ul>
  );
}

/** En opción múltiple, avisa si lo elegido es correcto pero incompleto. */
function faltan(ej: TEjercicio, resultado: Resultado): boolean {
  if (ej.tipo !== "opcion" || !ej.multiple) return false;
  const total = ej.opciones.filter((o) => o.correcta).length;
  const acertadas = resultado.detalles.filter((d) => d.correcto).length;
  return acertadas < total;
}

export default function Ejercicio({ ej }: { ej: TEjercicio }) {
  const [almacen, setAlmacen] = useState<Almacen | null>(null);
  const [sinGuardar, setSinGuardar] = useState(false);
  const [estado, setEstado] = useState<Estado>("abierto");
  const [guardadoResuelto, setGuardadoResuelto] = useState(false);
  const [vistaSolucion, setVistaSolucion] = useState(false);
  const [pistas, setPistas] = useState(0);
  const [fallos, setFallos] = useState(0);
  const [respuesta, setRespuesta] = useState<unknown>(undefined);
  const [comprobada, setComprobada] = useState<unknown>(undefined);
  const [resultado, setResultado] = useState<Resultado | undefined>(undefined);
  const [descartadas, setDescartadas] = useState<number[]>([]);
  const [conteo, setConteo] = useState(0);
  const feedback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const a = crearAlmacen(tomarStorage());
    setAlmacen(a);
    if (!a.disponible && !avisoMostrado) {
      avisoMostrado = true;
      setSinGuardar(true);
    }
    const previo = a.leer().ejercicios[ej.id];
    if (previo?.resuelto) {
      setGuardadoResuelto(true);
      setEstado("resuelto");
    } else if (previo && previo.intentos >= 2) {
      setVistaSolucion(true);
      setFallos(2);
      setEstado("revelado");
    } else if (previo && previo.intentos === 1) {
      setFallos(1);
    }
  }, [ej.id]);

  useEffect(() => {
    if (conteo > 0) feedback.current?.focus();
  }, [conteo]);

  const bloqueado = estado !== "abierto";
  const sinCambios = resultado !== undefined && respuesta === comprobada;
  const puedeComprobar = !bloqueado && hayRespuesta(ej, respuesta) && !sinCambios;
  const totalPistas = ej.pistas.length;
  const vigente = resultado && respuesta === comprobada ? resultado : undefined;

  function comprobar() {
    if (!puedeComprobar) return;
    const r = calificar(ej, respuesta);
    almacen?.registrarIntento(ej.id, r.correcto);
    if (almacen && !avisoMostrado && (!almacen.disponible || almacen.guardadoFallido)) {
      avisoMostrado = true;
      setSinGuardar(true);
    }
    setResultado(r);
    setComprobada(respuesta);
    setConteo((c) => c + 1);
    if (r.correcto) {
      setEstado("resuelto");
      return;
    }
    const n = fallos + 1;
    setFallos(n);
    if (n >= 2) {
      setEstado("revelado");
      return;
    }
    if (ej.tipo === "opcion" || ej.tipo === "predecir") {
      const malas = r.detalles.filter((d) => !d.correcto).map((d) => Number(d.clave));
      setDescartadas(malas);
      const resto = (respuesta as number[]).filter((i) => !malas.includes(i));
      if (malas.length > 0) setRespuesta(resto);
    }
  }

  const vista = { bloqueado, resultado: vigente, onRespuesta: setRespuesta, deshabilitadas: descartadas } as const;
  const mostrarSolucion = estado !== "abierto";

  return (
    <section class="ejercicio" aria-label="Ejercicio">
      {estado === "resuelto" && <p class="estado">Resuelto</p>}
      <div class="enunciado">
        <Texto md={ej.enunciado} />
      </div>

      {ej.tipo === "opcion" && <Opcion {...vista} ej={ej as EjOpcion} respuesta={respuesta as number[] | undefined} />}
      {ej.tipo === "predecir" && <Predecir {...vista} ej={ej as EjPredecir} respuesta={respuesta as number[] | undefined} />}
      {ej.tipo === "completar" && (
        <Completar {...vista} ej={ej as EjCompletar} respuesta={respuesta as Record<string, string> | undefined} />
      )}
      {ej.tipo === "ordenar" && <Ordenar {...vista} ej={ej as EjOrdenar} respuesta={respuesta as number[] | undefined} />}
      {ej.tipo === "pasos" && <Pasos {...vista} ej={ej as EjPasos} respuesta={respuesta as (number | undefined)[] | undefined} />}

      <ol class="pistas" aria-live="polite">
        {ej.pistas.slice(0, pistas).map((p, i) => (
          <li key={i}>
            <strong>Pista {i + 1}.</strong> <Texto md={p} />
          </li>
        ))}
      </ol>

      <div class="acciones">
        <button
          type="button"
          class="secundario"
          disabled={bloqueado || pistas >= totalPistas}
          onClick={() => setPistas((p) => Math.min(p + 1, totalPistas))}
        >
          {pistas >= totalPistas ? "Sin más pistas" : `Ver pista ${pistas + 1} de ${totalPistas}`}
        </button>
        <button type="button" class="primario" disabled={!puedeComprobar} onClick={comprobar}>
          Comprobar
        </button>
      </div>

      <div class="feedback" role="status" aria-live="polite" tabIndex={-1} ref={feedback}>
        {resultado && estado !== "resuelto" && !resultado.correcto && (
          <>
            <p class="veredicto">
              <strong>Incorrecta.</strong> {estado === "abierto" ? "Te queda un intento." : "Se acabaron los intentos."}
            </p>
            {faltan(ej, resultado) && <p>Te faltan opciones correctas.</p>}
            <Porques ej={ej} resultado={resultado} />
          </>
        )}
        {resultado?.correcto && (
          <p class="veredicto">
            <strong>Correcta.</strong>
          </p>
        )}
        {guardadoResuelto && !resultado && <p class="veredicto">Ya lo resolviste antes.</p>}
        {vistaSolucion && !resultado && <p class="veredicto">Ya viste la solución de este ejercicio.</p>}
        {mostrarSolucion && (
          <>
            <h3>Respuesta correcta</h3>
            <Solucion ej={ej} />
            <h3>Explicación</h3>
            <Texto md={ej.explicacion} />
          </>
        )}
      </div>

      {sinGuardar && <p class="aviso">{AVISO}</p>}
    </section>
  );
}
