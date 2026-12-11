export function validarCoordenadas({ latitude, longitude }) {
  if (String(latitude).trim() === '' || String(longitude).trim() === '') {
    return { error: 'Introduce la latitud y la longitud, o selecciona un punto en el mapa.' }
  }
  const lat = Number(latitude)
  const lon = Number(longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return { error: 'Introduce una latitud entre -90 y 90 y una longitud entre -180 y 180.' }
  }
  return { coordenadas: { latitude: lat, longitude: lon } }
}

export async function consultarPrediccion(coordenadas, signal) {
  let respuesta
  try {
    respuesta = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(coordenadas),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('No fue posible conectar con la API. Comprueba que esté en ejecución.')
  }

  let datos
  try {
    datos = await respuesta.json()
  } catch {
    throw new Error('La API devolvió una respuesta inválida.')
  }
  if (!respuesta.ok) throw new Error(datos.error || `La API respondió con error (${respuesta.status}).`)
  if (datos.status === 'sin_cobertura' && Number.isFinite(datos.max_dist_m)) return datos
  if (datos.status === 'ok' &&
      ['OXXO', 'Abarrotes'].includes(datos.prediction) &&
      Number.isFinite(datos.confidence) && Number.isFinite(datos.distance_m) &&
      Number.isFinite(datos.max_dist_m) && datos.max_dist_m > 0 &&
      Number.isFinite(datos.location?.lat) && Number.isFinite(datos.location?.lon)) return datos
  throw new Error('La API devolvió una respuesta inválida.')
}
