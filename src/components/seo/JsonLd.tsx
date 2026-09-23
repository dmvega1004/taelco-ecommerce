type JsonLdProps = {
  data: Record<string, unknown>
}

// Datos estructurados Schema.org. "<" se escapa como < para que un texto
// con "</script>" (p. ej. una descripción de producto) no pueda cerrar la etiqueta.
export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
