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


### Endpoints
| Recurso | Método | Endpoint | Descripción | Auth |
| :--- | :--- | :--- | :--- | :--- |
| **Usuarios** | `POST` | `/api/v1/users/register` | Registrar nuevo usuario | |
| **Usuarios** | `POST` | `/api/v1/users/login` | Iniciar sesión y obtener token JWT | |
| **Usuarios** | `GET` | `/api/v1/users/profile` | Ver perfil del usuario autenticado | 🔒 |
| **Usuarios** | `PUT` | `/api/v1/users/update` | Actualizar datos del perfil | 🔒 |
| **Productos** | `GET` | `/api/v1/products/` | Listar productos (filtros: `platform`, `genre`, `price`) | |
| **Productos** | `GET` | `/api/v1/products/:id` | Obtener un producto por su ID | |
| **Productos** | `POST` | `/api/v1/products/` | Crear un nuevo producto | 🔒 Admin |
| **Productos** | `PUT` | `/api/v1/products/:id` | Actualizar un producto existente | 🔒 Admin |
| **Productos** | `DELETE` | `/api/v1/products/:id` | Eliminar un producto | 🔒 Admin |
| **Colección** | `GET` | `/api/v1/user-games/` | Ver los juegos guardados por el usuario | 🔒 |
| **Colección** | `POST` | `/api/v1/user-games/` | Añadir un juego a la colección | 🔒 |
| **Colección** | `PUT` | `/api/v1/user-games/:id` | Actualizar estado (ej. "playing", "completed") | 🔒 |
| **Colección** | `DELETE` | `/api/v1/user-games/:id` | Eliminar un juego de la colección | 🔒 |
| **Pedidos** | `GET` | `/api/v1/orders/` | Ver todos los pedidos del usuario | 🔒 |
| **Pedidos** | `GET` | `/api/v1/orders/:id` | Ver un pedido concreto por su ID | 🔒 |
| **Pedidos** | `POST` | `/api/v1/orders/` | Crear un nuevo pedido | 🔒 |
| **Pedidos** | `PUT` | `/api/v1/orders/:id` | Actualizar el estado de un pedido | 🔒 |
| **Suscripciones** | `POST` | `/api/v1/subscriptions/` | Crear una nueva suscripción | 🔒 |
| **Suscripciones** | `DELETE` | `/api/v1/subscriptions/` | Cancelar suscripción (enviar `{ email }` en body) | 🔒 |

> Las suscripciones permiten a los usuarios acceder a beneficios exclusivos y contenido premium dentro de la plataforma.

> 🔒 Requiere token JWT en la cabecera `Authorization: Bearer <token>`

## Testing

```bash
npm test
```

Los tests incluyen:
- **Tests unitarios** (Jest): controladores, middlewares y utilidades con mocks.
- **Tests de integración** (Jest + Supertest): endpoints HTTP reales con modelos mockeados.
