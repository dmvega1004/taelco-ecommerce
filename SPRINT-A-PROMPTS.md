# Sprint A — Cerrar la navegación de la Semana 2

**Objetivo del sprint:** que la tienda sea 100% navegable de punta a punta. Hoy el Navbar completo devuelve 404 y la fuente Inter no se está aplicando.

**Duración estimada:** 1–2 días
**Prerrequisito:** hacer el commit (Prompt 0) ANTES de tocar nada más.

---

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Puente slug → categoría | Mapa en código (`src/lib/categorias.ts`). No se toca Supabase. |
| Formato de trabajo | Prompts secuenciales — pegar uno, revisar, seguir con el siguiente. |

### ⚠️ Nota sobre la taxonomía

Hay un desajuste entre lo que dice el Navbar y lo que define el PDF de Estrategia Visual:

- **Navbar actual:** Soluciones Integrales · Motores y Automatización · Control de Acceso
- **PDF de estrategia:** Acceso Peatonal · Acceso Vehicular · Control de Acceso

En el Prompt 2 se reconcilian así:

| Slug | Nombre en pantalla | Cómo filtra |
|---|---|---|
| `soluciones-integrales` | Soluciones Integrales (Kits) | `is_kit = true` ← **no es una categoría, es un filtro distinto** |
| `acceso-vehicular` | Motores y Automatización | `category IN ('Motores', 'Barreras Vehiculares')` |
| `acceso-peatonal` | Acceso Peatonal | `category IN ('Torniquetes', 'Puertas Automáticas')` |
| `control-acceso` | Control de Acceso | `category IN ('Biometría', 'Control de Acceso', 'Accesorios')` |

Los valores de `dbCategories` son los que se irán usando al cargar productos nuevos en Supabase. Hoy solo existe `'Motores'`.

---

# PROMPT 0 — Asegurar el trabajo (esto NO es para Claude Code)

Ejecuta en tu terminal, dentro de `~/Documents/taelco-ecommerce`:

```bash
git add -A
git commit -m "feat: semanas 1-2 completas - storefront, carrito Zustand, ficha de producto"
```

Después crea un repositorio **privado** en GitHub llamado `taelco-ecommerce` y conéctalo:

```bash
git remote add origin https://github.com/TU-USUARIO/taelco-ecommerce.git
git branch -M main
git push -u origin main
```

> Verifica que `.env.local` NO aparezca en el push. Ya está en `.gitignore`, pero confírmalo.

---

# PROMPT 1 — Fundación visual y utilidades compartidas

**Qué hace:** arregla el bug de la fuente Arial, convierte la paleta TAELCO en tokens reales de Tailwind, y elimina el código duplicado. Es la base sobre la que se construye todo lo demás.

