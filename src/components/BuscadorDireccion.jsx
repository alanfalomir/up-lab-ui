import { useEffect, useRef, useState } from 'react'
import { buscarDirecciones } from '../services/direcciones'

export default function BuscadorDireccion({ onSeleccion }) {
  const [direccion, setDireccion] = useState('')
  const [resultados, setResultados] = useState([])
  const [mensaje, setMensaje] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [expandido, setExpandido] = useState(false)
  const solicitud = useRef(null)
  const entrada = useRef(null)
  const boton = useRef(null)
  const buscador = useRef(null)

  useEffect(() => () => solicitud.current?.abort(), [])

  useEffect(() => {
    function contraerFuera(evento) {
      if (!buscador.current?.contains(evento.target)) setExpandido(false)
    }
    document.addEventListener('pointerdown', contraerFuera)
    return () => document.removeEventListener('pointerdown', contraerFuera)
  }, [])

  function cerrar() {
    solicitud.current?.abort()
    solicitud.current = null
    setBuscando(false)
    setResultados([])
    setMensaje('')
  }

  async function buscar(evento) {
    evento.preventDefault()
    entrada.current?.blur()
    setExpandido(false)
    cerrar()
    const texto = direccion.trim()
    if (!texto) {
      setMensaje('Escribe una dirección para buscar.')
      return
    }

    const controlador = new AbortController()
    solicitud.current = controlador
    setBuscando(true)
    try {
      const encontrados = await buscarDirecciones(texto, controlador.signal)
      if (solicitud.current === controlador) {
        setResultados(encontrados)
        if (!encontrados.length) setMensaje('No se encontraron direcciones.')
      }
    } catch (error) {
      if (solicitud.current === controlador && error.name !== 'AbortError') setMensaje(error.message)
    } finally {
      if (solicitud.current === controlador) {
        solicitud.current = null
        setBuscando(false)
      }
    }
  }

  return (
    <div ref={buscador} className={`pointer-events-auto absolute top-[85px] left-[10px] z-[1100] motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-in-out [@container(max-width:700px)]:relative [@container(max-width:700px)]:top-auto [@container(max-width:700px)]:left-0 [@container(max-width:700px)]:mb-[10px] ${expandido ? 'w-[416px] [@container(max-width:700px)]:w-[min(340px,100%)]' : 'w-[208px] [@container(max-width:700px)]:w-[calc(40%_-_12px)]'}`}
      onKeyDown={(evento) => {
        if (evento.key === 'Escape') {
          cerrar()
          entrada.current?.blur()
          setExpandido(false)
        }
      }}>
      <form onSubmit={buscar} className="flex overflow-hidden rounded-[8px] border border-solid border-[#cdd7e4] bg-white shadow-[0_1px_5px_#0004]">
        <label htmlFor="direccion" className="sr-only">Buscar dirección</label>
        <input ref={entrada} id="direccion" type="search" maxLength={200} value={direccion}
          placeholder="Buscar una dirección"
          className="min-w-0 flex-1 border-0 bg-transparent px-[12px] py-[10px] [font-family:inherit] text-[.85rem] text-[#17243b] focus-visible:[outline:3px_solid_#9bc2ff] focus-visible:outline-offset-[-3px] [&::-webkit-search-cancel-button]:ml-[8px] [&::-webkit-search-cancel-button]:cursor-pointer"
          onFocus={() => setExpandido(true)}
          onClick={() => setExpandido(true)}
          onBlur={() => setExpandido(false)}
          onChange={(evento) => { cerrar(); setDireccion(evento.target.value); setExpandido(true) }} />
        <button ref={boton} type="submit" disabled={buscando} aria-label="Buscar dirección" onPointerDown={(evento) => evento.preventDefault()}
          className="cursor-pointer border-0 bg-[#1463d9] px-[12px] text-white hover:bg-[#1053b5] focus-visible:[outline:3px_solid_#9bc2ff] focus-visible:outline-offset-[-3px] disabled:cursor-wait disabled:opacity-65">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" />
          </svg>
        </button>
      </form>
      <div aria-live="polite">
        {buscando && <p className="rounded-[8px] bg-white p-[10px] text-[.85rem] text-[#58667c]">Buscando direcciones…</p>}
        {mensaje && <p className="rounded-[8px] bg-white p-[10px] text-[.85rem] text-[#a52e20]">{mensaje}</p>}
        {resultados.length > 0 && (
          <ul className="absolute top-full left-0 m-0 mt-[4px] box-border max-h-[240px] w-[416px] list-none overflow-auto rounded-[8px] bg-white p-0 shadow-[0_1px_8px_#0004] [@container(max-width:700px)]:w-[min(340px,100cqw)]" aria-label="Direcciones encontradas">
            {resultados.map((punto, indice) => (
              <li key={`${punto.latitude}-${punto.longitude}-${indice}`}>
                <button type="button" className="block w-full cursor-pointer border-0 border-b border-solid border-[#e4e9f1] bg-white p-[10px] text-left [font-family:inherit] text-[.85rem] text-[#17243b] hover:bg-[#edf2f8] focus-visible:[outline:3px_solid_#9bc2ff] focus-visible:outline-offset-[-3px]"
                  onClick={() => {
                    setDireccion(punto.direccion)
                    cerrar()
                    onSeleccion(punto)
                    boton.current?.focus()
                    setExpandido(false)
                  }}>
                  <span className="block font-bold">{punto.direccion}</span>
                  <span className="block text-[#58667c]">{[punto.municipio, punto.estado].filter(Boolean).join(', ')}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
