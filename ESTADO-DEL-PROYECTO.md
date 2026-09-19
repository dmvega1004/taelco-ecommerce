# TAELCO E-commerce — Estado del Proyecto

**Última auditoría:** 18 de septiembre de 2026
**Repositorio:** github.com/dmvega1004/taelco-ecommerce (privado)
**Rama:** `main` · 8 commits · local y remoto sincronizados

> Este documento reemplaza la auditoría del 11 de agosto. Aquel análisis encontró un proyecto detenido desde junio, con el menú completo roto y dos semanas de trabajo sin versionar. Todo eso está resuelto.

---

## 1. Resumen ejecutivo

TAELCO E-commerce es una tienda de seguridad electrónica y automatización cuyo modelo de negocio real no es vender hardware, sino **usar el hardware como puerta de entrada al servicio de instalación y mantenimiento en Bucaramanga**, donde está el margen.

**Estamos en la Fase 1 (MVP Transaccional).** La Semana 1 y la Semana 2 están cerradas. Falta la Semana 3 completa: checkout, pasarela de pagos, panel de administración y despliegue.

La tienda hoy es **navegable, buscable y demostrable**, con 13 productos reales y fichas técnicas de nivel profesional. Lo que todavía **no** puede hacer es cobrar.

### Métricas

| | |
|---|---|
| Líneas de código (`src/`) | 3.650 |
| Rutas públicas | 8 |
| Componentes | 20 |
| Productos en catálogo | 13 (+ 3 variantes) |
| Documentos técnicos publicados | 14 PDF |
| Migraciones SQL versionadas | 7 |
| Enlaces rotos | 1 (`/checkout`) |
| Tipos `any` en el código | 0 |

---

## 2. Arquitectura

### Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16.2.4 (App Router) |
| UI | React 19.2.4 · TypeScript 5 |
| Estilos | Tailwind CSS v4 con tokens `@theme` |
| Estado | Zustand 5 con `persist` y migración versionada |
| Backend | Supabase — PostgreSQL, Auth, Storage, RLS |
| Iconografía | lucide-react |

Pendientes de la arquitectura original: pasarela de pagos (Wompi o MercadoPago), transportadora (Coordinadora o Servientrega) y despliegue en Vercel. **shadcn/ui nunca se instaló** — todos los componentes están escritos a mano con Tailwind puro, y a estas alturas adoptarlo implicaría reescribir, no acelerar. Decisión razonable dejarlo así.

### Fuentes únicas de verdad

El patrón más valioso que se consolidó en estos sprints: cada dato que aparece en varios lugares vive en **un solo archivo**.

| Archivo | Qué centraliza |
|---|---|
| `src/lib/categorias.ts` | Taxonomía completa: 4 categorías, 13 subcategorías, slugs y mapeo a Supabase. Alimenta Navbar, submenú, Footer, portales del Home y las rutas dinámicas |
| `src/lib/contacto.ts` | Teléfono, WhatsApp, redes sociales, ciudad |
| `src/lib/utils.ts` | `formatCOP` |
| `src/types/product.ts` | `Product`, `ProductVariant`, `ProductDocument` |
| `src/app/globals.css` | Paleta corporativa como tokens de Tailwind |

Agregar una categoría nueva significa editar un array. Cambiar el número de WhatsApp, una línea.

---

## 3. Modelo de datos

Proyecto Supabase `taelco-ecommerce` · plan Free.

### `products` — evolucionó bastante desde el diseño original

Campos originales: `id`, `created_at`, `name`, `description`, `price`, `stock`, `category`, `image_url`, `is_kit`, `active`

**Añadidos durante el desarrollo:**

| Campo | Para qué |
|---|---|
| `short_description` | Bajada bajo el título en la ficha |
| `specifications`, `features`, `includes`, `technologies` | Las cuatro pestañas técnicas |
| `gallery_urls` (array) | Galería de la ficha |
| `subcategory` | Segundo nivel de taxonomía |
| `brand` | ZKTeco, BFT, PPA, ACCESSMATIC |
| `documents` (JSONB) | Manuales y fichas descargables |
| `has_variants` | Activa el selector de modelo |
| `quote_only` | Equipo industrial sin precio publicable |

### `product_variants`

Tabla nueva. Un producto con `has_variants = true` se compra eligiendo modelo: cada variante tiene su precio, SKU, stock, foto y especificaciones propias. Hoy solo la usa la serie InBio Pro Plus (3 modelos).

### `subscribers`

Newsletter. **Con RLS de solo inserción**: cualquiera puede suscribirse, nadie puede leer la lista con la llave pública. Un trigger marca automáticamente `is_local` cuando la ciudad pertenece al área metropolitana — insumo directo para las campañas de instalación de la Fase 2.

### `customers`, `orders`, `order_items`

