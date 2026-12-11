# Consulta de predicciones comerciales

Interfaz React con React Leaflet y mapas Esri World Topo Map, World Imagery y
World Dark Gray Canvas. Permite cambiar el estilo, elegir un punto o introducir
coordenadas para consultar la API Flask. También permite buscar una dirección,
elegir una de hasta cinco coincidencias y después consultar la predicción.

Los colores del punto y del radio de predicción para cada estilo se pueden
ajustar en `coloresPrediccion` dentro de `src/components/MapView.jsx`.
El color de la ubicación elegida se configura con `colorUbicacion` en
`src/App.jsx`.

El proyecto utiliza Tailwind CSS mediante su plugin de Vite. Se omite Preflight
para conservar los estilos de Leaflet. Los estilos de la interfaz están en los
componentes; `src/index.css` contiene las importaciones y la animación personalizada.

## Desarrollo

Se necesita Node.js 20.19.x o 22.12+ (se recomienda una versión LTS compatible),
la API de `../notebooks/backend/6_API-REST.py` y Elasticsearch con el índice de
predicciones publicado. La búsqueda de direcciones requiere además el índice
`geocoder_mexico` (configurable con `GEOCODER_INDEX`). Desde la raíz del repositorio:

```bash
python notebooks/backend/6_API-REST.py
```

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Abre la dirección que muestra Vite. En Codespaces, abre el puerto de Vite desde
la pestaña **Puertos**. Vite redirige `/predict`, `/geocode` y `/health` a Flask en
`127.0.0.1:5001`; la API no necesita exponerse al navegador.

```bash
npm test
npm run lint
npm run build
```

La predicción procede del punto precalculado más cercano, siempre que esté a
75 m o menos. La cobertura depende del índice publicado y el resultado es una
estimación, no una garantía de rentabilidad. Después de consultar, el resultado
se muestra sobre el mapa. El botón «Ver la dirección» abre una ventana con la
dirección indexada más cercana al punto de predicción, si existe una a 100 m o menos;
es una referencia aproximada y puede diferir de la ubicación seleccionada.
Esta búsqueda también requiere el índice `geocoder_mexico`. El círculo del mapa representa el
radio máximo alrededor del punto de predicción encontrado, no la cobertura total
de todos los puntos. En pantallas estrechas, la leyenda aparece arriba del mapa
y el resultado en su parte inferior.
El navegador solicita las imágenes
del mapa a Esri sin clave; consulta las condiciones de uso de
[World Topo Map](https://goto.arcgisonline.com/maps/World_Topo_Map) y
[World Imagery](https://goto.arcgisonline.com/maps/World_Imagery), además de las
condiciones de [World Dark Gray Canvas](https://goto.arcgisonline.com/maps/World_Dark_Gray_Base), antes de publicar la app.

El proxy es solo para desarrollo. En producción, sirve la aplicación y
redirige `/predict`, `/geocode` (incluido `/geocode/reverse`) y `/health` a Flask desde el mismo origen. Para una API en
otro origen habría que configurar CORS y adaptar la URL utilizada por el cliente.
# up-lab-ui
