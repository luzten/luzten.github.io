# LUZTEN · Página web

Tienda de camisas LUZTEN. Es una página estática: no necesita servidor ni base de datos.

## Qué hay en la carpeta

- `index.html`: el contenido de la página (textos, camisas, botones).
- `styles.css`: los colores, la letra y el acomodo de todo.
- `script.js`: los datos de contacto y el movimiento (el perchero y el giro de las camisas).
- `img/`: las fotos de cada camisa, de frente y de espalda.
- `img/cerca/`: las fotos del visor «Ver de cerca» de cada camisa: espalda, estampado, frente, etiqueta y tela.
- `img/compartir/`: una foto por camisa (1200 x 630, JPG) que WhatsApp muestra como vista previa.
- `camisa/`: una página por camisa (por ejemplo `camisa/jaguar/`). WhatsApp la lee para mostrar la foto; quien la abre llega a esa camisa en la página.

## Verla en tu computador

Haz doble clic en `index.html` y se abre en tu navegador. Así solo la ves tú: para que otras personas la vean, tiene que estar publicada en internet (por ejemplo, con GitHub Pages).

## Cambiar los datos de contacto

Abre `script.js` y busca el bloque **CONFIGURACIÓN** al inicio:

```js
const LUZTEN = {
  whatsapp: "573122308430", // con indicativo, sin + ni espacios
  instagram: "luz__ten",   // sin @
  sitio: "https://luzten.github.io" // la dirección de la página
};
```

Con WhatsApp puesto, «Pedir esta camisa» abre WhatsApp con el mensaje de la camisa y el enlace a su foto (por ejemplo `https://luzten.github.io/camisa/jaguar/`). WhatsApp convierte ese enlace en una vista previa con la foto. Sin WhatsApp, los botones abren el Instagram.

Si conectas un dominio propio (por ejemplo luzten.com), cambia `sitio` y las direcciones `https://luzten.github.io` dentro de cada `camisa/*/index.html`.

## Cambiar precios o agregar camisas

En `index.html`, cada camisa es un bloque `<article class="rack-item">` dentro de la sección `#coleccion`. Cambia el nombre (`<h3>`), la descripción (`<p>`), el precio (`<span class="price">`) y el mensaje de pedido (`data-wa`). Para una camisa nueva:

1. Copia un bloque `<article class="rack-item" data-slug="...">` completo y cambia `data-slug` por el nombre de archivo de la camisa (por ejemplo `tigre`).
2. Pon sus fotos en `img/` como `tigre-front.webp` y `tigre-back.webp`.
3. Súmala a la lista de la portada en `index.html` (busca `var camisas`), para que también pueda salir al azar.
4. Pon sus fotos del visor en `img/cerca/` como `tigre-espalda.webp`, `tigre-estampado.webp`, `tigre-frente.webp`, `tigre-etiqueta.webp` y `tigre-tela.webp`.
5. Copia la carpeta `camisa/jaguar/` como `camisa/tigre/`, cambia en su `index.html` el nombre, la descripción y la palabra `jaguar`, y pon su foto para compartir en `img/compartir/tigre.jpg`.

## Portada al azar

La camisa grande del inicio cambia en cada visita, sin repetir la de la vez anterior. Al tocarla, la página baja hasta esa camisa en la colección.

## Entrada con luces

Al abrir la página, la luz se enciende sobre el logo LUZTEN y luego aparece todo. Sale una sola vez por visita (si la persona recarga, no se repite) y se salta al tocar la pantalla o mover el mouse. Si el celular tiene activado «reducir movimiento», no aparece.

## Ver de cerca

Al tocar una camisa (o su botón «Ver de cerca») se abre un visor con cinco fotos: espalda, estampado, frente, etiqueta y tela. Un toque o clic acerca la foto donde se tocó; en celular, deslizar a los lados cambia de foto. El botón «atrás» del celular cierra el visor sin salir de la página.
