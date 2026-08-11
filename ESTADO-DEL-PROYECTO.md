# TAELCO E-commerce — Estado del Proyecto y Plan de Retoma

**Fecha del análisis:** 11 de agosto de 2026
**Repositorio:** `~/Documents/taelco-ecommerce`
**Última nota de avance manual:** 18 de junio (historial-avances.txt)

---

## 1. Objetivo del proyecto

Construir un **e-commerce híbrido** para TAELCO que haga dos cosas a la vez:

1. **Vender hardware a nivel nacional** — motores de portón (BFT, LiftMaster, Accessmatic), biometría y control de acceso (ZKTeco), barreras vehiculares y accesorios.
2. **Vender servicio local como upsell** — instalación profesional, configuración y pólizas de mantenimiento, activadas por geolocalización, exclusivamente en Bucaramanga y su área metropolitana (Floridablanca, Piedecuesta, Girón).

La diferenciación no es el precio: es el **respaldo técnico**. La plataforma debe proyectar *"Ingeniería Premium y Respaldo Local"* — el concepto visual acordado es **"Boutique Técnica"**: mucho espacio en blanco, tipografía limpia, el equipo presentado como pieza de ingeniería (estilo Apple/Tesla), y las especificaciones técnicas exactas disponibles pero sin abrumar.

### Los dos compradores a satisfacer

| Perfil | Qué necesita | Dónde se le atiende en la UI |
|---|---|---|
| **Administrador de edificio / gerente** | Confianza, "¿me sirve para mi caso?", resultado final | Bloque superior de la ficha (galería, precio, beneficios, CTA) |
| **Técnico / instalador / ingeniero** | Voltaje, fuerza en N, ciclos/hora, compatibilidad | Bloque inferior de la ficha (pestañas técnicas) |

Esa es la razón de la **"UX Híbrida"**: emoción arriba, razón abajo.

---

## 2. Identidad visual (paleta oficial)

| Color | HEX | Uso |
|---|---|---|
| **Azul TAELCO** | `#1E88E5` | CTAs principales, enlaces, íconos destacados, foco de inputs |
| **Carbón TAELCO** | `#1E293B` / `#171717` | Títulos, párrafos, Navbar, Footer |
| **Cian Robótico** | `#82B2B8` | Badges ("Nuevo Kit", "Envío Gratis"), estados hover suaves |
| **Blanco / Slate 50** | `#FFFFFF` / `#F8FAFC` | Tarjetas sobre fondo gris ultra claro |

**Tipografía:** Inter (sans-serif geométrica, legibilidad de cifras técnicas en móvil).

**Estrategia fotográfica (diferenciador clave):** dos imágenes por producto — la *foto limpia* (fondo blanco, para el carrito) y la *foto de contexto* ("lifestyle" industrial: el portón instalado, el residente pasando la tarjeta).

---

## 3. Stack tecnológico

### Instalado y en uso

| Capa | Tecnología | Versión |
|---|---|---|
| Framework | Next.js (App Router) | 16.2.4 |
| UI runtime | React / React DOM | 19.2.4 |
| Lenguaje | TypeScript | ^5 |
| Estilos | Tailwind CSS | v4 (`@tailwindcss/postcss`) |
| Estado del carrito | Zustand + middleware `persist` | ^5.0.12 |
| Backend / BD / Storage | Supabase (PostgreSQL) | `@supabase/supabase-js` ^2.104.1 |
| Iconografía | lucide-react | ^1.11.0 |
| Linting | ESLint + eslint-config-next | ^9 |

### Planeado, aún NO instalado

- **shadcn/ui** — figura en los dos documentos de arquitectura; hoy los componentes están escritos a mano con Tailwind puro. *(Decisión pendiente: adoptarlo o seguir a mano.)*
- **Pasarela de pagos** — Wompi o MercadoPago (mejores tasas de aprobación en Colombia; habilitan Nequi y Daviplata).
- **Transportadora** — Coordinadora o Servientrega para cálculo de envíos.
- **Despliegue** — Vercel. Todavía no se ha desplegado nada.

