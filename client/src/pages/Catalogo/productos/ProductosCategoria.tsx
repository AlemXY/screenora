import { Link } from "react-router";
import { resolverUrlImagen } from "../../../utils/imagen";
import { useProductos } from "./useProductos";
import type { ParametrosProductos } from "../../../services/productos.service";

interface ProductosProps {
  parametros: ParametrosProductos;
  cambiarPagina: (pagina: number) => void;
}

const Poster = ({ imagen, titulo }: { imagen: string; titulo: string }) => (
  <img
    src={resolverUrlImagen(imagen)}
    alt={`Póster de ${titulo}`}
    loading="lazy"
    decoding="async"
    onError={(evento) => {
      evento.currentTarget.src = "/poster-placeholder.svg";
    }}
    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
  />
);

export const ProductosCategoria = ({ parametros, cambiarPagina }: ProductosProps) => {
  const { productos, paginacion, cargando, error, hasProductos, refetch } =
    useProductos(parametros);

  if (cargando && !hasProductos) {
    return (
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-2xl border border-white/10 bg-[#10152b]">
            <div className="aspect-2/3 animate-pulse bg-white/10" />
            <div className="space-y-3 p-4">
              <div className="h-5 w-3/4 animate-pulse rounded bg-white/10" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-400/20 bg-red-500/5 px-6 py-10 text-center">
        <h3 className="text-lg font-bold text-white">No pudimos cargar los contenidos</h3>
        <p className="mt-2 text-sm text-white/55">{error}</p>
        <button type="button" onClick={() => refetch()} className="mt-6 rounded-full bg-screenora-purple px-6 py-2.5 text-sm font-bold text-white transition-all duration-300 hover:brightness-110">
          Volver a intentar
        </button>
      </div>
    );
  }

  if (!hasProductos) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/3 px-6 py-16 text-center">
        <p className="text-lg font-bold text-white">No hay contenidos disponibles</p>
        <p className="mt-2 text-sm text-white/50">Prueba con otra búsqueda o categoría.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
        {productos.map((producto) => (
          <Link
            key={producto._id}
            to={`/catalogo/${producto._id}`}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#10152b] shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1.5 hover:border-screenora-purple/50 hover:shadow-xl hover:shadow-screenora-purple/10"
          >
            <figure className="relative aspect-2/3 overflow-hidden bg-[#171c35]">
              <Poster imagen={producto.imagen} titulo={producto.titulo} />
              <div className="absolute inset-0 bg-linear-to-t from-[#080b1d]/90 via-transparent to-black/10 opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-[#080b1d]/80 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md">
                {producto.tipo}
              </span>
              <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                {producto.año}
              </span>
              <div className="absolute bottom-0 left-0 h-1 w-0 bg-screenora-purple transition-all duration-500 group-hover:w-full" />
            </figure>
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <h3 className="line-clamp-2 min-h-12 text-base font-bold leading-6 text-white transition-colors duration-300 group-hover:text-screenora-violet sm:text-lg">
                {producto.titulo}
              </h3>
              <div className="my-3 flex items-center gap-2 border-t border-white/10 pt-3">
                <span className="h-1.5 w-1.5 rounded-full bg-screenora-purple" />
                <span className="text-xs font-medium text-white/50">{producto.categoria?.nombre ?? producto.tipo}</span>
                <span className="ml-auto text-xs font-medium text-white/40">{producto.año}</span>
              </div>
              <p className="line-clamp-3 text-sm leading-6 text-white/55">{producto.descripcion}</p>
              <span className="mt-4 text-xs font-bold text-screenora-violet">Ver detalle <span aria-hidden="true">→</span></span>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#10152b] p-4 sm:flex-row">
        <p className="text-sm text-white/55">
          Página <strong className="text-white">{paginacion.pagina}</strong> de <strong className="text-white">{paginacion.totalPaginas}</strong> · {paginacion.total} resultados
        </p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => cambiarPagina(paginacion.pagina - 1)} disabled={!paginacion.tieneAnterior || cargando} className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:border-screenora-violet disabled:cursor-not-allowed disabled:opacity-35">
            Anterior
          </button>
          <button type="button" onClick={() => cambiarPagina(paginacion.pagina + 1)} disabled={!paginacion.tieneSiguiente || cargando} className="rounded-full bg-screenora-purple px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35">
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
};
