# LUZTEN · Página web

Tienda de camisas LUZTEN. Es una página estática: no necesita servidor ni base de datos.

## Qué hay en la carpeta

- `index.html`: el contenido de la página (textos, camisas, botones).
- `styles.css`: los colores, la letra y el acomodo de todo.
- `script.js`: los datos de contacto y el movimiento (el perchero y el giro de las camisas).
- `img/`: las fotos de cada camisa, de frente y de espalda.

## Verla en tu computador

Haz doble clic en `index.html` y se abre en tu navegador. Así solo la ves tú: para que otras personas la vean, tiene que estar publicada en internet (por ejemplo, con GitHub Pages).

## Cambiar los datos de contacto

Abre `script.js` y busca el bloque **CONFIGURACIÓN** al inicio:

```js
const LUZTEN = {
  whatsapp: "",            // con indicativo, sin + ni espacios. Ej: "573001234567"
  instagram: "luz__ten"    // sin @
};
```

Con WhatsApp puesto, los botones de pedido abren WhatsApp con el mensaje de la camisa elegida. Sin WhatsApp, abren el Instagram.

## Cambiar precios o agregar camisas

En `index.html`, cada camisa es un bloque `<article class="rack-item">` dentro de la sección `#coleccion`. Cambia el nombre (`<h3>`), la descripción (`<p>`), el precio (`<span class="price">`) y el mensaje de pedido (`data-wa`). Para una camisa nueva, copia un bloque completo y pon sus fotos de frente y espalda en `img/`.
