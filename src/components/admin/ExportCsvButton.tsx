'use client'

import { Download } from 'lucide-react'

type Fila = Record<string, string | number | boolean | null>

function celdaCsv(valor: string | number | boolean | null): string {
  const texto = valor == null ? '' : String(valor)
  return /[",\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto
}

export default function ExportCsvButton({
  filas,
  encabezados,
  nombreArchivo,
}: {
  filas: Fila[]
  encabezados: { clave: string; titulo: string }[]
  nombreArchivo: string
}) {
  function exportar() {
    const lineas = [
      encabezados.map((columna) => celdaCsv(columna.titulo)).join(','),
      ...filas.map((fila) => encabezados.map((columna) => celdaCsv(fila[columna.clave])).join(',')),
    ]

    // BOM al inicio para que Excel reconozca los acentos en UTF-8
    const blob = new Blob(['﻿' + lineas.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = nombreArchivo
    enlace.click()

    URL.revokeObjectURL(url)
  }

  return (
    <button
      onClick={exportar}
      disabled={filas.length === 0}
      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition-colors hover:border-taelco-azul hover:text-taelco-azul disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Download size={16} />
      Exportar CSV
    </button>
  )
}
