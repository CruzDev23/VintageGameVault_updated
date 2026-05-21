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
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@vintagegamevault.local
ADMIN_PASSWORD=tu_contraseña_admin_segura
```

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor en desarrollo (con nodemon) |
| `npm start` | Inicia el servidor en producción |
| `npm test` | Ejecuta todos los tests |
| `npm run seed` | Carga datos iniciales en la base de datos |


## Deploy

El despliegue del backend se realiza en **Render**. Cada vez que se suben cambios a la rama principal del repositorio en GitHub, Render reconstruye y publica automáticamente la API.

## Seed

Carga el catálogo de videojuegos retro desde `src/data/Game_Data_Excel_Real.csv` en la base de datos.

- **Automático:** al arrancar el servidor, si la colección de productos está vacía se ejecuta solo, garantizando que el frontend disponga de datos desde el primer momento.
- **Manual:** `npm run seed` borra los productos existentes e inserta el catálogo completo desde cero.
- **Admin:** cada vez que se ejecuta el seed (automático o manual), garantiza la existencia del usuario administrador usando las credenciales de las variables de entorno `ADMIN_USERNAME`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`.

## Autenticación y Control de Acceso

### Sistema de Roles

La aplicación implementa un sistema de roles basado en JWT:

- **Usuario (user):** rol por defecto para usuarios registrados. Acceso limitado a sus propios datos.
- **Administrador (admin):** acceso total a la aplicación y a toda la base de datos. Gestiona productos, usuarios y pedidos globales.

### Flujo de Autenticación

1. **Registro:** crea un usuario con rol `user` por defecto.
2. **Login:** retorna un JWT que incluye `userId`, `role` e `isActive`.
3. **Acceso a rutas protegidas:** valida el token y rechaza acceso si `isActive: false`.
4. **Operaciones de admin:** requieren `authorizeRoles('admin')` además de autenticación.

### Crear el Primer Administrador

El seed garantiza un admin inicial al arrancar. Para cambiar sus credenciales, edita el `.env`:

```env
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@vintagegamevault.local
ADMIN_PASSWORD=tu_contraseña_segura
```

Ejecuta `npm run seed` o reinicia el servidor. Si el email existe, será promovido a admin; en caso contrario, se crea una nueva cuenta.

### Rutas Protegidas por Rol

| Endpoint | Rol Requerido | Descripción |
|---|---|---|
| `POST /api/v1/products/` | admin | Crear producto |
| `PUT /api/v1/products/:id` | admin | Actualizar producto |
| `DELETE /api/v1/products/:id` | admin | Eliminar producto |
| `POST /api/v1/upload/` | admin | Subir imágenes |
| `GET /api/v1/users/` | admin | Listar todos los usuarios |
| `GET /api/v1/users/:id` | admin | Ver usuario por ID |
| `DELETE /api/v1/users/:id` | admin | Eliminar usuario (otros) |
| `GET /api/v1/orders/` | admin | Ver todos los pedidos |
| `PUT /api/v1/orders/:id` | admin | Actualizar cualquier pedido |
| `DELETE /api/v1/orders/:id` | admin | Eliminar cualquier pedido |

## Endpoints


### Endpoints
| Recurso | Método | Endpoint | Descripción | Auth |
| :--- | :--- | :--- | :--- | :--- |
| **Usuarios** | `POST` | `/api/v1/users/register` | Registrar nuevo usuario | |
| **Usuarios** | `POST` | `/api/v1/users/login` | Iniciar sesión y obtener token JWT | |
| **Usuarios** | `GET` | `/api/v1/users/profile` | Ver perfil del usuario autenticado | 🔒 |
| **Usuarios** | `PUT` | `/api/v1/users/update` | Actualizar datos del perfil | 🔒 |
| **Usuarios** | `GET` | `/api/v1/users/` | Listar todos los usuarios | 🔒 👑 |
| **Usuarios** | `GET` | `/api/v1/users/:id` | Ver datos de un usuario | 🔒 👑 |
| **Usuarios** | `DELETE` | `/api/v1/users/:id` | Eliminar un usuario | 🔒 👑 |
| **Productos** | `GET` | `/api/v1/products/` | Listar productos (filtros: `platform`, `genre`, `minPrice`, `maxPrice`) | |
| **Productos** | `GET` | `/api/v1/products/:id` | Obtener un producto por su ID | |
| **Productos** | `POST` | `/api/v1/products/` | Crear un nuevo producto | 🔒 👑 |
| **Productos** | `PUT` | `/api/v1/products/:id` | Actualizar un producto existente | 🔒 👑 |
| **Productos** | `DELETE` | `/api/v1/products/:id` | Eliminar un producto | 🔒 👑 |
| **Upload** | `POST` | `/api/v1/upload/` | Subir imagen a Cloudinary | 🔒 👑 |
| **Colección** | `GET` | `/api/v1/user-games/` | Ver los juegos guardados por el usuario | 🔒 |
| **Colección** | `POST` | `/api/v1/user-games/` | Añadir un juego a la colección | 🔒 |
| **Colección** | `PUT` | `/api/v1/user-games/:id` | Actualizar estado (`owned`, `wishlisted`, `sold`) | 🔒 |
| **Colección** | `DELETE` | `/api/v1/user-games/:id` | Eliminar un juego de la colección | 🔒 |
| **Pedidos** | `POST` | `/api/v1/orders/` | Crear un nuevo pedido | 🔒 |
| **Pedidos** | `GET` | `/api/v1/orders/` | Ver pedidos (usuario: suyos, admin: todos) | 🔒 |
| **Pedidos** | `GET` | `/api/v1/orders/:id` | Ver un pedido (usuario: solo suyos, admin: cualquiera) | 🔒 |
| **Pedidos** | `PUT` | `/api/v1/orders/:id` | Actualizar estado pedido (usuario: suyos, admin: cualquiera) | 🔒 |
| **Pedidos** | `DELETE` | `/api/v1/orders/:id` | Eliminar pedido (usuario: suyos, admin: cualquiera) | 🔒 |
| **Suscripciones** | `POST` | `/api/v1/subscriptions/` | Crear una nueva suscripción | 🔒 |
| **Suscripciones** | `DELETE` | `/api/v1/subscriptions/` | Cancelar suscripción (enviar `{ email }` en body) | 🔒 |

> 🔒 Requiere token JWT en la cabecera `Authorization: Bearer <token>`
> 
> 👑 Requiere rol de administrador

## Testing

```bash
npm test
```

Los tests incluyen:
- **Tests unitarios** (Jest): controladores, middlewares y utilidades con mocks.
- **Tests de integración** (Jest + Supertest): endpoints HTTP reales con dependencias mockeadas.