Creadas y vacías. `order_items` ya tiene `variant_id` y `price_at_purchase`; `orders` tiene `requires_installation`. La base de datos está lista para el checkout antes de que exista el checkout.

### Storage

Dos buckets públicos: `productos` y `documentos`, organizados por carpeta de producto.

---

## 4. Catálogo cargado

13 productos reales con ficha técnica completa, extraída de los datasheets oficiales de cada fabricante.

| Categoría | Subcategoría | Producto |
|---|---|---|
| **Control de Acceso** | Paneles de Acceso | Serie InBio Pro Plus (160/260/460) |
| | Multibiométrico | MB10-VL |
| | Reconocimiento Facial | SpeedFace-V5L [WiFi] |
| | Huella | F22 Mifare ID |
| | Biométrico | FR1500S |
| | RFID | SCR100 |
| **Torniquetes** | Trípode | Serie mTS1000 |
| | Cuerpo Entero | Serie FHT2300 *(bajo cotización)* |
| **Puertas Automáticas** | Peatonales Automáticas | Kit AVANTI6000Z *(kit)* |
| **Barreras Vehiculares** | Talanqueras | Barrera K10 24V |
| **Motores** | Portones Corredizos | Kit BFT ARES BT A1000 *(kit)* |
| | Portones Seccionados | Motor RAPTOR1200 |
| | Portones Batientes | Kit BFT Phobos AC A25 |

**Control de Acceso está completo** — sus 6 subcategorías tienen producto. Las demás líneas tienen cobertura parcial.

---

## 5. Qué se construyó

### Semana 1 — Cerrada ✅
Entorno, Supabase, tablas, RLS, Storage, identidad visual.

### Semana 2 — Cerrada ✅

**Fundación.** Paleta corporativa como tokens de Tailwind v4, tipografía Inter aplicada de verdad (había un `font-family: Arial` heredado del boilerplate que la anulaba en todo el sitio), tipos y utilidades centralizados.

**Navegación.** Cuatro categorías con ruta dinámica `[slug]`, trece subcategorías con ruta anidada `[slug]/[subslug]`, submenú desplegable con tolerancia de cierre y navegación por teclado, breadcrumbs, catálogo completo en `/tienda`.

**Ficha de producto.** UX híbrida completa: galería con zoom modal, selector de variantes que actualiza precio, SKU, stock e imagen en vivo, cinco pestañas técnicas y descarga de manuales en PDF.

**Carrito.** Zustand con `persist` y **migración versionada** — los carritos guardados antes del cambio a variantes se migran solos en lugar de romperse. Cada línea se identifica por variante, no por producto: añadir un InBio160 y un InBio460 crea dos líneas, no una con cantidad 2.

**Modo cotización.** Los equipos industriales sin precio publicable muestran "Precio bajo cotización" y derivan a WhatsApp con el producto precargado.

**Buscador.** Panel con búsqueda en vivo, debounce de 300 ms, protección contra respuestas obsoletas, navegación por flechas, y página de resultados completa.

**Home.** Rediseñada con lenguaje visual corporativo: etiquetas eyebrow, títulos bicolor, alternancia de layouts, bandas de ancho completo, portales de categoría, sección de respaldo local, kits, barra de confianza y newsletter.

**Identidad.** Footer con bloque de contacto destacado, redes sociales, WhatsApp flotante, datos de contacto centralizados.

### Semana 3 — Sin empezar ❌

---

## 6. Análisis crítico

### 🔴 Bloqueantes para facturar

**1. No existe el checkout.** `/checkout` es la única ruta rota del proyecto, y es justo la que el cliente encuentra al final del embudo. La carpeta existe vacía.

**2. No hay pasarela de pagos.** Ni Wompi ni MercadoPago integrados. Sin esto no hay transacción.

**3. No hay webhook de confirmación.** `api/webhooks/pagos` vacío. Sin él, ninguna orden cambia de estado ni descuenta stock.

**4. No hay panel de administración.** Las tres carpetas de `(admin)` están vacías. **Toda la gestión del catálogo se hace escribiendo SQL a mano** — que ya causó un incidente real: ejecutar dos veces un script de carga duplicó tres productos. Esto no escala ni es delegable a alguien del equipo de TAELCO.

**5. No está desplegado.** El proyecto solo existe en `localhost`. No hay nada que mostrarle a un cliente por enlace.

### 🟠 Deuda técnica

**6. El carrito no valida stock.** `src/lib/store.ts` no conoce el campo `stock`. La validación existe en el botón de la ficha, pero nada impide añadir 50 unidades de un equipo con 3 disponibles usando el control de cantidad del carrito. Es un problema de facturación, no cosmético.