> ⚠️ `AGENTS.md` advierte que esta versión de Next.js tiene *breaking changes* respecto a versiones anteriores. Consultar `node_modules/next/dist/docs/` antes de escribir código nuevo.

---

## 4. Modelo de datos (Supabase)

Proyecto Supabase: **"TAELCO E-commerce"** — `mlahqkrvymjoqmqlsrmj.supabase.co`

### Tablas creadas

**`products`** — catálogo
`id` (UUID PK) · `created_at` · `name` · `description` · `price` (numeric) · `stock` (int) · `category` · `image_url` · `is_kit` (bool) · `active` (bool)

*Columnas añadidas después del diseño original* (visibles en el código de la ficha de producto):
`short_description` · `specifications` · `features` · `includes` · `technologies` · `gallery_urls` (array de texto)

**`customers`** — datos extra del cliente (Supabase Auth maneja credenciales)
`id` (UUID PK/FK → `auth.users`) · `full_name` · `phone` · `document_id` (cédula/NIT) · `city` · `address`

**`orders`** — pedidos
`id` · `created_at` · `customer_id` (FK) · `status` (pending/paid/shipped/cancelled) · `total_amount` · `payment_id` · **`requires_installation`** (bool — preparación explícita para la Fase 2)

**`order_items`** — detalle
`id` · `order_id` (FK) · `product_id` (FK) · `quantity` · `price_at_purchase` *(congela el precio histórico)*

### Seguridad y almacenamiento

