export async function buscarDirecciones(direccion, signal) {
  let respuesta
  try {
    respuesta = await fetch('/geocode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ direccion }),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('No fue posible conectar con la API. Comprueba que esté en ejecución.')
  }

  if (respuesta.status === 404) {
    throw new Error('La búsqueda de direcciones no está disponible. Reinicia la API y Vite.')
  }

  let datos
  try {
    datos = await respuesta.json()
  } catch {
    if (!respuesta.ok) throw new Error(`La API respondió con error (${respuesta.status}).`)
    throw new Error('La API devolvió una respuesta inválida.')
  }
  if (!respuesta.ok) throw new Error(datos.error || `La API respondió con error (${respuesta.status}).`)
  if (!Array.isArray(datos.resultados) || datos.resultados.length > 5 ||
      !datos.resultados.every((punto) =>
        punto && typeof punto.direccion === 'string' && punto.direccion.trim() &&
        typeof punto.municipio === 'string' && typeof punto.estado === 'string' &&
        Number.isFinite(punto.latitude) && punto.latitude >= -90 && punto.latitude <= 90 &&
        Number.isFinite(punto.longitude) && punto.longitude >= -180 && punto.longitude <= 180)) {
    throw new Error('La API devolvió una respuesta inválida.')
  }
  return datos.resultados
}
