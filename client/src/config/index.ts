const apiUrl = import.meta.env.VITE_API_URL?.trim();

export const CONFIG = {
  API_URL: apiUrl || (import.meta.env.DEV ? "http://localhost:3000" : "https://screenora-pa4-api.onrender.com"),
  ENDPOINTS: {
    DIRECTORES: "/api/directores",
    CATEGORIAS: "/api/categorias",
    PRODUCTOS: "/api/productos",
    CONTENIDOS: "/api/contenidos",
  },
} as const;