```
Contexto: proyecto TAELCO E-commerce, Next.js 16 con App Router, Tailwind CSS v4, TypeScript. Estética "Boutique Técnica": limpia, amplio whitespace, ingeniería premium.

Antes de escribir código, lee node_modules/next/dist/docs/ si necesitas confirmar alguna API — esta versión de Next.js tiene breaking changes respecto a versiones anteriores.

Necesito que hagas 4 tareas de fundación:

TAREA 1 — Arreglar src/app/globals.css
Actualmente conserva el boilerplate de create-next-app y tiene tres bugs:
- `body { font-family: Arial, Helvetica, sans-serif; }` está anulando la fuente Inter que se carga en layout.tsx. Elimínalo.
- El bloque `@media (prefers-color-scheme: dark)` fuerza fondo oscuro sin que el diseño esté preparado. Elimínalo por completo.
- Las variables --font-geist-sans y --font-geist-mono apuntan a fuentes que ya no se usan. Elimínalas.

Reescribe el archivo usando la directiva `@theme` de Tailwind v4 (NO crees un tailwind.config.js) declarando la paleta corporativa como tokens:
  --color-taelco-azul: #1E88E5        (CTAs principales)
  --color-taelco-azul-hover: #1669BB
  --color-taelco-carbon: #1E293B      (títulos, navbar, footer)
  --color-taelco-carbon-dark: #171717
  --color-taelco-cian: #82B2B8        (badges y hover suaves)
  --font-sans: var(--font-inter)

Conserva intactas las animaciones existentes `slide-in` y `shrink-bar` (las usa el toast del ProductCard).

TAREA 2 — Conectar Inter correctamente en src/app/layout.tsx
Carga Inter con `variable: "--font-inter"` y aplica `${inter.variable} font-sans` en el <body>, para que el token de Tailwind funcione. Mantén el `suppressHydrationWarning` del <html>.

TAREA 3 — Crear src/types/product.ts
Exporta un tipo `Product` único que refleje la tabla real de Supabase:
  id: string, created_at: string, name: string, description: string,
  short_description?: string, price: number, stock: number, category: string,
  image_url?: string, gallery_urls?: string[], is_kit: boolean, active: boolean,
  specifications?: string, features?: string, includes?: string, technologies?: string

Luego reemplaza los tipos locales y los `any` por este tipo en:
  - src/components/ui/ProductCard.tsx (tiene un tipo Product local incompleto)
  - src/components/ui/ProductTabs.tsx (recibe `product: any`)
  - src/components/ui/AddToCartDetail.tsx
  - src/app/(storefront)/productos/[id]/page.tsx

TAREA 4 — Crear src/lib/utils.ts
Exporta una única función `formatCOP(value: number): string` usando Intl.NumberFormat con locale es-CO, currency COP y minimumFractionDigits 0.
Reemplaza las tres implementaciones duplicadas que existen hoy en:
  - src/app/(storefront)/carrito/page.tsx (función formatCOP local)
  - src/app/(storefront)/productos/[id]/page.tsx (función formatPrice local)
  - src/components/ui/ProductCard.tsx (usa toLocaleString en 2 lugares)

No cambies el diseño ni el comportamiento de ningún componente en este paso. Es solo fundación. Al terminar, ejecuta `npm run build` y corrige cualquier error de tipos.
```

---

# PROMPT 2 — Rutas de categoría y tienda

**Qué hace:** crea el mapa de categorías y las páginas que hoy dan 404. Una sola ruta dinámica sirve a las cuatro secciones del menú.

