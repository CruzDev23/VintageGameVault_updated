# VintageGameVault Frontend

VintageGameVault es una plataforma web que permite a los usuarios explorar, comprar, vender y suscribirse a videojuegos retro de distintas consolas y épocas. La aplicación está diseñada para ofrecer una experiencia intuitiva y moderna, facilitando la adquisición de títulos clásicos.

**Funciones principales:**
- Explora un catálogo de videojuegos retro filtrando por consola, género y nombre.
- Añade juegos al carrito y realiza compras de manera sencilla y segura.
- Regístrate o inicia sesión para acceder a tu perfil, gestionar tus pedidos("My Vault").
- Suscríbete para recibir informacion de nuevos juegos.
- Interfaz adaptable a dispositivos móviles y escritorio.

La app conecta con un backend Node.js/Express y una base de datos MongoDB para gestionar usuarios, productos, pedidos y suscripciones.

## Instalación

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Estructura principal
- `src/` — Código fuente de la aplicación
  - `components/` — Componentes reutilizables (NavBar, Footer, GameCard, etc.)
  - `pages/` — Vistas principales (Home, Shop, ProductDetail, Login, Register, etc.)
  - `context/` — Contextos globales (auth, cart)
  - `hooks/` — Custom hooks
  - `services/` — Lógica de acceso a APIs
  - `assets/` — Imágenes y recursos estáticos
- `public/` — Archivos públicos

## Variables CSS globales
El proyecto utiliza variables CSS en `App.css` para colores, espaciados y tipografías, facilitando la personalización y el mantenimiento de estilos.

## Despliegue

El frontend está desplegado en **Netlify**. Cada vez que se suben cambios a la rama principal del repositorio en GitHub, Netlify reconstruye y publica automáticamente la aplicación, generando un enlace público para acceder a la web.

Enlace público: https://vintagegamevault.netlify.app

## Servicios externos

La gestión y almacenamiento de imágenes se realiza a través de Cloudinary. Cuando los usuarios suben imágenes (por ejemplo, para su perfil), estas se almacenan y sirven desde Cloudinary mediante integración directa en el frontend.

## Características principales
- Autenticación de usuarios (registro, login, logout)
- Carrito de compras persistente y gestión de productos
- Filtros y búsqueda de juegos retro
- Página de detalles de producto con compra y suscripción
- Gestión de perfil y pedidos en "Mi Vault"
- Responsive design para móviles y escritorio
- Integración con backend Node.js/Express y MongoDB

## Limitaciones actuales
- No se han añadido imágenes a los juegos por cuestiones de tiempo, ya que implicaba buscar y asociar manualmente la imagen correspondiente a cada título del catálogo.

## Mejoras visuales implementadas
- Imagen de portada de stock (`Game-Cover.jpg`) como fallback en GameCard y ProductDetail cuando la base de datos no contiene imagen del juego.
- Animaciones suaves con Framer Motion en estados de carga (skeleton screens) y confirmación de compra exitosa.

## Dependencias principales
- React 19+
- Vite
- React Router DOM
- Context API
- Axios
- React Hook Form
- React Hot Toast
- Lucide React
- Framer Motion


## Buenas prácticas
- Usa componentes reutilizables y hooks personalizados para lógica compartida.
- Sigue las reglas de ESLint para mantener un código limpio y consistente.

## Cambios recientes (Mayo 2026)

- La edición y borrado de juegos solo está disponible desde la sección **MyVault**.
- Si un juego no tiene stock, en su detalle aparece un botón **Add to Wishlist**. Si ya está en la wishlist, se muestra **Remove from Wishlist** para quitarlo.
- Al añadir un juego a la wishlist, aparece un toast: "Added to wishlist succesfully"
- Al quitarlo de la wishlist, aparece un toast: "Removed from wishlist."

### Mejoras recientes (Mayo 2026)

- Tablas de administración (productos y usuarios) ahora tienen scroll lateral y vertical consistente, mejorando la experiencia en pantallas pequeñas y con muchos datos.
- Confirmación de borrado de usuarios mediante toast interactivo (sin ventanas de confirmación nativas).
- Notificaciones de éxito/error con react-hot-toast para todas las acciones CRUD.
- Limpieza de código: eliminación de imports duplicados y mejoras de legibilidad.
- Validación automática tras cada cambio para asegurar la estabilidad.




## Panel de Administración (Admin Dashboard)


El panel de administración permite a los administradores:

- Visualizar y gestionar todos los productos del catálogo (editar stock y precio, eliminar productos).
- Visualizar y gestionar todos los pedidos realizados (cambiar estado, cancelar pedidos, eliminar pedidos).
- Visualizar y gestionar todos los usuarios registrados (eliminar usuarios, ver información relevante).
- Visualizar y gestionar la lista de suscriptores al newsletter.
- Todas las acciones administrativas muestran notificaciones de éxito o error mediante react-hot-toast.
- Las tablas muestran animaciones de carga con Framer Motion mientras se obtienen los datos.
- El acceso está protegido y solo es visible para administradores autenticados.





