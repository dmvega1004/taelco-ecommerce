import { CONTACTO } from '@/lib/contacto'

// Mapa ilustrado y esquemático del área metropolitana: no es geográficamente exacto
// ni marca ninguna dirección, solo la ubicación relativa de cada municipio.
const ZONAS: Record<string, { forma: string; etiqueta: { x: number; y: number } }> = {
  Bucaramanga: {
    forma: 'M170 40 L255 30 L300 70 L295 135 L240 160 L180 150 L150 105 Z',
    etiqueta: { x: 225, y: 98 },
  },
  Girón: {
    forma: 'M40 110 L140 95 L175 155 L150 215 L80 230 L30 180 Z',
    etiqueta: { x: 100, y: 165 },
  },
  Floridablanca: {
    forma: 'M245 168 L300 142 L365 170 L370 230 L310 250 L250 225 Z',
    etiqueta: { x: 308, y: 200 },
  },
  Piedecuesta: {
    forma: 'M255 240 L315 258 L372 245 L385 305 L320 335 L260 310 Z',
    etiqueta: { x: 318, y: 292 },
  },
}

export default function MapaCobertura() {
  const municipios = CONTACTO.areaServida.filter((municipio) => municipio in ZONAS)

  return (
    <figure className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
      <svg
        viewBox="0 0 410 360"
        role="img"
        aria-labelledby="mapa-cobertura-titulo"
        className="h-auto w-full"
      >
        <title id="mapa-cobertura-titulo">
          {`Mapa esquemático del área metropolitana de ${CONTACTO.municipio}: ${municipios.join(', ')}`}
        </title>

        {/* Fondo: silueta suave del valle, puramente decorativa */}
        <path
          d="M20 60 Q120 10 250 15 Q380 25 395 140 Q405 260 395 330 Q300 355 200 345 Q60 330 20 240 Q5 150 20 60 Z"
          className="fill-white stroke-slate-200"
          strokeWidth={2}
        />
        {/* Vías esquemáticas entre municipios */}
        <g className="stroke-slate-300" strokeWidth={3} strokeDasharray="6 6" fill="none" strokeLinecap="round">
          <path d="M225 98 Q170 130 100 165" />
          <path d="M225 98 Q280 150 308 200" />
          <path d="M308 200 Q320 250 318 292" />
        </g>

        {municipios.map((municipio) => {
          const { forma, etiqueta } = ZONAS[municipio]
          return (
            <g key={municipio}>
              <path d={forma} className="fill-taelco-azul/20 stroke-taelco-azul" strokeWidth={2.5} strokeLinejoin="round" />
              <text
                x={etiqueta.x}
                y={etiqueta.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-taelco-carbon text-[15px] font-bold"
              >
                {municipio}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption className="mt-3 text-center text-xs text-slate-400">Mapa ilustrativo, no a escala.</figcaption>
    </figure>
  )
}