- **RLS activo**: lectura pública del catálogo, escritura restringida.
- **Storage**: bucket público `productos` con las imágenes.
- **Credenciales**: `.env.local` (fuera de Git) → `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- `next.config.ts` ya autoriza el dominio de Supabase en `images.remotePatterns`.

### Productos cargados

Solo **2 productos reales** en la base:

1. Kit 2 Brazos Electromecánicos BFT Phobos AC A25
2. Motor RAPTOR1200 ACCESSMATIC — $1.399.900

---

## 5. Fases del proyecto

### Fase 1 — MVP Transaccional (Semanas 1–3) ← **ESTAMOS AQUÍ**
Tienda en línea facturando, con los productos de mayor rotación.

- Semana 1: entorno, Supabase, tablas, RLS, conexión ✅
- Semana 2: Zustand, catálogo, ficha de producto, carrito, responsividad 🟡
- Semana 3: checkout, pasarela, webhook, admin básico, deploy en Vercel ❌

### Fase 2 — Módulo de Servicios y Upsell (Semanas 4–6)
*"Aquí es donde se activa la verdadera rentabilidad."*

- Lógica de geolocalización: al detectar Bucaramanga/Floridablanca/Piedecuesta/Girón en el checkout, se despliega dinámicamente **"Añadir instalación profesional por un experto de TAELCO"**.
- Módulo de agendamiento de visita técnica (bloques de tiempo).
- Pólizas de mantenimiento preventivo como suscripción anual añadible al carrito.

### Fase 3 — Ecosistema B2B y Expansión (Semana 7+)

- **Portal de Aliados**: login para administradores de edificios y técnicos independientes con precios de descuento pre-aplicados.
- **Facturación electrónica automática**: integración por API con Alegra o Siigo.
- **Historial de equipos**: recordatorios automáticos por correo/WhatsApp a los 6 y 12 meses — *"Es hora del mantenimiento preventivo de tu motor"*.

---

## 6. Qué llevamos hasta el momento

### ✅ Semana 1 — Completa (100%)

- Proyecto Next.js inicializado con TypeScript, ESLint y Tailwind.
- Estructura de carpetas con *route groups*: `(storefront)` público / `(admin)` privado.
- Supabase creado, 4 tablas ejecutadas por SQL, políticas RLS aplicadas.
- Puente de conexión: `.env.local` + `src/lib/supabase.ts`.
- Bucket público de Storage y columna `gallery_urls` para galerías.
- Logo con fondo transparente (`logo-taelco.png`) y favicon (`icon.png`).
- Resuelto el error de hidratación de Next.js (`suppressHydrationWarning`).

### 🟡 Semana 2 — Avanzada (~85%)

**El cerebro del carrito** — `src/lib/store.ts`
Zustand con `persist` sobre localStorage (`taelco-cart-storage`). El carrito sobrevive al cierre del navegador. Acciones: `addItem` (suma cantidad si ya existe), `removeItem`, `updateQuantity` (con piso en 1), `clearCart`, `getTotalItems`.

**Navbar** — `src/components/store/Navbar.tsx`
Sticky. Barra superior en Carbón con teléfono de soporte (+57 313 294 5368). Logo, menú desktop de 4 secciones, íconos de búsqueda/usuario/carrito con **contador dinámico** conectado a Zustand, y menú hamburguesa móvil. Guarda de hidratación con `isMounted`.

**Home** — `src/app/(storefront)/page.tsx`
Server Component que consulta `products` en Supabase y renderiza:
- `HeroCarousel` — 3 diapositivas con rotación automática cada 6 s (Automatización / Seguridad / Respaldo Local).
- Grid responsivo de `ProductCard` (1 → 2 → 3 → 4 columnas).
- `TechnologiesSection` — 3 bloques temáticos con 8 tecnologías (biometría multimodal, UHF vehicular, gestión móvil, arranque suave, lógica de control, anti-clonación, sincronización en tiempo real…).

**Tarjeta de producto** — `ProductCard.tsx`
Badge "Kit Completo", precio formateado en COP, hover elevado, y un **toast animado personalizado** al añadir al carrito (miniatura, confirmación, barra de progreso de 3 s, botón de cierre).

**Ficha de producto** — `src/app/(storefront)/productos/[id]/page.tsx`
Ruta dinámica: un solo "molde" sirve a todo el catálogo. Consulta por `.eq('id', id).single()`, con `notFound()` si no existe. Implementa la UX Híbrida completa:
- Arriba: `ProductGallery` (rotación automática, miniaturas, modal de zoom a pantalla completa) + categoría en badge + título + descripción corta + precio en Azul TAELCO + barra de confianza (garantía de fábrica, envío nacional) + `AddToCartDetail`.
- Abajo: `ProductTabs` con 4 pestañas — Descripción / Especificaciones Técnicas / Características e Incluye / Tecnologías.

**Carrito** — `src/app/(storefront)/carrito/page.tsx`
La página más pulida del proyecto. Estado vacío diseñado, lista con controles ±, eliminar y vaciar, columna derecha *sticky* con subtotal, **envío gratis sobre $500.000 con barra de progreso motivacional**, total, entrega estimada 3–5 días, CTA "Proceder al Pago" y botón secundario "Solicitar Cotización Empresarial" (semilla del B2B de Fase 3).

### ❌ Semana 3 — No iniciada (0%)

Checkout, pasarela de pagos, webhook de confirmación, descuento automático de stock, panel de administración y despliegue.

---

## 7. Análisis crítico — hallazgos

### 🔴 Bloqueantes (arreglar primero)

**1. Todos los enlaces del menú principal dan 404.**
El Navbar apunta a `/categoria/soluciones-integrales`, `/categoria/motores`, `/categoria/control-acceso`, `/servicios` y `/login`. **Ninguna de esas rutas existe.** El HeroCarousel apunta a las mismas rutas inexistentes en sus 3 botones. Hoy la tienda solo es navegable por la Home y las fichas de producto. Este es el problema más grave: la navegación principal está rota de punta a punta.

**2. "Proceder al Pago" lleva a 404.**
La carpeta `(storefront)/checkout` existe pero está **vacía**. El embudo de compra termina en un muro.

**3. Todo el trabajo está sin commitear.**
El repositorio tiene **un solo commit**: `"Initial commit from Create Next App"`. Semanas 1 y 2 completas viven únicamente como archivos sin versionar, y no hay repositorio remoto configurado. Un borrado accidental o un fallo de disco elimina el proyecto entero. **Riesgo máximo, esfuerzo mínimo de mitigación.**

**4. Carpetas de arquitectura vacías.**
`(admin)/dashboard`, `(admin)/inventario`, `(admin)/ordenes` y `api/webhooks/pagos` existen como esqueleto sin un solo archivo.

### 🟠 Deuda técnica de impacto medio

**5. `globals.css` sigue con el boilerplate y pisa la identidad visual.**
- `body { font-family: Arial, Helvetica, sans-serif; }` **anula la fuente Inter** cargada en `layout.tsx`. Toda la tipografía premium está siendo sustituida por Arial.
- El bloque `@media (prefers-color-scheme: dark)` fuerza fondo `#0a0a0a` y texto claro en usuarios con modo oscuro del sistema, sin que el resto del diseño esté preparado — resultado impredecible.
- Las variables `--font-geist-sans` / `--font-geist-mono` apuntan a fuentes que ya no se usan.
- La paleta corporativa **no está declarada como tokens de Tailwind**: los hexadecimales `#1E88E5` y `#82B2B8` están escritos a mano en cada archivo, mezclados con clases genéricas `blue-600`. Falta una fuente única de verdad.

