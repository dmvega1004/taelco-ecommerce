'use client'

import { Plus, Trash2, X } from 'lucide-react'
import ImageUploader from '@/components/admin/ImageUploader'
import type { EspecificacionPar } from '@/lib/producto-form'

export type VarianteForm = {
  key: string
  id?: string // solo modelos ya guardados
  name: string
  sku: string
  price: string
  stock: string
  image_url: string | null
  sort_order: string
  active: boolean
  specifications: EspecificacionPar[]
}

export function varianteVacia(orden: number): VarianteForm {
  return {
    key: crypto.randomUUID(),
    name: '',
    sku: '',
    price: '',
    stock: '0',
    image_url: null,
    sort_order: String(orden),
    active: true,
    specifications: [],
  }
}

const INPUT_CLASSES =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20 aria-[invalid=true]:border-red-400'
const LABEL_CLASSES = 'mb-1 block text-xs font-semibold text-slate-600'

function Campo({
  id,
  label,
  error,
  required,
  children,
}: {
  id: string
  label: string
  error?: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASSES}>
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default function VariantsEditor({
  value,
  onChange,
  errores,
  carpeta,
  precioOpcional,
}: {
  value: VarianteForm[]
  onChange: (value: VarianteForm[]) => void
  errores: Record<string, string>
  carpeta: string
  precioOpcional: boolean
}) {
  function actualizar(indice: number, cambios: Partial<VarianteForm>) {
    onChange(value.map((variante, i) => (i === indice ? { ...variante, ...cambios } : variante)))
  }

  function actualizarEspecificacion(indice: number, parIndice: number, cambios: Partial<EspecificacionPar>) {
    const pares = value[indice].specifications.map((par, i) => (i === parIndice ? { ...par, ...cambios } : par))
    actualizar(indice, { specifications: pares })
  }

  return (
    <div className="flex flex-col gap-4">
      {value.map((variante, indice) => {
        const id = (campo: string) => `pf-variants-${indice}-${campo}`
        const err = (campo: string) => errores[`variants.${indice}.${campo}`]
        const props = (campo: string) => ({
          id: id(campo),
          'aria-invalid': Boolean(err(campo)),
          'aria-describedby': err(campo) ? `${id(campo)}-error` : undefined,
        })
        return (
          <fieldset
            key={variante.key}
            className={`rounded-lg border p-4 ${variante.active ? 'border-slate-200' : 'border-dashed border-slate-300 bg-slate-50'}`}
          >
            <legend className="px-1 text-sm font-bold text-taelco-carbon">
              Modelo {indice + 1}
              {variante.name.trim() && <span className="font-normal text-slate-500"> · {variante.name}</span>}
              {!variante.active && <span className="ml-1 font-normal text-slate-400">(inactivo)</span>}
            </legend>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1.2fr_1.2fr_0.8fr_0.7fr]">
              <Campo id={id('name')} label="Nombre del modelo" error={err('name')} required>
                <input {...props('name')} value={variante.name} onChange={(e) => actualizar(indice, { name: e.target.value })} className={INPUT_CLASSES} />
              </Campo>
              <Campo id={id('sku')} label="SKU" error={err('sku')}>
                <input
                  {...props('sku')}
                  value={variante.sku}
                  onChange={(e) => actualizar(indice, { sku: e.target.value })}
                  className={`${INPUT_CLASSES} font-mono`}
                />
              </Campo>
              <Campo id={id('price')} label="Precio (COP)" error={err('price')} required={!precioOpcional}>
                <input
                  {...props('price')}
                  inputMode="numeric"
                  value={variante.price}
                  onChange={(e) => actualizar(indice, { price: e.target.value })}
                  placeholder={precioOpcional ? 'Opcional' : '1250000'}
                  className={INPUT_CLASSES}
                />
              </Campo>
              <Campo id={id('stock')} label="Stock" error={err('stock')} required>
                <input
                  {...props('stock')}
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={variante.stock}
                  onChange={(e) => actualizar(indice, { stock: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </Campo>
              <Campo id={id('sort_order')} label="Orden" error={err('sort_order')}>
                <input
                  {...props('sort_order')}
                  type="number"
                  step={1}
                  value={variante.sort_order}
                  onChange={(e) => actualizar(indice, { sort_order: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </Campo>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[auto_1fr]">
              <ImageUploader
                label="Foto del modelo (opcional)"
                bucket="productos"
                carpeta={carpeta}
                value={variante.image_url}
                onChange={(url) => actualizar(indice, { image_url: url })}
                error={err('image_url')}
              />

              <div>
                <p id={id('specs-label')} className={LABEL_CLASSES}>
                  Especificaciones propias del modelo
                </p>
                <p className="mb-2 text-xs text-slate-500">Solo las que cambian entre modelos; las comunes van en Contenido técnico.</p>
                <div className="flex flex-col gap-2" role="group" aria-labelledby={id('specs-label')}>
                  {variante.specifications.map((par, parIndice) => (
                    <div key={parIndice} className="flex items-center gap-2">
                      <label htmlFor={`${id('spec')}-${parIndice}-clave`} className="sr-only">
                        Nombre de la especificación {parIndice + 1}
                      </label>
                      <input
                        id={`${id('spec')}-${parIndice}-clave`}
                        value={par.clave}
                        onChange={(e) => actualizarEspecificacion(indice, parIndice, { clave: e.target.value })}
                        placeholder="Puertas"
                        className={INPUT_CLASSES}
                      />
                      <label htmlFor={`${id('spec')}-${parIndice}-valor`} className="sr-only">
                        Valor de la especificación {parIndice + 1}
                      </label>
                      <input
                        id={`${id('spec')}-${parIndice}-valor`}
                        value={par.valor}
                        onChange={(e) => actualizarEspecificacion(indice, parIndice, { valor: e.target.value })}
                        placeholder="4"
                        className={INPUT_CLASSES}
                      />
                      <button
                        type="button"
                        onClick={() => actualizar(indice, { specifications: variante.specifications.filter((_, i) => i !== parIndice) })}
                        aria-label={`Quitar especificación ${parIndice + 1}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    id={id('specifications')}
                    onClick={() => actualizar(indice, { specifications: [...variante.specifications, { clave: '', valor: '' }] })}
                    data-invalido={Boolean(err('specifications'))}
                    aria-describedby={err('specifications') ? `${id('specifications')}-error` : undefined}
                    className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-taelco-azul hover:text-taelco-azul-hover"
                  >
                    <Plus size={14} />
                    Agregar especificación
                  </button>
                  {err('specifications') && (
                    <p id={`${id('specifications')}-error`} className="text-xs text-red-600">
                      {err('specifications')}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={variante.active}
                  onChange={(e) => actualizar(indice, { active: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-taelco-azul focus:ring-taelco-azul/30"
                />
                Activo
              </label>
              {variante.id ? (
                <p className="text-xs text-slate-500">Un modelo guardado no se elimina (puede tener pedidos): desmárcalo como activo para ocultarlo.</p>
              ) : (
                <button
                  type="button"
                  onClick={() => onChange(value.filter((_, i) => i !== indice))}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                >
                  <Trash2 size={14} />
                  Quitar modelo sin guardar
                </button>
              )}
            </div>
          </fieldset>
        )
      })}

      <button
        type="button"
        onClick={() => onChange([...value, varianteVacia(value.length)])}
        className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-taelco-cian hover:text-taelco-cian-dark"
      >
        <Plus size={16} />
        Agregar modelo
      </button>
    </div>
  )
}
