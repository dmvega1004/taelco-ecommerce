'use client'

import { useState, useTransition } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { ExternalLink, Loader2, Save, TriangleAlert } from 'lucide-react'
import { CATEGORIAS, getSubcategoriaPorDbValue } from '@/lib/categorias'
import { MARCAS } from '@/lib/marcas'
import { marcaReconocida } from '@/lib/inventario'
import {
  MAX_DESCRIPCION_CORTA,
  objetoAPares,
  validarProducto,
  type ErroresProducto,
  type ProductoInput,
} from '@/lib/producto-form'
import { guardarProducto } from '@/app/(admin)/admin/productos/actions'
import type { Product, ProductVariant } from '@/types/product'
import ImageUploader from '@/components/admin/ImageUploader'
import VariantsEditor, { varianteVacia, type VarianteForm } from '@/components/admin/VariantsEditor'
import DocumentsEditor, { type DocumentoForm } from '@/components/admin/DocumentsEditor'

const INPUT_CLASSES =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20 aria-[invalid=true]:border-red-400'
const LABEL_CLASSES = 'mb-1 block text-sm font-semibold text-slate-700'
const HELP_CLASSES = 'mt-1 text-xs text-slate-500'
const CHECKBOX_CLASSES = 'h-4 w-4 rounded border-slate-300 text-taelco-azul focus:ring-taelco-azul/30'
const AYUDA_LINEAS = 'Una línea por ítem. Especificaciones en formato Clave: valor'

function SectionCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-4 border-b border-slate-100 pb-3 font-bold text-taelco-carbon">{title}</h2>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}

// Id del control de cada campo: "variants.0.price" → "pf-variants-0-price"
const idCampo = (clave: string) => `pf-${clave.replace(/\./g, '-')}`

