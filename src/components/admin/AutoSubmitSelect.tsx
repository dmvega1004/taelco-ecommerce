'use client'

import type { ChangeEvent, SelectHTMLAttributes } from 'react'

// <select> que envía su <form> (method="get") apenas cambia la opción, para que un
// filtro de estado se aplique de inmediato y no dependa de que el usuario note el
// botón "Filtrar" aparte. El botón se conserva como respaldo (funciona sin JS).
export default function AutoSubmitSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  function handleChange(evento: ChangeEvent<HTMLSelectElement>) {
    props.onChange?.(evento)
    evento.currentTarget.form?.requestSubmit()
  }

  return <select {...props} onChange={handleChange} />
}
