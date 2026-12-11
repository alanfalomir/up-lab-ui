export default function Result({ resultado }) {
  if (resultado.status === 'sin_cobertura') {
    return (
      <div className="rounded-[10px] bg-white p-[18px]">
        <p className="m-0 text-[.73rem] font-extrabold tracking-[.12em] text-[#1463d9] uppercase">Resultado</p>
        <h2 className="mt-[8px] mb-[16px] text-[1.6rem]">Sin cobertura</h2>
        <p className="text-[.82rem] leading-[1.5] text-[#65738a]">No se encontró una predicción a {resultado.max_dist_m} metros o menos de este punto.</p>
      </div>
    )
  }

  return (
    <div className="rounded-[10px] bg-white p-[18px]">
      <p className="m-0 text-[.73rem] font-extrabold tracking-[.12em] text-[#1463d9] uppercase">Predicción comercial</p>
      <h2 className="mt-[8px] mb-[16px] text-[1.6rem]">{resultado.prediction}</h2>
      <dl className="mt-0 mb-[14px]">
        <div className="flex justify-between gap-[8px] border-0 border-b border-solid border-[#dfe7f1] py-[8px] text-[.88rem]"><dt>Confianza del modelo</dt><dd className="m-0 font-bold">{resultado.confidence} %</dd></div>
        <div className="flex justify-between gap-[8px] border-0 border-b border-solid border-[#dfe7f1] py-[8px] text-[.88rem]"><dt>Distancia al punto</dt><dd className="m-0 font-bold">{resultado.distance_m} m</dd></div>
      </dl>
      <p className="text-[.82rem] leading-[1.5] text-[#65738a]">Es una estimación aproximada, no una garantía de rentabilidad.</p>
    </div>
  )
}
