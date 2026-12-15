import mongoose, { Schema } from "mongoose";

export type TipoProducto = "Película" | "Serie";

export interface ProductoDatos {
  titulo: string;
  tipo: TipoProducto;
  año: number;
  descripcion: string;
  descripcionHTML: string;
  valoracionesHTML: string;
  puntuacion: number;
  imagen: string;
  categoria: mongoose.Types.ObjectId;
  contenidoId?: mongoose.Types.ObjectId;
}

const productoSchema = new Schema<ProductoDatos>(
  {
    titulo: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },
    tipo: {
      type: String,
      required: true,
      enum: ["Película", "Serie"],
    },
    año: {
      type: Number,
      required: true,
      min: 1888,
      max: 2100,
    },
    descripcion: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    descripcionHTML: {
      type: String,
      default: "",
      maxlength: 5000,
    },
    valoracionesHTML: {
      type: String,
      default: "<p>Contenido incorporado al catálogo de SCREENORA.</p>",
      maxlength: 5000,
    },
    puntuacion: {
      type: Number,
      min: 0,
      max: 10,
      default: 8,
    },
    imagen: {
      type: String,
      required: true,
      trim: true,
    },
    categoria: {
      type: Schema.Types.ObjectId,
      ref: "Categoria",
      required: true,
    },
    contenidoId: {
      type: Schema.Types.ObjectId,
      ref: "Contenido",
      default: undefined,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

productoSchema.index({ titulo: 1 });
productoSchema.index({ año: -1 });
productoSchema.index({ puntuacion: -1 });
productoSchema.index({ contenidoId: 1 });

const Producto = mongoose.model<ProductoDatos>(
  "Producto",
  productoSchema,
  "productos",
);

export default Producto;