**6. Inconsistencia de feedback al usuario.**
`ProductCard` muestra un toast elegante; `AddToCartDetail` (la ficha de producto) usa un `alert()` nativo del navegador. Rompe la estética Boutique Técnica justo en la pantalla de mayor intención de compra.

**7. `<img>` en lugar de `next/image`.**
`ProductCard` y `ProductGallery` usan etiquetas `<img>` planas, perdiendo optimización, lazy loading y prevención de *layout shift* — pese a que `next.config.ts` **ya tiene configurado** el `remotePatterns` de Supabase precisamente para esto. La página del carrito sí usa `next/image` correctamente.

**8. `<button>` anidado dentro de `<Link>` en `ProductCard`.**
HTML inválido y anti-patrón de accesibilidad. Funciona hoy gracias a `preventDefault()` + `stopPropagation()`, pero es frágil y afecta a lectores de pantalla y navegación por teclado.

**9. Sin tipado central de producto.**
`ProductTabs` recibe `product: any`. `ProductCard` define su propio tipo local, incompleto. No existe un `src/types/product.ts` compartido — TypeScript no está protegiendo nada en la capa de datos.

**10. `formatCOP` duplicado tres veces.**
La misma función de formato de moneda está reescrita en carrito, ficha de producto y (en variante `toLocaleString`) en ProductCard. El `lib/utils.ts` previsto en la arquitectura nunca se creó.

**11. Sin validación de stock.**
Se puede añadir cantidad ilimitada al carrito sin comparar contra la columna `stock`. La ficha tampoco muestra disponibilidad.

### 🟡 Detalles menores

- Home: el `<h2>` del catálogo está **vacío** — solo se ve el ícono `Zap` sin texto de encabezado.
- Home: imports sin usar (`ChevronRight`, `ShieldCheck`, `Wrench`) y dos `<section>` anidadas con `max-w` redundante (`7xl` conteniendo `6xl`).
- **No hay Footer**, aunque el layout lo contempla.
- **No hay botón flotante de WhatsApp** — identificado en los documentos como *factor crítico de éxito* ("muchas ventas de seguridad electrónica se caen por dudas de compatibilidad").
- El ícono de búsqueda del Navbar no tiene funcionalidad; el buscador diseñado (con placeholder *"Ej: Motor corredizo, Torniquete, Panel ZKTeco…"*) no se implementó.
- El SKU mostrado en el carrito es el UUID crudo de Supabase — poco legible para un cliente técnico.
- Solo 2 productos cargados: insuficiente para validar el diseño del grid o la navegación por categorías.
- `.DS_Store` presente en varias carpetas (ya ignorado en `.gitignore`).

### ✅ Lo que está genuinamente bien

- La **arquitectura de carpetas** es correcta y escalable; los *route groups* separan limpiamente vitrina y administración.
- La decisión de **ruta dinámica única** para las fichas de producto es la correcta y ya está funcionando.
- **`requires_installation` y `price_at_purchase`** en el esquema demuestran que la base de datos se diseñó pensando en la Fase 2 y en la integridad histórica. Buen criterio.
- El **carrito con `persist`** es una decisión de conversión acertada para un nicho donde el cliente investiga durante días.
- La **página de carrito** está a nivel de producción: el umbral de envío gratis con barra de progreso es una técnica real de aumento de ticket promedio.
- La separación **Server Components** (consulta de datos) / **Client Components** (interactividad) está aplicada correctamente en toda la app.
- El **diseño responsivo** está considerado en todos los componentes — acertado, dado que la mayoría de consultas técnicas llegan desde el celular.

