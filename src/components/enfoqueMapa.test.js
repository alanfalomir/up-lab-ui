import { test } from 'node:test'
import assert from 'node:assert/strict'
import { enfocarMapa } from './enfoqueMapa.js'

function mapaSimulado(ancho, zoom) {
  const llamadas = []
  return {
    llamadas,
    getContainer: () => ({ getBoundingClientRect: () => ({ width: ancho }) }),
    getSize: () => ({ x: ancho, y: 600 }),
    getZoom: () => zoom,
    project: (posicion, nivel) => {
      assert.deepEqual(posicion, [19, -99])
      assert.equal(nivel, 16)
      return { add: ([x, y]) => [1000 + x, 2000 + y] }
    },
    unproject: (punto, nivel) => ({ punto, nivel }),
    setView: (...args) => llamadas.push(['setView', ...args]),
  }
}

test('al consultar en móvil sitúa el punto en el espacio visible con zoom fijo', () => {
  for (const zoom of [8, 16, 19]) {
    const mapa = mapaSimulado(700, zoom)
    enfocarMapa(mapa, { latitude: 19, longitude: -99, alejarEnMovil: true })
    enfocarMapa(mapa, { latitude: 19, longitude: -99, alejarEnMovil: true })
    assert.deepEqual(mapa.llamadas, [
      ['setView', { punto: [895, 2120], nivel: 16 }, 16],
      ['setView', { punto: [895, 2120], nivel: 16 }, 16],
    ])
  }
})

test('conserva el enfoque anterior en escritorio y al seleccionar una dirección', () => {
  for (const [ancho, alejarEnMovil] of [[701, true], [400, false]]) {
    const mapa = mapaSimulado(ancho, 12)
    enfocarMapa(mapa, { latitude: 19, longitude: -99, alejarEnMovil })
    assert.deepEqual(mapa.llamadas, [['setView', [19, -99], 17]])
  }
})
