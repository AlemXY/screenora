import Producto from "./Producto";

type FiltroProductos = {
  categoria?: string;
  $or?: Array<{ titulo?: RegExp; tipo?: RegExp; descripcion?: RegExp }>;
};

export type OpcionesListadoProductos = {
  categoria?: string;
  busqueda: string;
  pagina: number;
  limite: number;
  ordenarPor: "titulo" | "año" | "puntuacion" | "createdAt";
  orden: 1 | -1;
};

const escaparExpresion = (valor: string): string =>
  valor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const listarProductos = async (opciones: OpcionesListadoProductos) => {
  const filtro: FiltroProductos = {};

  if (opciones.categoria) {
    filtro.categoria = opciones.categoria;
  }

  if (opciones.busqueda) {
    const expresion = new RegExp(escaparExpresion(opciones.busqueda), "i");
    filtro.$or = [
      { titulo: expresion },
      { tipo: expresion },
      { descripcion: expresion },
    ];
  }

  const criterioOrden: Record<string, 1 | -1> = {
    [opciones.ordenarPor]: opciones.orden,
  };

  const [productos, total] = await Promise.all([
    Producto.find(filtro as any)
      .sort(criterioOrden)
      .skip((opciones.pagina - 1) * opciones.limite)
      .limit(opciones.limite)
      .populate("categoria", "nombre")
      .lean(),
    Producto.countDocuments(filtro as any),
  ]);

  const totalPaginas = Math.max(1, Math.ceil(total / opciones.limite));

  return {
    data: productos,
    paginacion: {
      pagina: opciones.pagina,
      limite: opciones.limite,
      total,
      totalPaginas,
      tieneAnterior: opciones.pagina > 1,
      tieneSiguiente: opciones.pagina < totalPaginas,
    },
  };
};

export const obtenerProductoPorId = async (id: string) =>
  Producto.findById(id).populate("categoria", "nombre").lean();
