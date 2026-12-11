import { useEffect, useRef, useState } from 'react'
import MapView from './components/MapView'
import BuscadorDireccion from './components/BuscadorDireccion'
import { consultarPrediccion, validarCoordenadas } from './services/predicciones'

// Color anterior: #d94343
const colorUbicacion = '#201ddb'
const clasesCampo = "mb-[2px] w-full rounded-[8px] border border-solid border-[#cdd7e4] p-[4px] [font-family:inherit] [font-size:inherit] [line-height:inherit] text-[#17243b] focus-visible:[outline:3px_solid_#9bc2ff] focus-visible:outline-offset-[2px] [@container(max-width:700px)]:mb-0 [@container(max-width:700px)]:p-[6px]"

export default function App() {
  const [coordenadas, setCoordenadas] = useState({ latitude: '', longitude: '' })
  const [resultado, setResultado] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [enfoque, setEnfoque] = useState(null)
  const solicitud = useRef(null)

  useEffect(() => () => solicitud.current?.abort(), [])

  function actualizarCoordenadas(nuevas) {
    solicitud.current?.abort()
    solicitud.current = null
    setCargando(false)
    setCoordenadas(nuevas)
    setResultado(null)
    setError('')
  }

  async function consultar(evento) {
    evento.preventDefault()
    const validacion = validarCoordenadas(coordenadas)
    if (validacion.error) {
      setError(validacion.error)
      return
    }

    solicitud.current?.abort()
    const controlador = new AbortController()
    solicitud.current = controlador
    setResultado(null)
    setError('')
    setCargando(true)
    setEnfoque({ ...validacion.coordenadas, alejarEnMovil: true })

    try {
      const datos = await consultarPrediccion(validacion.coordenadas, controlador.signal)
      if (solicitud.current === controlador) setResultado(datos)
    } catch (fallo) {
      if (solicitud.current === controlador && fallo.name !== 'AbortError') {
        setError(fallo.message)
      }
    } finally {
      if (solicitud.current === controlador) {
        solicitud.current = null
        setCargando(false)
      }
    }
  }

  const posicion = validarCoordenadas(coordenadas).coordenadas

  return (
    <main style={{ '--color-ubicacion': colorUbicacion }} className="mx-auto max-w-[1440px] px-[5%] py-[38px] [@media(max-width:800px)]:px-[4%] [@media(max-width:800px)]:py-[24px]">
      <header className="mb-[28px] flex justify-between [@media(max-width:800px)]:flex-col">
        {/* <p className="etiqueta">Laboratorio BDP</p> */}
        <span className='text-2xl text-blue-800'>Explora una ubicación</span>
        <span className='pt-3 text-gray-500'>Consulta la predicción comercial para un punto en el mapa.</span>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)]">
        <section className="flex min-w-0 flex-col overflow-hidden rounded-[16px] border border-solid border-[#e4e9f1] bg-white shadow-[0_8px_30px_#17243b0a]" aria-label="Mapa para seleccionar una ubicación">
          <MapView posicion={posicion} resultado={resultado} enfoque={enfoque}
            onSeleccion={(punto) => actualizarCoordenadas({
              latitude: String(Number(punto.lat.toFixed(6))),
              longitude: String(Number(punto.lng.toFixed(6))),
            })}
            cobertura={
              <section className="absolute bottom-[-8%] z-[1000] w-full rounded-b-[16px] border border-solid border-[#e4e9f1] bg-white shadow-[0_8px_30px_#17243b0a] [@container(max-width:700px)]:static [@container(max-width:700px)]:box-border">
                <p className="ml-4 text-[.82rem] leading-[1.5] text-[#65738a]">Cobertura prevista: CDMX, Hidalgo, Estado de México y Morelos. La disponibilidad depende de los datos publicados.</p>
              </section>
            }>
            <BuscadorDireccion onSeleccion={(punto) => {
              actualizarCoordenadas({
                latitude: String(Number(punto.latitude.toFixed(6))),
                longitude: String(Number(punto.longitude.toFixed(6))),
              })
              setEnfoque({ latitude: punto.latitude, longitude: punto.longitude })
            }} />
            <section className="pointer-events-auto absolute top-[145px] left-[10px] z-[1000] max-h-[calc(100%_-_165px)] w-[min(208px,calc(80%_-_16px))] overflow-auto overscroll-contain rounded-[16px] border border-solid border-[#e4e9f1] bg-white p-[24px] shadow-[0_8px_30px_#17243b0a] [@container(max-width:700px)]:static [@container(max-width:700px)]:mb-[12px] [@container(max-width:700px)]:max-h-[220px] [@container(max-width:700px)]:w-[calc(40%_-_12px)] [@container(max-width:700px)]:p-[12px]" aria-labelledby="consulta-titulo">
              {/* <div className="panel-intro">
                <span className="numero">01</span>
                <div>
                  <h2 id="consulta-titulo">Elige un punto</h2>
                  <p>Haz clic en el mapa o escribe sus coordenadas.</p>
                </div>
              </div> */}
              <form onSubmit={consultar} noValidate className="grid gap-[8px] [@container(max-width:700px)]:gap-[4px]">
                <label htmlFor="latitude" className="text-[.85rem] font-bold">Latitud</label>
                <input id="latitude" type="number" step="any" min="-90" max="90" className={clasesCampo}
                  placeholder="Ej. 19.4326" value={coordenadas.latitude}
                  onChange={(e) => actualizarCoordenadas({ ...coordenadas, latitude: e.target.value })} />
                <label htmlFor="longitude" className="text-[.85rem] font-bold">Longitud</label>
                <input id="longitude" type="number" step="any" min="-180" max="180" className={clasesCampo}
                  placeholder="Ej. -99.1332" value={coordenadas.longitude}
                  onChange={(e) => actualizarCoordenadas({ ...coordenadas, longitude: e.target.value })} />
                <button type="submit" disabled={cargando} className="relative cursor-pointer mt-6 rounded-[8px] border-0 bg-linear-to-r from-[#2563eb] to-[#7c3aed] p-[13px] [font-family:inherit] [font-size:inherit] [line-height:inherit] font-bold text-white hover:from-[#1d4ed8] hover:to-[#6d28d9] focus-visible:[outline:3px_solid_#9bc2ff] focus-visible:outline-offset-[2px] disabled:cursor-wait disabled:opacity-65 [@container(max-width:700px)]:px-[6px] [@container(max-width:700px)]:py-[8px]">
                  <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible motion-reduce:hidden">
                    <defs>
                      <linearGradient id="gradiente-brillo-prediccion" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#93c5fd" />
                        <stop offset="100%" stopColor="#e0b0ff" />
                      </linearGradient>
                    </defs>
                    <rect x="0.6" y="0.6" width="calc(100% - 1.2px)" height="calc(100% - 1.2px)" rx="7.4" fill="none"
                      stroke="#fff6c4" strokeWidth="3.6" strokeOpacity="0.3" strokeLinecap="round" pathLength="100" strokeDasharray="0 96.976 3.024 0"
                      className="animate-brillo-boton [filter:blur(1px)]" style={{ animationDelay: '-8.145s' }} />
                    <rect x="0.6" y="0.6" width="calc(100% - 1.2px)" height="calc(100% - 1.2px)" rx="7.4" fill="none"
                      stroke="url(#gradiente-brillo-prediccion)" strokeWidth="3.6" strokeOpacity="0.8" strokeLinecap="round" pathLength="100" strokeDasharray="0 96.976 3.024 0"
                      className="animate-brillo-boton [filter:blur(1px)]" />
                    <circle cx="5%" cy="12%" r="1" fill="#ffffff" className="animate-destello-estrella" style={{ animationDelay: '-1.8s' }} />
                    <circle cx="16%" cy="25%" r="1" fill="#ffffff" className="animate-destello-estrella" />
                    <circle cx="30%" cy="16%" r="0.9" fill="#fff6c4" className="animate-destello-estrella" style={{ animationDelay: '-0.6s' }} />
                    <circle cx="65%" cy="12%" r="0.9" fill="#fff6c4" className="animate-destello-estrella" style={{ animationDelay: '-3s' }} />
                    <circle cx="78%" cy="16%" r="0.9" fill="#ffffff" className="animate-destello-estrella" style={{ animationDelay: '-2.4s' }} />
                    <circle cx="84%" cy="35%" r="1.1" fill="#fff6c4" className="animate-destello-estrella" style={{ animationDelay: '-1.2s' }} />
                    <circle cx="94%" cy="15%" r="1.1" fill="#fff6c4" className="animate-destello-estrella" style={{ animationDelay: '-1.2s' }} />
                  </svg>
                  {/* {cargando ? 'Consultando…' : 'Consultar predicción'} */}
                  <span className="relative">{cargando ? 'Consultando…' : 'Predicción'}</span>
                </button>
              </form>

              {(error || cargando) && (
                <div className="mt-[24px]" aria-live="polite">
                  {error && <p className="rounded-[8px] bg-[#fff1ef] p-[15px] text-[.9rem] leading-[1.5] text-[#a52e20]" role="alert">{error}</p>}
                  {cargando && <p className="rounded-[8px] bg-[#f5f8fc] p-[15px] text-[.9rem] leading-[1.5] text-[#65738a]">Buscando la predicción más cercana…</p>}
                </div>
              )}
            </section>

          </MapView>
        </section>
      </div>
    </main>
  )
}
