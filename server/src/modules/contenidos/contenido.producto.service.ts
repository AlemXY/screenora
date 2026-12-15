import mongoose from "mongoose";
import Categoria from "../categorias/Categoria";
import Producto, { type TipoProducto } from "../productos/Producto";

type ContenidoCatalogo = {
  _id: mongoose.Types.ObjectId;
  titulo: string;
  tipo: TipoProducto;
  genero: string;
  año: number;
  duracion_minutos: number;
  clasificacion: string;
  puntuacion: number;
  imagen?: string;
};

type DatosAnteriores = {
  titulo: string;
  tipo: TipoProducto;
};

const IMAGEN_PREDETERMINADA = "/imagenes/poster-placeholder.svg";

const normalizar = (valor: string): string =>
  valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const escaparRegex = (valor: string): string =>
  valor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const escaparHTML = (valor: string): string =>
  valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");

const obtenerCategoria = async (genero: string) => {
  const categorias = await Categoria.find().select("_id nombre").lean();
  const generoNormalizado = normalizar(genero);
  const tokens = generoNormalizado.split(/\s+/).filter((token) => token.length > 2);

  const coincidencia = categorias
    .map((categoria) => {
      const nombreNormalizado = normalizar(categoria.nombre);
      const puntuacion = nombreNormalizado === generoNormalizado
        ? 100
        : nombreNormalizado.split(/\s+/).filter((token) => tokens.includes(token)).length;
      return { categoria, puntuacion };
    })
    .filter((item) => item.puntuacion > 0)
    .sort((a, b) => b.puntuacion - a.puntuacion)[0];

  if (coincidencia) return coincidencia.categoria._id;

  let otros = await Categoria.findOne({ nombre: "Otros" });
  if (!otros) {
    try {
      otros = await Categoria.create({
        nombre: "Otros",
        descripcion: "Películas y series incorporadas desde la administración.",
        foto: IMAGEN_PREDETERMINADA,
      });
    } catch {
      otros = await Categoria.findOne({ nombre: "Otros" });
    }
  }

  if (!otros) throw new Error("No fue posible asignar una categoría al contenido.");
  return otros._id;
};

const descripcionGenerada = (contenido: ContenidoCatalogo): string =>
  `${contenido.tipo} de ${contenido.genero}. Año ${contenido.año}. Duración: ${contenido.duracion_minutos} minutos. Clasificación: ${contenido.clasificacion}.`;

const crearHTMLValoracion = (puntuacion: number): string =>
  `<p><strong>Valoración de SCREENORA:</strong> ${puntuacion.toFixed(1)} / 10.</p><p>Puntuación registrada desde el panel de administración. Todavía no hay comentarios de usuarios registrados.</p>`;

const buscarProductoPorTitulo = async (
  titulo: string,
  tipo: TipoProducto,
  contenidoId: mongoose.Types.ObjectId,
) => {
  const expresion = new RegExp(`^${escaparRegex(titulo.trim())}$`, "i");
  const candidatos = await Producto.find({ titulo: expresion, tipo });
  return candidatos.find(
    (producto) =>
      !producto.contenidoId || producto.contenidoId.toString() === contenidoId.toString(),
  ) ?? null;
};

const buscarProductoExistente = async (
  contenido: ContenidoCatalogo,
  anterior?: DatosAnteriores,
) => {
  const vinculado = await Producto.findOne({ contenidoId: contenido._id });
  if (vinculado) return vinculado;

  const porTituloActual = await buscarProductoPorTitulo(
    contenido.titulo,
    contenido.tipo,
    contenido._id,
  );
  if (porTituloActual) return porTituloActual;

  if (anterior) {
    return buscarProductoPorTitulo(anterior.titulo, anterior.tipo, contenido._id);
  }

  return null;
};

export const sincronizarContenidoConProducto = async (
  contenido: ContenidoCatalogo,
  anterior?: DatosAnteriores,
): Promise<void> => {
  const productoExistente = await buscarProductoExistente(contenido, anterior);
  const categoriaId = productoExistente?.categoria ?? await obtenerCategoria(contenido.genero);
  const descripcion = productoExistente?.descripcion?.trim() || descripcionGenerada(contenido);
  const descripcionHTML = productoExistente?.descripcionHTML?.trim() || `<p>${escaparHTML(descripcion)}</p>`;

  if (productoExistente) {
    productoExistente.set({
      contenidoId: contenido._id,
      titulo: contenido.titulo,
      tipo: contenido.tipo,
      año: contenido.año,
      puntuacion: Number(contenido.puntuacion),
      descripcion,
      descripcionHTML,
      valoracionesHTML: crearHTMLValoracion(Number(contenido.puntuacion)),
      imagen: contenido.imagen?.trim() || productoExistente.imagen?.trim() || IMAGEN_PREDETERMINADA,
      categoria: categoriaId,
    });
    await productoExistente.save();
    return;
  }

  await Producto.create({
    contenidoId: contenido._id,
    titulo: contenido.titulo,
    tipo: contenido.tipo,
    año: contenido.año,
    descripcion,
    descripcionHTML,
    valoracionesHTML: crearHTMLValoracion(Number(contenido.puntuacion)),
    puntuacion: Number(contenido.puntuacion),
    imagen: contenido.imagen?.trim() || IMAGEN_PREDETERMINADA,
    categoria: categoriaId,
  });
};

export const eliminarProductoSincronizado = async (
  contenido: ContenidoCatalogo,
): Promise<void> => {
  const producto = await buscarProductoExistente(contenido);
  if (producto) await Producto.deleteOne({ _id: producto._id });
};
