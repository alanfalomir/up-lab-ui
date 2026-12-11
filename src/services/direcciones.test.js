import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { buscarDirecciones } from './direcciones.js'

const fetchOriginal = globalThis.fetch
afterEach(() => { globalThis.fetch = fetchOriginal })

test('busca direcciones y conserva las coordenadas recibidas', async () => {
  const resultados = [{ direccion: 'Calle ejemplo', municipio: 'Coyoacán', estado: 'CDMX', latitude: 19.4, longitude: -99.1 }]
  globalThis.fetch = async (url, opciones) => {
    assert.equal(url, '/geocode')
    assert.equal(opciones.method, 'POST')
    assert.deepEqual(JSON.parse(opciones.body), { direccion: 'Calle ejemplo' })
    return new Response(JSON.stringify({ resultados }))
  }
  assert.deepEqual(await buscarDirecciones('Calle ejemplo'), resultados)
})

test('acepta cero resultados y rechaza coordenadas inválidas', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ resultados: [] }))
  assert.deepEqual(await buscarDirecciones('ninguna'), [])
  globalThis.fetch = async () => new Response(JSON.stringify({
    resultados: [{ direccion: 'Calle', municipio: '', estado: '', latitude: 91, longitude: 0 }],
  }))
  await assert.rejects(buscarDirecciones('Calle'), /respuesta inválida/)
})

test('informa errores de la API y permite cancelar la búsqueda', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ error: 'Índice de direcciones no disponible' }), { status: 503 })
  await assert.rejects(buscarDirecciones('Calle'), /Índice de direcciones no disponible/)
  globalThis.fetch = async () => new Response('<h1>Not Found</h1>', { status: 404 })
  await assert.rejects(buscarDirecciones('Calle'), /Reinicia la API y Vite/)
  globalThis.fetch = async () => new Response('Error interno', { status: 500 })
  await assert.rejects(buscarDirecciones('Calle'), /error \(500\)/)
  globalThis.fetch = async () => { throw new DOMException('Cancelado', 'AbortError') }
  await assert.rejects(buscarDirecciones('Calle'), { name: 'AbortError' })
})
