export function enfocarMapa(mapa, enfoque) {
  const posicion = [enfoque.latitude, enfoque.longitude]
  if (enfoque.alejarEnMovil && mapa.getContainer().getBoundingClientRect().width <= 700) {
    const zoom = 16
    const tamano = mapa.getSize()
    const centro = mapa.project(posicion, zoom).add([-tamano.x * 0.15, tamano.y * 0.2])
    mapa.setView(mapa.unproject(centro, zoom), zoom)
  } else {
    mapa.setView(posicion, Math.max(mapa.getZoom(), 17))
  }
}
