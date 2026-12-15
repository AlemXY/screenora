import { CONFIG } from "../config";

export const resolverUrlImagen = (imagen?: string | null): string => {
  const valor = imagen?.trim();
  if (!valor) return "/poster-placeholder.svg";
  if (/^https?:\/\//i.test(valor)) return valor;
  const base = CONFIG.API_URL.replace(/\/+$/, "");
  return `${base}/${valor.replace(/^\/+/, "")}`;
};
