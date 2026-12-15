export interface Producto {
  _id: string;
  titulo: string;
  tipo: "Película" | "Serie";
  año: number;
  descripcion: string;
  descripcionHTML?: string;
  valoracionesHTML?: string;
  puntuacion?: number;
  imagen: string;
  categoria: {
    _id: string;
    nombre: string;
  };
}

export interface PaginacionProductos {
  pagina: number;
  limite: number;
  total: number;
  totalPaginas: number;
  tieneAnterior: boolean;
  tieneSiguiente: boolean;
}

export interface RespuestaProductos {
  success: boolean;
  data: Producto[];
  paginacion: PaginacionProductos;
}

export interface RespuestaProducto {
  success: boolean;
  data: Producto;
  message?: string;
}
