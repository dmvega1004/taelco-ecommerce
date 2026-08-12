# Guía: cómo cargar un producto en TAELCO E-commerce

Procedimiento completo, usando la **Serie InBio Pro Plus** como ejemplo.
El orden importa: primero suben los archivos, después se ejecuta el SQL con las URLs que devuelve Supabase.

---

## Antes de empezar: qué implica el camino que elegiste

Escogiste **1 producto con selector de modelo** en lugar de 3 productos independientes. Es la decisión correcta desde la experiencia de usuario —el cliente ve "InBio Pro Plus" y elige su modelo, en vez de tres tarjetas casi idénticas— pero tiene un costo real que debes conocer:

| Impacto | Detalle |
|---|---|
| Base de datos | Tabla nueva `product_variants` + 4 columnas en `products` |
| Ficha de producto | Selector de modelo que recalcula precio, stock, SKU y specs en vivo |
| Carrito (Zustand) | `CartItem` debe identificarse por **variante**, no por producto. Hoy la clave es `product.id` — si no se cambia, añadir un InBio160 y luego un InBio460 sumaría cantidad al mismo ítem en vez de crear dos líneas |
| Checkout (Sprint C) | `order_items` necesita `variant_id` para saber qué modelo se vendió |
| Panel admin (Sprint C) | Gestionar stock por variante, no por producto |

La migración SQL ya deja lista la base de datos y el `variant_id` en `order_items`. El trabajo de frontend está en el Prompt B más abajo.

---

## PASO 1 — Crear el bucket de documentos

Las imágenes ya tienen el bucket `productos`. Los PDF necesitan el suyo.

1. Supabase → **Storage** → botón verde **New bucket**
2. Nombre: `documentos` (minúsculas, sin tildes)
3. Activa **Public bucket** ← crítico, si no los PDF quedan bloqueados
4. **Save**

---

## PASO 2 — Ejecutar la migración de esquema

Supabase → **SQL Editor** → **New query** → pega el contenido de:

```
docs/sql/01-migracion-variantes-subcategorias-documentos.sql
```

**Run**. Se ejecuta **una sola vez** en la vida del proyecto. Añade:

- `subcategory`, `documents`, `brand`, `has_variants` en `products`
- La tabla `product_variants` con RLS de lectura pública
- `variant_id` en `order_items`
- Normaliza los 2 productos que ya tenías (les asigna marca y subcategoría)

Al final verás la lista de columnas de `products` — confirma que aparecen las cuatro nuevas.

---

## PASO 3 — Subir las imágenes

Supabase → **Storage** → bucket `productos` → **Upload files**.

Recuerda la estrategia visual del proyecto: **dos tipos de foto**.

| Tipo | Uso | Cómo debe ser |
|---|---|---|
| **Foto limpia** | `image_url` — tarjeta del catálogo y carrito | Fondo blanco o transparente, producto centrado, PNG |
| **Fotos de contexto** | `gallery_urls` — galería de la ficha | El panel instalado en un tablero, cableado real, la interfaz de ZKBio CVSecurity |

Para este panel, sugiero mínimo 3: el equipo solo sobre blanco, el panel montado en carril DIN, y un diagrama o captura del software.

**Nombra los archivos con sentido** antes de subirlos — `inbio-pro-plus-principal.png`, no `IMG_4821.png`. Cuando tengas 200 productos lo vas a agradecer.

Después de subir cada archivo: clic en los **tres puntitos (⋯)** → **Get URL** → guarda ese enlace en un bloc de notas.

---

## PASO 4 — Subir los PDF

Mismo procedimiento, bucket `documentos`:

| Archivo | Tipo | Peso |
|---|---|---|
| `inBio-Pro-Plus_Datasheet_20250819.pdf` | Ficha técnica | 2.6 MB · 4 págs |
| `ZK_InBio-Pro-Plus-Series_-Quick-Start-Guide_20250814.pdf` | Guía rápida | 7.2 MB · 21 págs |
| `ZK_InBio-Pro-Plus-Series_User-Manual_20241112.pdf` | Manual de usuario | 7.5 MB · 80 págs |

