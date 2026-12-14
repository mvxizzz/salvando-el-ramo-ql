export function rutaCon(base: string, path: string): string {
  const b = base.replace(/\/+$/, "");
  const p = path.replace(/^\/+/, "");
  return p === "" ? (b === "" ? "/" : `${b}/`) : `${b}/${p}`;
}

export function ruta(path: string): string {
  return rutaCon(import.meta.env.BASE_URL, path);
}
