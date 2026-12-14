import type { ComponentChildren } from "preact";
import type { Resultado } from "../../../lib/calificar";

/** Contrato común de las vistas por tipo. `respuesta` y `deshabilitadas` las lleva la isla. */
export type VistaProps<E, R> = {
  ej: E;
  bloqueado: boolean;
  /** Resultado de la última comprobación, solo si la respuesta no cambió desde entonces. */
  resultado?: Resultado;
  respuesta: R | undefined;
  /** Opciones descartadas tras un fallo (solo opcion y predecir). */
  deshabilitadas?: number[];
  onRespuesta(r: unknown): void;
};

export const letra = (i: number) => String.fromCharCode(65 + i);

function enLinea(s: string): ComponentChildren[] {
  return s.split(/(`[^`]+`)/g).map((p, i) =>
    p.length > 2 && p.startsWith("`") && p.endsWith("`") ? <code key={i}>{p.slice(1, -1)}</code> : p,
  );
}

function Parrafos({ md }: { md: string }) {
  return (
    <>
      {md
        .split(/\n{2,}/)
        .filter((p) => p.trim() !== "")
        .map((p, i) => (
          <p key={i}>{enLinea(p.trim())}</p>
        ))}
    </>
  );
}

/** Texto con párrafos, `código` en línea y bloques ``` (etiqueta de lenguaje ignorada). No interpreta HTML. */
export function Texto({ md }: { md: string }) {
  const partes = md.replace(/\r\n/g, "\n").split(/```[^\n]*\n([\s\S]*?)```/g);
  return (
    <>
      {partes.map((p, i) =>
        i % 2 === 1 ? (
          <pre key={i}>
            <code>{p.replace(/\n$/, "")}</code>
          </pre>
        ) : (
          <Parrafos key={i} md={p} />
        ),
      )}
    </>
  );
}

/** Marca de estado: el texto lleva el significado, el color solo refuerza. */
export function Marca({ ok }: { ok: boolean }) {
  return <span class={ok ? "marca ok" : "marca mal"}>{ok ? "Correcta" : "Incorrecta"}</span>;
}