function Campo({
  campo,
  label,
  error,
  required,
  help,
  children,
}: {
  campo: string
  label: string
  error?: string
  required?: boolean
  help?: ReactNode
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={idCampo(campo)} className={LABEL_CLASSES}>
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {children}
      {help && <p className={HELP_CLASSES}>{help}</p>}
      {error && (
        <p id={`${idCampo(campo)}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

// "1.250.000" o "1250000" → 1250000; vacío → null; texto no numérico → NaN (lo marca la validación)
function aNumero(valor: string): number | null {
  const limpio = valor.replace(/[.\s$]/g, '')
  if (limpio === '') return null
  return Number(limpio)
}

function varianteDesdeDb(variante: ProductVariant): VarianteForm {
  return {
    key: variante.id,
    id: variante.id,
    name: variante.name,
    sku: variante.sku ?? '',
    price: String(variante.price ?? ''),
    stock: String(variante.stock ?? 0),
    image_url: variante.image_url ?? null,
    sort_order: String(variante.sort_order ?? 0),
    active: variante.active,
    specifications: objetoAPares(variante.specifications),
  }
}

export default function ProductForm({ product, variants = [] }: { product?: Product | null; variants?: ProductVariant[] }) {
  const router = useRouter()
  const esEdicion = Boolean(product)

  const [name, setName] = useState(product?.name ?? '')
  const [shortDescription, setShortDescription] = useState(product?.short_description ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [subcategory, setSubcategory] = useState(product?.subcategory ?? '')
  const [brand, setBrand] = useState(product?.brand ?? '')
  const [isKit, setIsKit] = useState(product?.is_kit ?? false)
  const [quoteOnly, setQuoteOnly] = useState(product?.quote_only ?? false)
  const [hasVariants, setHasVariants] = useState(product?.has_variants ?? false)
  const [price, setPrice] = useState(product && !product.has_variants && product.price ? String(product.price) : '')
  const [stock, setStock] = useState(product && !product.has_variants ? String(product.stock ?? 0) : '0')
  const [sku, setSku] = useState(product?.sku ?? '')
  const [variantes, setVariantes] = useState<VarianteForm[]>(() => variants.map(varianteDesdeDb))
  const [imageUrl, setImageUrl] = useState<string | null>(product?.image_url ?? null)
  const [galleryUrls, setGalleryUrls] = useState<string[]>(product?.gallery_urls ?? [])
  const [specifications, setSpecifications] = useState(product?.specifications ?? '')
  const [features, setFeatures] = useState(product?.features ?? '')
  const [includes, setIncludes] = useState(product?.includes ?? '')
  const [technologies, setTechnologies] = useState(product?.technologies ?? '')
  const [documentos, setDocumentos] = useState<DocumentoForm[]>(() =>
    (product?.documents ?? []).map((documento) => ({
      key: crypto.randomUUID(),
      nombre: documento.nombre,
      tipo: documento.tipo,
      url: documento.url,
      peso: documento.peso,
      paginas: documento.paginas ? String(documento.paginas) : '',
    }))
  )
  const [active, setActive] = useState(product?.active ?? true)

  const [pending, startTransition] = useTransition()
  const [errores, setErrores] = useState<ErroresProducto>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)

  // Valores guardados que ya no existen en las listas del sitio: se muestran para poder corregirlos
  const subcategoriaDesconocida = subcategory && !getSubcategoriaPorDbValue(subcategory) ? subcategory : null
  const marcaDesconocida = brand && !marcaReconocida(brand) ? brand : null
  const carpeta = name.trim() || 'producto'
  const variantesGuardadas = variantes.filter((variante) => variante.id).length

  const err = (clave: string) => errores[clave]
  const propsControl = (clave: string) => ({
    id: idCampo(clave),
    'aria-invalid': Boolean(errores[clave]),
    'aria-describedby': errores[clave] ? `${idCampo(clave)}-error` : undefined,
  })

  function cambiarTieneVariantes(valor: boolean) {
    setHasVariants(valor)
    if (valor && variantes.length === 0) setVariantes([varianteVacia(0)])
  }

  function usarComoPrincipal(url: string) {
    setGalleryUrls((actual) => {
      const sinEsta = actual.filter((otra) => otra !== url)
      return imageUrl ? [imageUrl, ...sinEsta] : sinEsta
    })
    setImageUrl(url)
  }

  function construirInput(): ProductoInput {
    return {
      name: name.trim(),
      short_description: shortDescription.trim(),
      description: description.trim(),
      subcategory,
      brand,
      is_kit: isKit,
      quote_only: quoteOnly,
      has_variants: hasVariants,
      price: aNumero(price),
      stock: aNumero(stock),
      sku: sku.trim(),
      variants: hasVariants
        ? variantes.map((variante) => ({
            id: variante.id,
            name: variante.name.trim(),
            sku: variante.sku.trim(),
            price: aNumero(variante.price),
            stock: aNumero(variante.stock),
            image_url: variante.image_url,
            sort_order: aNumero(variante.sort_order),
            active: variante.active,
            specifications: variante.specifications,
          }))
        : [],
      image_url: imageUrl,
      gallery_urls: galleryUrls,
      specifications: specifications.trim(),
      features: features.trim(),
      includes: includes.trim(),
      technologies: technologies.trim(),
      documents: documentos.map((documento) => ({
        nombre: documento.nombre.trim(),
        tipo: documento.tipo,
        url: documento.url,
        ...(documento.peso ? { peso: documento.peso } : {}),
        ...(documento.paginas.trim() ? { paginas: Number(documento.paginas) } : {}),
      })),
      active,
    }
  }

  // Lleva el foco al primer campo con error (en el orden del formulario)
  function enfocarPrimerError() {
    requestAnimationFrame(() => {
      const campo = document.querySelector<HTMLElement>(
        '#formulario-producto [aria-invalid="true"], #formulario-producto [data-invalido="true"]'
      )
      campo?.focus()
      campo?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErrorGeneral(null)

    const input = construirInput()
    const erroresLocales = validarProducto(input)
    setErrores(erroresLocales)
    if (Object.keys(erroresLocales).length > 0) {
      setErrorGeneral('Revisa los campos marcados.')
      enfocarPrimerError()
      return
    }

    startTransition(async () => {
      try {
        const resultado = await guardarProducto(product?.id ?? null, input)

        if (!resultado.ok) {
          setErrores(resultado.fieldErrors ?? {})
          if (resultado.id) {
            // El producto quedó guardado pero algo posterior falló: se recarga desde la base para
            // que el formulario muestre lo que realmente quedó y un nuevo intento no duplique nada
            router.replace(`/admin/productos/${resultado.id}?aviso=${encodeURIComponent(resultado.error)}`)
            router.refresh()
            return
          }
          setErrorGeneral(resultado.error)
          if (resultado.fieldErrors) enfocarPrimerError()
          return
        }

        router.push('/admin/productos')
        router.refresh()
      } catch (error) {
        console.error('[Productos]', 'guardarProducto falló desde el cliente', error)
        setErrorGeneral('No pudimos guardar el producto. Revisa tu conexión e intenta de nuevo.')
      }
    })
  }

  return (
    <form id="formulario-producto" onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {errorGeneral && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <TriangleAlert size={16} className="mt-0.5 flex-shrink-0" />
          <span>{errorGeneral}</span>
        </div>
      )}

      <SectionCard title="Información básica">
        <Campo campo="name" label="Nombre" error={err('name')} required>
          <input
            {...propsControl('name')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Kit Motor BFT ARES BT A1000 — Corredizo hasta 1000 kg"
            className={INPUT_CLASSES}
          />
        </Campo>

        <Campo
          campo="short_description"
          label="Descripción corta"
          error={err('short_description')}
          help={
            <span className={shortDescription.length > MAX_DESCRIPCION_CORTA ? 'font-semibold text-red-600' : undefined} aria-live="polite">
              {shortDescription.length}/{MAX_DESCRIPCION_CORTA} caracteres. Aparece en las tarjetas y en Google.
            </span>
          }
        >
          <textarea
            {...propsControl('short_description')}
            rows={2}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className={`${INPUT_CLASSES} resize-y`}
          />
        </Campo>

        <Campo campo="description" label="Descripción larga" error={err('description')}>
          <textarea
            {...propsControl('description')}
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${INPUT_CLASSES} resize-y`}
          />
        </Campo>
      </SectionCard>

      <SectionCard title="Clasificación">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Campo
            campo="subcategory"
            label="Subcategoría"
            error={err('subcategory')}
            required
            help="La categoría se deduce de la subcategoría elegida."
          >
            <select {...propsControl('subcategory')} value={subcategory} onChange={(e) => setSubcategory(e.target.value)} className={INPUT_CLASSES}>
              <option value="">Elige una subcategoría</option>
              {subcategoriaDesconocida && <option value={subcategoriaDesconocida}>{subcategoriaDesconocida} (no reconocida)</option>}
              {CATEGORIAS.filter((cat) => cat.subcategorias.length > 0).map((cat) => (
                <optgroup key={cat.slug} label={cat.nombre}>
                  {cat.subcategorias.map((sub) => (
                    <option key={sub.slug} value={sub.dbValue}>
                      {sub.nombre}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            {subcategoriaDesconocida && (
              <p className="mt-1 flex items-start gap-1.5 text-xs font-semibold text-amber-700">
                <TriangleAlert size={14} className="mt-px flex-shrink-0" />
                La subcategoría guardada no existe en el menú: el producto no aparece en ninguna categoría. Elige una de la lista.
              </p>
            )}
          </Campo>

          <Campo campo="brand" label="Marca" error={err('brand')} required>
            <select {...propsControl('brand')} value={brand} onChange={(e) => setBrand(e.target.value)} className={INPUT_CLASSES}>
              <option value="">Elige una marca</option>
              {marcaDesconocida && <option value={marcaDesconocida}>{marcaDesconocida} (no reconocida)</option>}
              {MARCAS.map((marca) => (
                <option key={marca.slug} value={marca.dbValue}>
                  {marca.nombre}
                </option>
              ))}
            </select>
            {marcaDesconocida && (
              <p className="mt-1 flex items-start gap-1.5 text-xs font-semibold text-amber-700">
                <TriangleAlert size={14} className="mt-px flex-shrink-0" />
                La marca guardada no coincide con ninguna del sitio: el producto no aparece en su página de marca. Elige una de la lista.
              </p>
            )}
          </Campo>
        </div>

        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={isKit} onChange={(e) => setIsKit(e.target.checked)} className={CHECKBOX_CLASSES} />
          Es un kit <span className="font-normal text-slate-500">(aparece también en Kits)</span>
        </label>
      </SectionCard>

      <SectionCard title="Modalidad de venta">
        <fieldset>
          <legend className="sr-only">Modalidad de venta</legend>
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input type="radio" name="modalidad" checked={!quoteOnly} onChange={() => setQuoteOnly(false)} className="mt-0.5 h-4 w-4 text-taelco-azul focus:ring-taelco-azul/30" />
              <span>
                <span className="font-semibold">Venta directa</span>
                <span className="block text-xs text-slate-500">Se compra en línea con precio publicado.</span>
              </span>
            </label>
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input type="radio" name="modalidad" checked={quoteOnly} onChange={() => setQuoteOnly(true)} className="mt-0.5 h-4 w-4 text-taelco-azul focus:ring-taelco-azul/30" />
              <span>
                <span className="font-semibold">Solo cotización</span>
                <span className="block text-xs text-slate-500">Sin compra en línea; el precio es opcional y se guarda 0.</span>
              </span>
            </label>
          </div>
        </fieldset>
      </SectionCard>

      <SectionCard title="Precio e inventario">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={hasVariants} onChange={(e) => cambiarTieneVariantes(e.target.checked)} className={CHECKBOX_CLASSES} />
          Tiene varios modelos
        </label>

        {hasVariants ? (
          <>
            <p className="text-xs text-slate-500">
              Al guardar, el precio del producto será el menor de los modelos activos y su stock, la suma de todos ellos.
            </p>
            {err('variants') && (
              <p id={idCampo('variants')} tabIndex={-1} data-invalido="true" className="text-sm font-semibold text-red-600 outline-none" role="alert">
                {err('variants')}
              </p>
            )}
            <VariantsEditor value={variantes} onChange={setVariantes} errores={errores} carpeta={carpeta} precioOpcional={quoteOnly} />
          </>
        ) : (
          <>
            {variantesGuardadas > 0 && (
              <p className="flex items-start gap-1.5 rounded-lg bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                <TriangleAlert size={14} className="mt-px flex-shrink-0" />
                Al guardar, {variantesGuardadas === 1 ? 'el modelo guardado se desactivará' : `los ${variantesGuardadas} modelos guardados se desactivarán`}.
                No se eliminan: puedes volver a marcar &quot;Tiene varios modelos&quot; y activarlos.
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Campo campo="price" label="Precio (COP)" error={err('price')} required={!quoteOnly} help="Pesos enteros, sin decimales.">
                <input
                  {...propsControl('price')}
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder={quoteOnly ? 'Opcional' : '1250000'}
                  className={INPUT_CLASSES}
                />
              </Campo>
              <Campo campo="stock" label="Stock" error={err('stock')} required>
                <input
                  {...propsControl('stock')}
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className={INPUT_CLASSES}
                />
              </Campo>
              <Campo campo="sku" label="SKU" error={err('sku')}>
                <input {...propsControl('sku')} value={sku} onChange={(e) => setSku(e.target.value)} className={`${INPUT_CLASSES} font-mono`} />
              </Campo>
            </div>
          </>
        )}
      </SectionCard>

      <SectionCard title="Imágenes">
        <div id={idCampo('image_url')} tabIndex={-1} data-invalido={Boolean(err('image_url'))} className="outline-none">
          <ImageUploader
            label="Imagen principal"
            required
            bucket="productos"
            carpeta={carpeta}
            value={imageUrl}
            onChange={setImageUrl}
            error={err('image_url')}
          />
        </div>
        <ImageUploader
          label="Galería"
          helpText="Usa las flechas para ordenarlas y la estrella para convertir una en la imagen principal."
          multiple
          reordenable
          bucket="productos"
          carpeta={carpeta}
          value={galleryUrls}
          onChange={setGalleryUrls}
          onUsarComoPrincipal={usarComoPrincipal}
          error={err('gallery_urls')}
        />
      </SectionCard>

      <SectionCard title="Contenido técnico">
        <Campo campo="specifications" label="Especificaciones" help={AYUDA_LINEAS}>
          <textarea
            {...propsControl('specifications')}
            rows={6}
            value={specifications}
            onChange={(e) => setSpecifications(e.target.value)}
            placeholder={'Voltaje: 24 V DC\nPeso máximo del portón: 1000 kg'}
            className={`${INPUT_CLASSES} resize-y font-mono`}
          />
        </Campo>
        <Campo campo="features" label="Características" help={AYUDA_LINEAS}>
          <textarea {...propsControl('features')} rows={5} value={features} onChange={(e) => setFeatures(e.target.value)} className={`${INPUT_CLASSES} resize-y`} />
        </Campo>
        <Campo campo="includes" label="Qué incluye" help={AYUDA_LINEAS}>
          <textarea {...propsControl('includes')} rows={4} value={includes} onChange={(e) => setIncludes(e.target.value)} className={`${INPUT_CLASSES} resize-y`} />
        </Campo>
        <Campo campo="technologies" label="Tecnologías" help={AYUDA_LINEAS}>
          <textarea
            {...propsControl('technologies')}
            rows={3}
            value={technologies}
            onChange={(e) => setTechnologies(e.target.value)}
            className={`${INPUT_CLASSES} resize-y`}
          />
        </Campo>
      </SectionCard>

      <SectionCard title="Documentos">
        <DocumentsEditor carpeta={carpeta} value={documentos} onChange={setDocumentos} errores={errores} />
      </SectionCard>

      <SectionCard title="Publicación">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className={CHECKBOX_CLASSES} />
          Activo
        </label>
        <p className="-mt-2 text-xs text-slate-500">Un producto oculto no aparece en la tienda y su ficha da 404, pero sus pedidos anteriores se conservan.</p>
      </SectionCard>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-lg bg-taelco-azul px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {esEdicion ? 'Guardar cambios' : 'Crear producto'}
        </button>

        {product && (
          <a
            href={`/productos/${product.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:border-taelco-cian hover:text-taelco-cian-dark"
          >
            <ExternalLink size={16} />
            Ver en la tienda
            {!product.active && <span className="font-normal text-slate-400">(oculto: dará 404)</span>}
          </a>
        )}
      </div>
    </form>
  )
}