```
Contexto: proyecto TAELCO E-commerce (Next.js 16 App Router, Tailwind v4, Supabase). Estética "Boutique Técnica": mucho whitespace, tarjetas blancas sobre fondo slate-50, bordes redondeados. Paleta disponible como tokens de Tailwind: taelco-azul (#1E88E5), taelco-carbon (#1E293B), taelco-cian (#82B2B8).

IMPORTANTE sobre Next.js 16: en las rutas dinámicas, `params` es una Promise y debe hacerse `await params`. Mira src/app/(storefront)/productos/[id]/page.tsx como referencia del patrón correcto que ya usamos.

TAREA 1 — Crear src/lib/categorias.ts
Define y exporta un tipo `CategoriaDef` y un array `CATEGORIAS` como fuente única de verdad. Cada entrada tiene:
  slug: string
  nombre: string              // nombre corto para el Navbar
  titulo: string              // H1 de la landing
  descripcion: string         // párrafo introductorio
  imagen: string              // ruta en /public
  subcategorias: string[]     // se muestran como "píldoras" visuales
  dbCategories: string[]      // valores reales de la columna `category` en Supabase
  filtroKit?: boolean         // si es true, filtra por is_kit en vez de por category

Las 4 entradas:

1. slug: "soluciones-integrales" | nombre: "Soluciones Integrales" | filtroKit: true | dbCategories: []
   titulo: "Kits TAELCO — Soluciones Prearmadas"
   descripcion: "Conjuntos completos listos para instalar. Todo lo que necesitas en una sola referencia, sin riesgo de incompatibilidad entre componentes."
   subcategorias: ["Kits de Motorización Residencial", "Kits de Acceso Peatonal", "Kits de Control Vehicular"]

2. slug: "acceso-vehicular" | nombre: "Motores y Automatización" | dbCategories: ["Motores", "Barreras Vehiculares"]
   titulo: "Acceso Vehicular"
   descripcion: "Automatización robusta y eficiente para el control de tráfico y resguardo perimetral."
   subcategorias: ["Barreras Vehiculares (Talanqueras)", "Motores para Portones Corredizos", "Motores para Portones Batientes", "Motores para Portones Seccionados"]

3. slug: "acceso-peatonal" | nombre: "Acceso Peatonal" | dbCategories: ["Torniquetes", "Puertas Automáticas"]
   titulo: "Acceso Peatonal"
   descripcion: "Control de flujo y seguridad para el ingreso de personas en instalaciones corporativas, comerciales e industriales."
   subcategorias: ["Torniquetes de Trípode", "Torniquetes de Cuerpo Entero", "Pasillos Motorizados / Flap Barriers", "Puertas Peatonales Automáticas"]

4. slug: "control-acceso" | nombre: "Control de Acceso" | dbCategories: ["Biometría", "Control de Acceso", "Accesorios"]
   titulo: "Control de Acceso"
   descripcion: "Sistemas de validación de identidad de alta precisión y hardware de gestión centralizada."
   subcategorias: ["Paneles de Control (InBio, C3)", "Biometría Facial y Multibiométrica", "Lectores de Huella Digital", "Lectores RFID y UHF", "Accesorios (Electroimanes, Botones de salida)"]

Para el campo `imagen` reutiliza por ahora las fotos que ya existen en /public/hero/ (porton_moderno.jpg, control_de_acceso.jpg, servicio_tecnico_porton_electrico.jpg) asignando la que mejor corresponda. Deja un comentario indicando que se reemplazarán por fotos definitivas.

Exporta también un helper `getCategoriaBySlug(slug: string): CategoriaDef | undefined`.

TAREA 2 — Crear src/app/(storefront)/categoria/[slug]/page.tsx
Server Component. Debe:
- Hacer `const { slug } = await params`
- Buscar la definición con getCategoriaBySlug; si no existe, llamar notFound()
- Consultar Supabase: si filtroKit es true usar `.eq('is_kit', true)`, si no usar `.in('category', dbCategories)`. En ambos casos añadir `.eq('active', true)`
- Renderizar un encabezado de sección elegante: H1 con el `titulo` en taelco-carbon, el párrafo de `descripcion` en slate-600, y las `subcategorias` como píldoras (fondo taelco-cian al 10% de opacidad, texto taelco-cian, redondeadas)
- Debajo, el grid de productos reutilizando el componente ProductCard existente, con las mismas clases responsivas de la Home: grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6
- Un estado vacío diseñado (no un texto pelado) cuando la consulta no devuelva productos: ícono de lucide-react, mensaje "Estamos ampliando esta línea" y un botón hacia /tienda
- Exportar `generateMetadata` usando titulo y descripcion para SEO
- Exportar `generateStaticParams` devolviendo los 4 slugs

TAREA 3 — Crear src/app/(storefront)/tienda/page.tsx
Catálogo completo: todos los productos con active = true, sin filtros. Mismo grid y mismo ProductCard. Encabezado "Catálogo Completo" con el conteo de productos.

TAREA 4 — Actualizar src/components/store/Navbar.tsx
Reemplaza los enlaces hardcodeados del menú desktop Y del menú móvil para que se generen iterando sobre el array CATEGORIAS importado de src/lib/categorias.ts, usando el campo `nombre` como texto y `/categoria/${slug}` como href. Añade también un enlace "TIENDA" hacia /tienda. Mantén el enlace "SERVICIO TÉCNICO" apuntando a /servicios. No cambies el diseño ni los estilos actuales del Navbar.

TAREA 5 — Actualizar src/components/ui/HeroCarousel.tsx
Los 3 botones apuntan a rutas que ahora existen, pero verifica y corrige los slugs para que coincidan exactamente con los definidos en categorias.ts. El slide 1 debe ir a /categoria/soluciones-integrales, el slide 2 a /categoria/control-acceso y el slide 3 a /servicios.

Al terminar ejecuta `npm run build` y confirma que las rutas compilan sin errores.
```

---

# PROMPT 3 — Página de Servicios

**Qué hace:** la landing que sostiene la propuesta de valor real del negocio (el respaldo local) y prepara el terreno de la Fase 2.