---

## 8. Plan de retoma — orden recomendado

### Sprint A — Desbloquear (1–2 días) · *máximo impacto, mínimo esfuerzo*

1. **Commit inmediato + repositorio remoto en GitHub.** Antes de escribir una línea más.
2. Crear `src/app/(storefront)/categoria/[slug]/page.tsx` — una sola ruta dinámica que consulte `.eq('category', slug)` y sirva a las tres categorías del menú.
3. Crear `src/app/(storefront)/tienda/page.tsx` — catálogo completo sin filtros.
4. Crear `src/app/(storefront)/servicios/page.tsx` — landing informativa de respaldo técnico, cobertura en el área metropolitana y CTA a WhatsApp. Prepara el terreno de la Fase 2.
5. **Limpiar `globals.css`**: eliminar el `font-family: Arial`, retirar el bloque de modo oscuro, y declarar la paleta TAELCO como tokens `@theme` de Tailwind v4.
6. Añadir **Footer** y **botón flotante de WhatsApp** en `(storefront)/layout.tsx`.

### Sprint B — Cerrar la Semana 2 (2–3 días)

7. Crear `src/types/product.ts` y `src/lib/utils.ts` (`formatCOP` único); eliminar duplicados y los `any`.
8. Migrar `<img>` → `next/image` en ProductCard y ProductGallery.
9. Reemplazar el `alert()` de `AddToCartDetail` por el toast reutilizable; extraer el toast a componente compartido.
10. Corregir el `<button>` dentro de `<Link>` en ProductCard.
11. Implementar el buscador del Navbar.
12. Rediseñar la Home con las **Tarjetas de Portal** ya especificadas (Acceso Peatonal / Acceso Vehicular / Control de Acceso, con subcategorías visibles) y una sección de Destacados.
13. **Cargar 10–15 productos reales** con sus galerías. Sin catálogo no se puede validar nada.

### Sprint C — Semana 3, cerrar la Fase 1 (1 semana)

14. Formulario de checkout (datos del cliente → tabla `customers`).
15. Integrar Wompi o MercadoPago.
16. `api/webhooks/pagos/route.ts` — confirmar pago, actualizar `orders.status`, descontar `stock`.
17. Panel `(admin)` mínimo: listado de órdenes protegido con Supabase Auth.
18. Desplegar en Vercel con las variables de entorno.

### Sprint D — Fase 2

19. Detección de ciudad en checkout → toggle de instalación profesional.
20. Agendamiento de visita técnica y pólizas de mantenimiento.

---

## 9. Resumen ejecutivo

TAELCO E-commerce es una tienda especializada en seguridad electrónica cuyo verdadero modelo de negocio no es vender hardware, sino **usar el hardware como puerta de entrada al servicio de instalación y mantenimiento local**, que es donde está el margen. La arquitectura ya está diseñada para eso desde la base de datos.

Técnicamente, el proyecto está construido sobre Next.js 16 con App Router, Supabase como backend completo, Zustand para el carrito y Tailwind v4 para una identidad "Boutique Técnica" bien definida.

**Estamos en la Fase 1 (MVP Transaccional), con la Semana 1 cerrada al 100% y la Semana 2 alrededor del 85%.** La calidad de lo construido es alta — el carrito y la ficha de producto están a nivel de producción.

El proyecto está detenido desde el 18 de junio, y el obstáculo real para retomarlo no es de complejidad sino de **continuidad**: hay cuatro rutas de navegación que no existen y hacen que el menú principal completo devuelva 404, y todo el trabajo de dos semanas está sin commitear. Ambas cosas se resuelven en un par de días y devuelven el proyecto a un estado demostrable.

**Siguiente acción concreta: hacer el commit y crear las rutas de categoría y servicios.**
