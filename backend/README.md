# VintageGameVault - Backend

REST API para una tienda de videojuegos retro. Desarrollada con Node.js, Express y MongoDB.

## Tecnologías

- Node.js + Express
- MongoDB + Mongoose
- JSON Web Token (JWT)
- Bcrypt
- Jest + Supertest (testing)

## Instalación

```bash
cd backend
npm install
```

El backend está desplegado en **Render**. Cada vez que se suben cambios a la rama principal del repositorio en GitHub, Render reconstruye y publica automáticamente la API, generando un enlace público para consumir los endpoints desde el frontend o herramientas externas.

Crea un archivo `.env` en la carpeta `backend` con las siguientes variables:

```
DB_URL=mongodb+srv://<usuario>:<password>@cluster.mongodb.net/<db>
JWT_SECRET=tu_clave_secreta
```

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor en desarrollo (con nodemon) |
| `npm start` | Inicia el servidor en producción |
| `npm test` | Ejecuta todos los tests |
| `npm run seed` | Carga datos iniciales en la base de datos |


## Deploy

El despliegue del backend se realiza en Render. Cada vez que se suben cambios a la rama principal del repositorio en GitHub, Render reconstruye y publica automáticamente la API, generando un enlace público para consumir los endpoints desde el frontend o herramientas externas.

## Seed

Carga el catálogo de videojuegos retro desde `src/data/Game_Data_Excel_Real.csv` en la base de datos.

- **Automático:** al arrancar el servidor, si la colección de productos está vacía se ejecuta solo, garantizando que el frontend disponga de datos desde el primer momento.
- **Manual:** `npm run seed` borra los productos existentes e inserta el catálogo completo desde cero.

## Endpoints

### Usuarios — `api/v1/users`

- **POST** `/register` — Registrar nuevo usuario
- **POST** `/login` — Iniciar sesión y obtener token JWT
- **GET** `/profile` — Ver perfil del usuario autenticado 🔒
- **PUT** `/update` — Actualizar datos del perfil 🔒

### Productos — `api/v1/products`

- **GET** `/` — Listar todos los productos _(filtros opcionales: `platform`, `genre`, `minPrice`, `maxPrice`)_
- **GET** `/:id` — Obtener un producto por su ID
- **POST** `/` — Crear un nuevo producto 🔒 Admin
- **PUT** `/:id` — Actualizar un producto existente 🔒 Admin
- **DELETE** `/:id` — Eliminar un producto 🔒 Admin

### Colección de juegos — `api/v1/user-games`

- **GET** `/` — Ver los juegos guardados por el usuario 🔒
- **POST** `/` — Añadir un juego a la colección del usuario 🔒
- **PUT** `/:id` — Actualizar el estado de un juego (ej. "playing", "completed") 🔒
- **DELETE** `/:id` — Eliminar un juego de la colección 🔒

### Pedidos — `api/v1/orders`

- **GET** `/` — Ver todos los pedidos del usuario 🔒
- **GET** `/:id` — Ver un pedido concreto por su ID 🔒
- **POST** `/` — Crear un nuevo pedido 🔒
- **PUT** `/:id` — Actualizar el estado de un pedido 🔒

### Suscripciones — `api/v1/subscriptions`

- **POST** `/` — Crear una nueva suscripción 🔒
- **DELETE** `/` — Cancelar una suscripción por email (enviar `{ email }` en el body) 🔒

> Las suscripciones permiten a los usuarios acceder a beneficios exclusivos y contenido premium dentro de la plataforma.

> 🔒 Requiere token JWT en la cabecera `Authorization: Bearer <token>`

## Testing

```bash
npm test
```

Los tests incluyen:
- **Tests unitarios** (Jest): controladores, middlewares y utilidades con mocks.
- **Tests de integración** (Jest + Supertest): endpoints HTTP reales con modelos mockeados.