```
Contexto: proyecto TAELCO E-commerce (Next.js 16 App Router, Tailwind v4). Estética "Boutique Técnica": whitespace amplio, tipografía Inter, tarjetas blancas sobre slate-50. Tokens de Tailwind disponibles: taelco-azul (#1E88E5), taelco-carbon (#1E293B), taelco-cian (#82B2B8).

Crea src/app/(storefront)/servicios/page.tsx — una landing page informativa y elegante. NO es transaccional: en la Fase 1 su único objetivo es generar confianza y derivar a WhatsApp para cotización personalizada.

Contexto de negocio: TAELCO vende hardware a nivel nacional, pero su diferenciador es el servicio técnico presencial en Bucaramanga y su área metropolitana (Floridablanca, Piedecuesta, Girón). Esta página es la que convierte "una tienda más" en "el integrador experto de la región". En la Fase 2 este servicio se automatizará dentro del checkout, así que la página debe dejar preparado ese terreno conceptualmente.

Estructura de arriba hacia abajo:

1. HERO OSCURO: fondo taelco-carbon con la imagen /public/hero/servicio_tecnico_porton_electrico.jpg como capa de fondo con overlay oscuro. Título grande "Respaldo Técnico Local" y subtítulo "Instalación experta, configuración y mantenimiento preventivo por ingenieros certificados." Un botón CTA primario en taelco-azul hacia WhatsApp.

2. QUÉ HACEMOS: grid de 3 tarjetas blancas con íconos de lucide-react:
   - "Instalación Profesional" (ícono Wrench) — montaje, cableado y puesta en marcha según especificación de fábrica, sin comprometer la garantía del equipo.
   - "Configuración y Puesta a Punto" (ícono Settings) — programación de tableros de control, sincronización de controles remotos, calibración de fuerza y fotoceldas.
   - "Mantenimiento Preventivo" (ícono ShieldCheck) — rutinas periódicas que extienden la vida útil del equipo y evitan fallas en el peor momento.
   Aplica hover:-translate-y-1 y sombra más pronunciada al pasar el mouse.

3. COBERTURA: sección con fondo blanco. Título "Cobertura del Servicio". Lista visual de las 4 ciudades (Bucaramanga, Floridablanca, Piedecuesta, Girón) como tarjetas o píldoras con ícono MapPin en taelco-cian. Debajo, una nota discreta: "¿Estás fuera del área metropolitana? Escríbenos: coordinamos envío nacional y te damos soporte remoto para la instalación."

4. PROCESO: una línea de tiempo horizontal (en móvil vertical) de 4 pasos numerados: Diagnóstico → Cotización → Instalación → Garantía y Seguimiento. Números grandes en taelco-azul, texto breve bajo cada uno.

5. CTA FINAL: banda ancha en taelco-carbon con "¿Necesitas una cotización de instalación?" y un botón grande de WhatsApp.

Todos los enlaces de WhatsApp deben apuntar a https://wa.me/573132945368 con un mensaje pre-cargado vía el parámetro ?text= relevante a la sección desde donde se hace clic (URL-encoded).

Usa next/image para las imágenes, no <img>. Asegura que todo sea 100% responsivo — la mayoría del tráfico es móvil. Exporta `metadata` con título y descripción orientados a SEO local ("servicio técnico portones automáticos Bucaramanga").
```

---

# PROMPT 4 — Footer y WhatsApp flotante

**Qué hace:** cierra el layout. El botón de WhatsApp está señalado en el informe técnico como *factor crítico de éxito* — muchas ventas de este nicho se caen por dudas de compatibilidad.

