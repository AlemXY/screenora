# SCREENORA

Aplicación web de catálogo de películas y series.

## Arquitectura

- Frontend: React, TypeScript, Vite, Tailwind CSS y React Query.
- Backend: Node.js, Express, TypeScript y Mongoose.
- Base de datos: MongoDB Atlas.
- Publicación: frontend en Netlify y backend en Render.

## Backend en Render

El archivo `render.yaml` contiene la configuración inicial del servicio. Al crear el servicio desde el repositorio, revisa que el directorio raíz sea `server`.

Comando de compilación: `npm install && npm run build`

Comando de inicio: `npm start`

Variables de entorno necesarias:

- `MONGODB_URI`
- `MONGODB_DB_NAME`
- `JWT_SECRET`
- `NODE_ENV=production`
- `RENDER=true`
- `CLIENT_URLS` con el dominio de Netlify, sin barra final

El servicio sirve las imágenes desde `server/public/imagenes` bajo la ruta `/imagenes`.

## Frontend en Netlify

El archivo `netlify.toml` define el directorio base `client`, el comando `npm run build` y el directorio de publicación `dist`.

Variable de entorno necesaria:

- `VITE_API_URL` con la URL pública del backend de Render, sin barra final. Configúrala en Netlify antes de volver a publicar el frontend.

En Render, reemplaza `CLIENT_URLS` por el dominio definitivo de Netlify para permitir las solicitudes del frontend.

El archivo `client/public/_redirects` permite que las rutas de React Router se resuelvan en Netlify.

## Preparación inicial de MongoDB

Desde la carpeta `server`, configura temporalmente las variables en `.env` usando tus propios valores.

Para crear o actualizar las categorías ejecuta `npm run seed:categorias`.

Si la base de datos ya contiene las categorías anteriores `Acción` y `Ciencia ficción`, ejecuta `npm run update:categorias` para migrarlas a los nombres actuales.

Para registrar los productos de demostración con puntuaciones y textos HTML ejecuta `npm run seed:productos`.

Para registrar los directores ejecuta `npm run seed:directores`.

Los scripts utilizan MongoDB Atlas y no deben ejecutarse con una URI de una base de datos distinta de la configurada para SCREENORA.

## Parámetros de la API de productos

`GET /api/productos?page=1&limit=8&search=dark&sortBy=titulo&order=asc&categoria=ID`

- `page`: página solicitada, desde 1.
- `limit`: cantidad por página, entre 1 y 24.
- `search`: busca coincidencias en título, tipo y descripción.
- `sortBy`: `titulo`, `año`, `puntuacion` o `createdAt`.
- `order`: `asc` o `desc`.
- `categoria`: identificador opcional de la categoría.

`GET /api/productos/ID` devuelve el detalle de un producto, incluida su puntuación y los campos HTML almacenados en MongoDB.

## Rutas principales del frontend

- `/`: página principal.
- `/catalogo`: catálogo con búsqueda, ordenamiento y paginación.
- `/catalogo/:id`: detalle de película o serie.
- `/administracion/contenidos`: autenticación administrativa y operaciones CRUD.
- `/directores`: catálogo de directores.
