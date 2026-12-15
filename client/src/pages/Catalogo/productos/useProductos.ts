import { useQuery } from "@tanstack/react-query";
import { fetchProductos, type ParametrosProductos } from "../../../services/productos.service";

export const useProductos = (parametros: ParametrosProductos) => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["productos", parametros],
    queryFn: ({ signal }) => fetchProductos(parametros, signal),
    placeholderData: (datosAnteriores) => datosAnteriores,
  });

  const productos = Array.isArray(data?.data) ? data.data : [];

  return {
    productos,
    paginacion: data?.paginacion ?? {
      pagina: parametros.page,
      limite: parametros.limit,
      total: 0,
      totalPaginas: 1,
      tieneAnterior: false,
      tieneSiguiente: false,
    },
    cargando: isLoading,
    error: error ? error.message : null,
    hasProductos: productos.length > 0,
    refetch,
  };
};