**7. La ficha de producto no exporta metadata.** Todas las demás rutas tienen `generateMetadata`; `/productos/[id]` no. Son las páginas **más importantes para SEO** — cada una debería posicionar por su referencia exacta ("InBio460 Pro Plus precio Colombia"), y hoy todas comparten el título genérico del layout.

**8. No hay `sitemap.xml` ni `robots.txt`.** Google no tiene mapa del sitio. En un catálogo con 13 fichas y 17 rutas de categoría, eso es indexación perdida.

**9. Faltan `not-found.tsx`, `error.tsx` y `loading.tsx`.** Un 404 o un fallo de Supabase muestran la pantalla por defecto de Next.js, que rompe por completo la identidad visual.

**10. Tres rutas del footer apuntan a `#`.** Contacto, Garantías, Envíos y Devoluciones. En un e-commerce, las políticas de envío y garantía no son opcionales: son lo que el comprador revisa antes de pagar, y en Colombia hay obligaciones legales de información al consumidor.

**11. El correo corporativo sigue siendo de relleno.** `contacto@taelco.com.co` está marcado con TODO en `contacto.ts`.

**12. Sin analítica.** No hay forma de saber qué categorías se visitan, dónde se abandona el embudo ni qué buscan los usuarios que no encuentran nada.

### 🟡 Menores

- Calidad desigual de las imágenes: algunas extraídas de datasheets a 300 dpi, otras de baja resolución, algunas con fondo blanco quemado y otras con fondo negro que desentona en las tarjetas.
- Sin pruebas automatizadas. Para un MVP de un desarrollador es defendible; a partir del checkout deja de serlo.
- El plan Free de Supabase pausa el proyecto tras una semana de inactividad.

### ✅ Lo que está genuinamente bien

- **La arquitectura de datos se adelantó al producto.** `requires_installation`, `price_at_purchase` y `variant_id` existían antes de necesitarse. Eso evita migraciones dolorosas más adelante.
- **Las fuentes únicas de verdad.** `categorias.ts` y `contacto.ts` convierten cambios que serían de veinte archivos en cambios de una línea.
- **La migración del carrito** (`version: 2` + `migrate`) es un detalle de nivel profesional que la mayoría de proyectos omite hasta que rompe la sesión de un usuario real.
- **El RLS de `subscribers`** protege la lista de correos de ser descargada desde el navegador. Es el tipo de error que suele descubrirse tarde.
- **Las fichas técnicas son mejores que las de la competencia.** Especificaciones completas del fabricante, manuales descargables, advertencias honestas (el FR1500S declara explícitamente que no funciona sin controlador). Eso es exactamente lo que el informe técnico marcaba como factor crítico de éxito.
- **Cero `any`** en 3.650 líneas de TypeScript.

---

## 7. Plan para cerrar la Fase 1

### Sprint C — Semana 3 (la que falta)

1. **Metadata dinámica en `/productos/[id]`** — 15 minutos, el mayor retorno de SEO del proyecto.
2. `sitemap.xml`, `robots.txt`, `not-found.tsx`, `error.tsx`.
3. **Validación de stock en el store de Zustand.**
4. Formulario de checkout → tabla `customers`.
5. Integración de Wompi o MercadoPago.
6. Webhook de confirmación: actualizar `orders.status` y descontar stock.
7. **Panel admin mínimo** con Supabase Auth: listado de órdenes y CRUD de productos. Esto elimina el SQL a mano.
8. Páginas de Garantías, Envíos y Devoluciones, y Contacto.
9. **Despliegue en Vercel** con las variables de entorno.
10. Analítica (Vercel Analytics o Google Analytics).

Al terminar el punto 9 y completar una transacción de prueba de punta a punta, **la Fase 1 queda cerrada** y corresponde el informe completo de cierre.

### Fase 2 — Servicios y Upsell
Detección de ciudad en el checkout → toggle de instalación profesional. Agendamiento de visita técnica. Pólizas de mantenimiento.

### Fase 3 — B2B
Portal de aliados con precios diferenciales. Facturación electrónica (Alegra o Siigo). Recordatorios automáticos de mantenimiento a los 6 y 12 meses.

---

## 8. Conclusión

El proyecto pasó de estar **detenido y sin respaldo** a tener una tienda completa, versionada en GitHub y con catálogo real. La calidad de lo construido es alta y las decisiones de arquitectura son sólidas.

Pero hay una asimetría que conviene nombrar: **la vitrina está terminada y la caja registradora no existe.** Todo el trabajo hecho es visible y demostrable, lo que da sensación de avance; el trabajo que falta es invisible pero es el que convierte el proyecto en un negocio.

El siguiente paso más valioso no es agregar más productos ni pulir más pantallas. Es **el checkout y el despliegue** — porque hasta que esos existan, esto es un catálogo muy bien hecho, no un e-commerce.
