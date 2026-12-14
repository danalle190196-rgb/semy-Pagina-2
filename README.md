# Nocturne Originals — Tienda Online (Local Host)

Reconstrucción local y modular de la tienda online **Nocturne Originals** exportada desde Google Stitch.

## Estructura del proyecto

- `server.mjs`: Servidor HTTP local sin dependencias externas (Node.js).
- `package.json`: Scripts de inicio (`npm start` / `npm run dev`).
- `public/index.html`: Documento principal con la estructura semántica.
- `public/css/styles.css`: Utilidades visuales personalizadas (spotlight, máscaras e íconos).
- `public/js/tailwind.config.js`: Configuración de paleta, tipografía, espaciado y transiciones.
- `public/js/products.js`: Catálogo de productos con rutas locales.
- `public/js/app.js`: Lógica interactiva (filtros, búsqueda, ordenamiento, vista rápida, carrito con persistencia local y notificaciones).
- `public/assets/images/`: Imágenes locales del catálogo y del hero.

## Cómo ejecutar en localhost

```powershell
node server.mjs
```

Luego abre en tu navegador: [http://localhost:3000](http://localhost:3000)

Puedes cambiar el puerto con la variable de entorno `PORT`:

```powershell
$env:PORT=4000; node server.mjs
```
