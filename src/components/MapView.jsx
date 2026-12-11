import { useEffect, useRef, useState } from 'react'
import { divIcon } from 'leaflet'
import { Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import Result from './Result'
import { enfocarMapa } from './enfoqueMapa'

const coloresPrediccion = {
  topografico: '#00e640',
  satelite: '#faee88',
  oscuro: '#ff3030',
}

const iconoUbicacion = divIcon({
  className: 'marcador-ubicacion',
  html: '<span class="absolute left-[4px] top-[4px] block h-[24px] w-[24px] rounded-[50%_50%_50%_0] border-2 border-solid border-white bg-(--color-ubicacion) shadow-[0_2px_5px_#17243b66] [transform:rotate(-45deg)]"><span class="absolute top-[6px] left-[6px] h-[8px] w-[8px] rounded-full bg-white"></span></span>',
  iconSize: [32, 36],
  iconAnchor: [16, 33],
  popupAnchor: [0, -33],
})

const clasesEstiloMapa = 'cursor-pointer rounded-[8px] border-0 bg-transparent px-[12px] py-[8px] [font-family:inherit] [line-height:inherit] text-[.8rem] font-bold text-[#38475d] hover:bg-[#edf2f8] focus-visible:[outline:3px_solid_#9bc2ff] focus-visible:outline-offset-[2px] aria-pressed:bg-[#1463d9] aria-pressed:text-white aria-pressed:hover:bg-[#1463d9]'

function ControlesMapa({ enfoque, onSeleccion, creditosRef }) {
  const mapa = useMap()
  useMapEvents({ click: (evento) => onSeleccion(evento.latlng.wrap()) })

  useEffect(() => {
    const control = mapa.attributionControl
    const elemento = control.getContainer()
    const ubicacionOriginal = elemento.parentNode
    const prefijoOriginal = control.options.prefix
    creditosRef.current.appendChild(elemento)
    control.setPrefix(false)

    return () => {
      control.setPrefix(prefijoOriginal)
      ubicacionOriginal.appendChild(elemento)
    }
  }, [mapa, creditosRef])

  useEffect(() => {
    if (enfoque) enfocarMapa(mapa, enfoque)
  }, [enfoque, mapa])

  useEffect(() => {
    const observador = new ResizeObserver(() => mapa.invalidateSize({ pan: false }))
    observador.observe(mapa.getContainer())
    return () => observador.disconnect()
  }, [mapa])

  return null
}

export default function MapView({ posicion, resultado, enfoque, onSeleccion, cobertura, children }) {
  const [estilo, setEstilo] = useState('topografico')
  const creditosRef = useRef(null)
  const colorPrediccion = coloresPrediccion[estilo]

  return (
    <div className="relative flex min-w-0 flex-1 flex-col [container-type:inline-size]">
      <div className="pointer-events-none absolute top-[18px] left-[20%] z-[1000] flex w-max max-w-[calc(100%_-_20px)] -translate-x-1/2 flex-wrap justify-center gap-x-[16px] gap-y-[8px] rounded-[8px] bg-white px-[12px] py-[9px] text-[.8rem] text-[#58667c] shadow-[0_1px_5px_#0004] [@container(max-width:700px)]:static [@container(max-width:700px)]:w-auto [@container(max-width:700px)]:max-w-none [@container(max-width:700px)]:translate-x-0 [@container(max-width:700px)]:rounded-none [@container(max-width:700px)]:shadow-none [@container(min-width:950px)]:top-[10px]">
        <span className="flex items-center gap-[7px]"><i className="inline-block size-[11px] rounded-full bg-(--color-ubicacion)" /> Ubicación elegida</span>
        <span className="flex items-center gap-[7px]"><i className="inline-block size-[11px] rounded-full" style={{ backgroundColor: colorPrediccion }} /> Punto de predicción</span>
        {resultado?.status === 'ok' && <span className="flex items-center gap-[7px]">Radio: {resultado.max_dist_m}m</span>}
      </div>
      <div className="relative grid min-w-0 flex-1">
      <div className="pointer-events-none absolute inset-0 z-[1000] [@container(max-width:700px)]:relative [@container(max-width:700px)]:col-start-1 [@container(max-width:700px)]:row-start-1 [@container(max-width:700px)]:flex [@container(max-width:700px)]:flex-col [@container(max-width:700px)]:pt-[85px]">
      {children}
      <div className="pointer-events-auto absolute top-[10px] right-[10px] z-[1000] flex rounded-[8px] bg-white p-[3px] shadow-[0_1px_5px_#0004]" role="group" aria-label="Estilo del mapa">
        <button className={clasesEstiloMapa} type="button" aria-pressed={estilo === 'topografico'}
          onClick={() => setEstilo('topografico')}>Mapa</button>
        <button className={clasesEstiloMapa} type="button" aria-pressed={estilo === 'satelite'}
          onClick={() => setEstilo('satelite')}>Satélite</button>
        <button className={clasesEstiloMapa} type="button" aria-pressed={estilo === 'oscuro'}
          onClick={() => setEstilo('oscuro')}>Oscuro</button>
      </div>
      <div className="hidden [@container(max-width:700px)]:block [@container(max-width:700px)]:flex-1" />
      <div className="pointer-events-auto absolute top-[58px] right-[10px] z-[1000] w-[min(260px,calc(100%_-_20px))] rounded-[10px] shadow-[0_1px_5px_#0004] empty:hidden [@container(max-width:700px)]:static [@container(max-width:700px)]:w-full" aria-live="polite">
        {resultado && <Result resultado={resultado} />}
      </div>
      {cobertura}
      </div>
      <MapContainer center={[19.6, -99.1]} zoom={8} scrollWheelZoom className="col-start-1 row-start-1 min-h-[520px] w-full bg-[#e9eef2] [@media(max-width:800px)]:min-h-[600px]">
        {estilo === 'topografico' && (
          <TileLayer
            key="topografico"
            attribution='Sources: Esri, HERE, Garmin, Intermap, increment P Corp., GEBCO, USGS, FAO, NPS, NRCAN, GeoBase, IGN, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, and the GIS User Community'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
            maxZoom={19}
          />
        )}
        {estilo === 'satelite' && (
          <TileLayer
            key="satelite"
            attribution="Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            maxZoom={19}
          />
        )}
        {estilo === 'oscuro' && (
          <TileLayer
            key="oscuro"
            attribution='Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, and the GIS user community'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            maxNativeZoom={16}
            maxZoom={19}
          />
        )}
        <ControlesMapa enfoque={enfoque} onSeleccion={onSeleccion} creditosRef={creditosRef} />
        {posicion && (
          <Marker position={[posicion.latitude, posicion.longitude]} icon={iconoUbicacion} title="Ubicación elegida">
            <Popup>Ubicación elegida</Popup>
          </Marker>
        )}
        {resultado?.status === 'ok' && (
          <>
            <Circle center={[resultado.location.lat, resultado.location.lon]} radius={resultado.max_dist_m}
              interactive={false}
              pathOptions={{ color: colorPrediccion, weight: 1.5, opacity: 0.7, fillOpacity: 0.06 }} />
            <Circle center={[resultado.location.lat, resultado.location.lon]} radius={resultado.max_dist_m}
              interactive={false}
              pathOptions={{ className: '[transform-box:fill-box] origin-center animate-pulso-prediccion [vector-effect:non-scaling-stroke] motion-reduce:hidden', color: colorPrediccion, weight: 2, fillOpacity: 0 }} />
            <CircleMarker center={[resultado.location.lat, resultado.location.lon]} radius={6}
              pathOptions={{ color: '#ffffff', weight: 2, fillColor: colorPrediccion, fillOpacity: 1 }}>
              <Popup>Punto de predicción</Popup>
            </CircleMarker>
          </>
        )}
      </MapContainer>
      </div>
      <div className="px-[18px] pt-[8px] text-[.75rem] leading-[1.4] text-[#58667c] [&_a]:text-inherit" ref={creditosRef} />
    </div>
  )
}