```
Contexto: proyecto TAELCO E-commerce (Next.js 16 App Router, Tailwind v4). Estética "Boutique Técnica". Tokens: taelco-azul (#1E88E5), taelco-carbon (#1E293B), taelco-cian (#82B2B8). Teléfono de contacto: +57 313 294 5368.

TAREA 1 — Crear src/components/store/Footer.tsx
Server Component. Fondo taelco-carbon, texto slate-300/slate-400. Cuatro columnas en desktop, apiladas en móvil:
- Columna 1: logo /logo-taelco.png (usa una variante clara o aplica brightness-0 invert para que se vea sobre fondo oscuro), y bajo él una frase corta de posicionamiento: "Ingeniería premium en automatización y control de acceso. Respaldo técnico local desde Bucaramanga."
- Columna 2 "Productos": enlaces generados iterando sobre el array CATEGORIAS de src/lib/categorias.ts, más un enlace a /tienda.
- Columna 3 "Empresa": Servicio Técnico (/servicios), Contacto, Garantías, Envíos y Devoluciones. Las rutas que aún no existen pueden apuntar a "#" con un comentario TODO.
- Columna 4 "Contacto": teléfono con ícono Phone, un enlace de WhatsApp con ícono MessageCircle hacia https://wa.me/573132945368, correo y ubicación "Bucaramanga, Santander — Colombia" con ícono MapPin.
Barra inferior separada por un borde slate-700: "© 2026 TAELCO. Todos los derechos reservados." a la izquierda y las marcas que se manejan (ZKTeco · BFT · LiftMaster · Accessmatic) a la derecha en texto pequeño.

TAREA 2 — Crear src/components/ui/WhatsAppButton.tsx
Client Component. Botón flotante fijo en la esquina inferior derecha (fixed bottom-6 right-6 z-40). Círculo verde WhatsApp (#25D366) con el ícono de lucide-react MessageCircle en blanco. Efectos: sombra pronunciada, hover:scale-110 con transición suave, y una animación sutil de pulso (ping) en un anillo detrás del botón para atraer la atención sin ser molesto. Debe incluir aria-label descriptivo.
Al hacer hover en desktop, que despliegue una etiqueta lateral con el texto "¿Dudas técnicas? Escríbenos".
Enlaza a https://wa.me/573132945368 con mensaje pre-cargado y target="_blank" rel="noopener noreferrer".
IMPORTANTE: el z-index debe ser menor que el del toast del carrito (que usa z-50) para que no se solapen, y debe posicionarse de forma que no tape el toast cuando este aparece.

TAREA 3 — Actualizar src/app/(storefront)/layout.tsx
Importa y monta Footer y WhatsAppButton. Corrige además el contenedor: hoy tiene `className="min-h-screen flex-col"` pero le falta la clase `flex`, por lo que `flex-grow` en el <main> no está funcionando. Debe quedar como un layout de columna flexible de altura mínima de pantalla, con el main creciendo para empujar el footer al fondo.

Al terminar ejecuta `npm run build`.
```

---

# PROMPT 5 — Verificación final

```
Verifica que el Sprint quedó correcto en el proyecto TAELCO E-commerce:

1. Ejecuta `npm run build` y `npm run lint`. Corrige todo error o warning.
2. Recorre todos los componentes y confirma que NO queda ningún <Link> o <a> apuntando a una ruta inexistente. Lista las rutas que existen hoy en src/app y compáralas contra todos los href del proyecto. Repórtame cualquier enlace roto que encuentres.
3. Confirma que la fuente Inter se está aplicando realmente (que ninguna regla CSS la esté anulando).
4. Confirma que no queda ningún `any` ni tipo Product duplicado en el proyecto.
5. Elimina imports sin usar. En src/app/(storefront)/page.tsx hay al menos tres (ChevronRight, ShieldCheck, Wrench).
6. En esa misma página hay un <h2> vacío que solo contiene el ícono Zap — ponle el texto "Equipos Destacados" y limpia las dos <section> anidadas con max-w redundante (una 7xl conteniendo una 6xl).
7. Dame un resumen de qué archivos se crearon y cuáles se modificaron en todo el sprint.
```

---

## Cómo trabajar estos prompts

1. Pega **un prompt a la vez** en Claude Code.
2. Al terminar cada uno, corre `npm run dev` y revisa en el navegador.
3. Si quedó bien: `git add -A && git commit -m "..."`. Un commit por prompt.
4. Si algo salió mal, `git checkout .` te devuelve al estado anterior sin perder lo ya commiteado.

## Al cerrar el Sprint A queda pendiente para el Sprint B

- Migrar `<img>` → `next/image` en ProductCard y ProductGallery
- Reemplazar el `alert()` de AddToCartDetail por el toast reutilizable
- Corregir el `<button>` anidado dentro de `<Link>` en ProductCard
- Implementar el buscador del Navbar
- Rediseñar la Home con las Tarjetas de Portal
- **Cargar 10–15 productos reales en Supabase** con las categorías definidas en `categorias.ts`