**Get URL** de cada uno y guárdalas también.

> Estos manuales son exactamente lo que tu informe técnico marca como factor crítico: *"los compradores de este nicho buscan especificaciones exactas… de ser posible incluir los manuales en PDF"*. El instalador que llega buscando compatibilidad los descarga antes de comprar.

---

## PASO 5 — Completar y ejecutar el SQL del producto

Abre `docs/sql/02-producto-inbio-pro-plus.sql` y reemplaza los marcadores `<<<`:

| Marcador | Qué poner |
|---|---|
| `<<< URL_IMAGEN_PRINCIPAL` | URL de la foto limpia |
| `<<< URL_IMAGEN_2` y `_3` | URLs de las fotos de contexto |
| `<<< URL_PDF_DATASHEET` / `_QUICKSTART` / `_MANUAL` | URLs de los tres PDF |
| `<<< PRECIO` (×4) | Precio del 160, 260 y 460 + el "desde" del producto |
| `<<< STOCK` (×3) | Unidades disponibles de cada modelo |

**Formato del precio: sin puntos, sin comas, sin símbolo.** `2450000`, nunca `$2.450.000`.

El "desde" del producto debe ser el **precio del modelo más barato** (el 160). Es lo que se muestra en la tarjeta del catálogo.

Pega todo en el SQL Editor y **Run**. La consulta final te muestra el producto con sus 3 variantes — verifica que los precios quedaron correctos.

---

## Cómo se reparten las especificaciones

Esta es la parte que más confunde, así que queda explícita:

**En `products.specifications`** van las specs **compartidas** por los 3 modelos: sistema operativo, hardware, capacidades de usuarios/huellas/rostros, algoritmos, FAR/FRR, alimentación, temperatura, certificaciones.

**En `product_variants.specifications`** (JSONB) van solo las que **cambian** entre modelos: puntos de acceso, capacidad de lectores, entradas, salidas, comunicación Wiegand, dimensiones y pesos.

Así, cuando el usuario cambia de modelo en la ficha, solo se refresca la tabla pequeña y no se duplica información. Si mañana ZKTeco corrige un dato compartido, lo cambias en un solo lugar.

---

## Las 6 subcategorías de Control de Acceso

Estas son las que pediste para el submenú:

| Etiqueta del menú | slug (URL) | Valor en `subcategory` |
|---|---|---|
| Paneles de Acceso | `paneles-de-acceso` | `Paneles de Acceso` |
| Multibiométrico | `multibiometrico` | `Multibiométrico` |
| Reconocimiento Facial | `reconocimiento-facial` | `Reconocimiento Facial` |
| Lectores de Huella | `huella` | `Huella` |
| Terminales Biométricos | `biometrico` | `Biométrico` |
| Lectores RFID | `rfid` | `RFID` |

> **Una observación:** "Multibiométrico" y "Biométrico" se solapan conceptualmente — un lector multibiométrico *es* un biométrico. Un cliente que busque un lector de huella no va a saber si mirar en "Huella", en "Biométrico" o en "Multibiométrico". Considera fusionar "Biométrico" dentro de "Multibiométrico", o renombrar uno de los dos a algo más específico (por ejemplo "Terminales de Asistencia"). Te lo dejo montado como lo pediste; ajustarlo después es cambiar una línea en `categorias.ts`.

---

## Para el siguiente producto

Una vez cargado el InBio, el procedimiento se repite igual pero más corto:

1. Subir imágenes al bucket `productos` → copiar URLs
2. Subir PDFs al bucket `documentos` → copiar URLs
3. Duplicar `02-producto-inbio-pro-plus.sql`, cambiar los datos, ejecutar

**Si el producto NO tiene variantes** (la mayoría), es mucho más simple: un `INSERT` plano en `products` con `has_variants = false`, sin el bloque de `product_variants`.

Cuando llegue el panel admin en el Sprint C, esto se hará por formulario y no volverás a escribir SQL.
