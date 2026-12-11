import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { buscarDireccionCercana, buscarDirecciones } from './direcciones.js'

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

test('busca la dirección cercana a las coordenadas de la predicción', async () => {
  const punto = { latitude: 19.4, longitude: -99.1 }
  const resultado = { direccion: 'Calle ejemplo', municipio: 'Coyoacán', estado: 'CDMX', ...punto, distancia_m: 12.3 }
  globalThis.fetch = async (url, opciones) => {
    assert.equal(url, '/geocode/reverse')
    assert.deepEqual(JSON.parse(opciones.body), punto)
    return new Response(JSON.stringify({ resultado }))
  }
  assert.deepEqual(await buscarDireccionCercana(punto), resultado)
})

test('acepta que no haya dirección cercana y rechaza respuestas inválidas', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ resultado: null }))
  assert.equal(await buscarDireccionCercana({}), null)
  for (const resultado of [undefined, { direccion: 'Calle', municipio: '', estado: '', latitude: 0, longitude: 0, distancia_m: -1 }]) {
    globalThis.fetch = async () => new Response(JSON.stringify({ resultado }))
    await assert.rejects(buscarDireccionCercana({}), /respuesta inválida/)
  }
  globalThis.fetch = async () => new Response(JSON.stringify({ error: 'Índice de direcciones no disponible' }), { status: 503 })
  await assert.rejects(buscarDireccionCercana({}), /Índice de direcciones no disponible/)
})
