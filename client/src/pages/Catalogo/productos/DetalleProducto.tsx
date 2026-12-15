import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { resolverUrlImagen } from "../../../utils/imagen";
import { fetchProducto } from "../../../services/productos.service";

const limpiarHTML = (html: string): string => {
  const sinContenidoPeligroso = html.replace(/<(script|style|iframe|object|embed|svg|math)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "");
  const sinEtiquetasNoPermitidas = sinContenidoPeligroso.replace(/<(?!\/?(?:p|strong|em|b|i|ul|ol|li|br)\b)[^>]*>/gi, "");
  return sinEtiquetasNoPermitidas.replace(/<(p|strong|em|b|i|ul|ol|li|br)\b[^>]*>/gi, "<$1>");
};

const Estrellas = ({ puntuacion }: { puntuacion: number }) => {
  const estrellas = Math.max(0, Math.min(5, Math.round(puntuacion / 2)));
  return (
    <div className="flex items-center gap-1" aria-label={`Valoración de ${estrellas} de 5 estrellas`}>
      {Array.from({ length: 5 }).map((_, indice) => (
        <svg key={indice} viewBox="0 0 24 24" className={`h-5 w-5 ${indice < estrellas ? "fill-amber-400 text-amber-400" : "fill-white/10 text-white/20"}`}>
          <path d="m12 2.5 2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 17.31l-5.8 3.05 1.11-6.46-4.7-4.58 6.49-.94L12 2.5Z" />
        </svg>
      ))}
    </div>
  );
};

const DetalleProducto = () => {
  const { id } = useParams();
  const { data: producto, isLoading, error } = useQuery({
    queryKey: ["producto", id],
    queryFn: ({ signal }) => fetchProducto(id ?? "", signal),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <main className="min-h-screen px-6 pb-24 pt-32">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[320px_minmax(0,1fr)]">
          <div className="aspect-2/3 animate-pulse rounded-3xl bg-white/10" />
          <div className="space-y-5"><div className="h-10 w-2/3 animate-pulse rounded bg-white/10" /><div className="h-5 w-1/3 animate-pulse rounded bg-white/10" /><div className="h-40 animate-pulse rounded bg-white/10" /></div>
        </div>
      </main>
    );
  }

  if (error || !producto) {
    return (
      <main className="min-h-screen px-6 pb-24 pt-36">
        <section className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-[#10152b] p-10 text-center">
          <h1 className="text-2xl font-extrabold text-white">No encontramos este contenido</h1>
          <p className="mt-3 text-sm text-white/55">{error instanceof Error ? error.message : "El contenido solicitado no está disponible."}</p>
          <Link to="/catalogo" className="mt-7 inline-flex rounded-full bg-screenora-purple px-6 py-3 text-sm font-bold text-white transition hover:brightness-110">Volver al catálogo</Link>
        </section>
      </main>
    );
  }

  const puntuacion = Number(producto.puntuacion ?? 0);
  const descripcionHTML = producto.descripcionHTML?.trim() || `<p>${producto.descripcion}</p>`;
  const valoracionesHTML = producto.valoracionesHTML?.trim() || "<p>Este contenido forma parte de la selección de SCREENORA.</p>";

  return (
    <main className="min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12 lg:pt-36">
      <div className="mx-auto max-w-7xl">
        <Link to="/catalogo" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-white/55 transition hover:text-screenora-violet">← Volver al catálogo</Link>
        <section className="grid gap-9 overflow-hidden rounded-3xl border border-white/10 bg-[#10152b] p-5 shadow-2xl shadow-black/20 sm:p-8 md:grid-cols-[minmax(240px,350px)_minmax(0,1fr)] lg:gap-12 lg:p-10">
          <figure className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-[#080b1d] shadow-xl">
            <img src={resolverUrlImagen(producto.imagen)} alt={`Póster de ${producto.titulo}`} onError={(evento) => { evento.currentTarget.src = "/poster-placeholder.svg"; }} className="aspect-2/3 h-full w-full object-cover" />
          </figure>
          <div className="flex flex-col justify-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-screenora-violet">Detalle del contenido</p>
            <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">{producto.titulo}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-white/55">
              <span className="rounded-full border border-screenora-violet/30 bg-screenora-violet/10 px-3 py-1.5 font-bold text-screenora-violet">{producto.tipo}</span>
              <span>{producto.año}</span>
              {producto.categoria?.nombre && <span>{producto.categoria.nombre}</span>}
            </div>
            <div className="mt-7 rounded-2xl border border-white/10 bg-[#080b1d]/70 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-white/45">Valoración de SCREENORA</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Estrellas puntuacion={puntuacion} />
                <span className="text-2xl font-extrabold tabular-nums text-white">{puntuacion.toFixed(1)}<span className="text-sm font-semibold text-white/40"> / 10</span></span>
              </div>
            </div>
            <div className="mt-8">
              <h2 className="text-lg font-bold text-white">Sinopsis</h2>
              <div className="prose-screenora mt-3 space-y-3 text-sm leading-7 text-white/65" dangerouslySetInnerHTML={{ __html: limpiarHTML(descripcionHTML) }} />
            </div>
            <div className="mt-8 border-t border-white/10 pt-7">
              <h2 className="text-lg font-bold text-white">Valoraciones y comentarios</h2>
              <div className="prose-screenora mt-3 space-y-3 text-sm leading-7 text-white/65" dangerouslySetInnerHTML={{ __html: limpiarHTML(valoracionesHTML) }} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default DetalleProducto;
