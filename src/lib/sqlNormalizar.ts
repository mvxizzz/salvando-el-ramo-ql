/** Parte el SQL en segmentos de código y literales ('...', "..." o `...`). */
function partir(s: string): { literal: boolean; texto: string }[] {
  const partes: { literal: boolean; texto: string }[] = [];
  let codigo = "";
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "'" || c === "`" || c === '"') {
      if (codigo) partes.push({ literal: false, texto: codigo });
      codigo = "";
      let j = i + 1;
      while (j < s.length) {
        if (c !== "`" && s[j] === "\\") {
          j += 2; // escape con barra invertida (MySQL): conserva ambos caracteres
          continue;
        }
        if (s[j] === c) {
          if (s[j + 1] === c) {
            j += 2; // comilla escapada duplicada
            continue;
          }
          break;
        }
        j++;
      }
      partes.push({ literal: true, texto: s.slice(i, Math.min(j + 1, s.length)) });
      i = j + 1;
    } else {
      codigo += c;
      i++;
    }
  }
  if (codigo) partes.push({ literal: false, texto: codigo });
  return partes;
}

/**
 * Normaliza SQL para comparar respuestas: minúsculas fuera de literales,
 * espacios colapsados, sin espacios alrededor de `, ( ) = < >`,
 * sin `;` final.
 */
export function normalizarSql(s: string): string {
  const salida = partir(s)
    .map((p) =>
      p.literal
        ? p.texto
        : p.texto
            .toLowerCase()
            .replace(/\s+/g, " ")
            .replace(/ ?([,()=<>]) ?/g, "$1"),
    )
    .join("");
  return salida.trim().replace(/(\s*;)+$/, "").trim();
}
