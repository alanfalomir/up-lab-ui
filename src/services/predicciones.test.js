import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { consultarPrediccion, validarCoordenadas } from './predicciones.js'

const fetchOriginal = globalThis.fetch
afterEach(() => { globalThis.fetch = fetchOriginal })

test('valida coordenadas vacías, no numéricas y fuera de rango', () => {
  for (const punto of [
    { latitude: '', longitude: '-99' },
    { latitude: ' ', longitude: '0' },
    { latitude: 'abc', longitude: '0' },
    { latitude: '91', longitude: '-99' },
    { latitude: '19', longitude: '-181' },
  ]) {
    assert.ok(validarCoordenadas(punto).error)
  }
  assert.deepEqual(validarCoordenadas({ latitude: '0', longitude: '-180' }), {
    coordenadas: { latitude: 0, longitude: -180 },
  })
})

test('envía las coordenadas y devuelve la predicción', async () => {
  const punto = { latitude: 19.4, longitude: -99.1 }
  const resultado = { status: 'ok', prediction: 'OXXO', confidence: 82, distance_m: 35, max_dist_m: 75, location: { lat: 19.4, lon: -99.1 } }
  globalThis.fetch = async (url, opciones) => {
    assert.equal(url, '/predict')
    assert.equal(opciones.method, 'POST')
    assert.deepEqual(JSON.parse(opciones.body), punto)
    return new Response(JSON.stringify(resultado))
  }
  assert.deepEqual(await consultarPrediccion(punto), resultado)
})

test('acepta una respuesta sin cobertura', async () => {
  const resultado = { status: 'sin_cobertura', max_dist_m: 75 }
  globalThis.fetch = async () => new Response(JSON.stringify(resultado))
  assert.deepEqual(await consultarPrediccion({ latitude: 0, longitude: 0 }), resultado)
})

test('muestra errores de la API y rechaza respuestas inesperadas', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ error: 'Índice no disponible' }), { status: 503 })
  await assert.rejects(consultarPrediccion({}), /Índice no disponible/)
  globalThis.fetch = async () => new Response(JSON.stringify({ status: 'ok' }))
  await assert.rejects(consultarPrediccion({}), /respuesta inválida/)
})

test('rechaza una predicción sin radio de búsqueda válido', async () => {
  const resultado = { status: 'ok', prediction: 'OXXO', confidence: 82, distance_m: 35, location: { lat: 19.4, lon: -99.1 } }
  for (const radio of [undefined, 0, -1]) {
    globalThis.fetch = async () => new Response(JSON.stringify({ ...resultado, max_dist_m: radio }))
    await assert.rejects(consultarPrediccion({}), /respuesta inválida/)
  }
})

test('distingue errores de conexión y cancelación', async () => {
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch') }
  await assert.rejects(consultarPrediccion({}), /conectar con la API/)
  globalThis.fetch = async () => { throw new DOMException('Cancelado', 'AbortError') }
  await assert.rejects(consultarPrediccion({}), { name: 'AbortError' })
})
