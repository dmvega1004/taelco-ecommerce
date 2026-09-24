# Guía: cómo cargar y mantener productos en TAELCO E-commerce

Desde la migración 13 los productos se crean, editan y ocultan en el **panel admin → Productos** (`/admin/productos`). No hace falta escribir SQL ni subir archivos a mano en Supabase: el formulario sube las fotos y los PDF y guarda todo en la base.

Los cambios se ven en la tienda **de inmediato**: al guardar, activar u ocultar, el panel refresca las páginas del sitio sin esperar los 5 minutos de caché.

---

## Requisito único: migración 13

Antes de usar el módulo por primera vez, ejecuta en Supabase → **SQL Editor** → **New query** el contenido de:

```
docs/sql/13-productos-panel.sql
```

Añade `updated_at` y `sku` a `products`, `updated_at` a `product_variants`, sus triggers y los límites de tamaño y tipo de los buckets (fotos hasta 5 MB, PDF hasta 20 MB). Es idempotente: ejecutarla dos veces no rompe nada. La consulta final muestra las columnas, los triggers y los límites.

---

## Crear un producto

**Productos → Nuevo producto.** El formulario tiene estas secciones:

| Sección | Qué va |
|---|---|
| Información básica | Nombre (obligatorio), descripción corta (máx. 200 caracteres: aparece en tarjetas y en Google) y descripción larga |
| Clasificación | Subcategoría (la categoría se deduce sola), marca y la casilla **Es un kit** (el producto aparece también en Kits) |
| Modalidad de venta | **Venta directa** o **Solo cotización**. En cotización el precio es opcional y se guarda 0 |
| Precio e inventario | Sin modelos: precio en pesos enteros, stock y SKU. Con **Tiene varios modelos**: una fila por modelo (ver abajo) |
| Imágenes | Principal (obligatoria) y galería. Las flechas ordenan la galería y la estrella convierte una foto en la principal |
| Contenido técnico | Especificaciones, características, qué incluye y tecnologías. **Una línea por ítem**; las especificaciones en formato `Clave: valor` |
| Documentos | PDF con nombre, tipo (Ficha técnica, Manual, Guía rápida, Garantía, Certificado, Otro) y páginas. El peso se calcula solo |
| Publicación | Activo / oculto |

**Formato del precio:** pesos enteros. Puedes escribir `2450000` o `2.450.000`; nunca decimales.

### Fotos

Dos tipos, como hasta ahora:

| Tipo | Dónde | Cómo debe ser |
|---|---|---|
| Foto limpia | Imagen principal: tarjeta del catálogo y carrito | Fondo blanco o transparente, producto centrado |
| Fotos de contexto | Galería de la ficha | El equipo instalado, el cableado real, la interfaz del software |

JPG, PNG o WEBP de hasta 5 MB. Los archivos se guardan como `productos/{nombre-del-producto}/{nombre-del-producto}-{fecha}.jpg`, así que no hace falta renombrarlos antes.

Quitar una foto del formulario **no la borra del almacenamiento**: la misma foto puede estar en el producto y en uno de sus modelos.

### Productos con varios modelos

Marca **Tiene varios modelos** y agrega una fila por modelo: nombre, SKU, precio, stock, foto opcional, orden, activo y sus especificaciones propias.

- El producto toma como precio el **menor** de los modelos activos (el "Desde" de la tarjeta) y como stock la **suma** de todos.
- Debe haber al menos un modelo activo, y el SKU no se puede repetir dentro del producto.
- **Un modelo guardado no se elimina**, porque puede tener pedidos: se desmarca como activo. Solo las filas nuevas que aún no se han guardado se pueden quitar.
- Si desmarcas **Tiene varios modelos**, los modelos guardados se desactivan (no se borran) y el producto vuelve a usar su propio precio y stock.

**Cómo se reparten las especificaciones:** en *Contenido técnico → Especificaciones* van las **compartidas** por todos los modelos (sistema operativo, capacidades, alimentación, certificaciones). En cada modelo van solo las que **cambian** (puntos de acceso, entradas, salidas, dimensiones, pesos). Así, al cambiar de modelo en la ficha solo se refresca la tabla pequeña y un dato compartido se corrige en un solo lugar.

---

## Mantener el catálogo

Desde la lista de productos:

- **Buscar** por nombre o SKU (también encuentra el SKU de los modelos).
- **Filtrar** por categoría, marca, estado y stock (*Stock bajo* = 2 unidades o menos; *Agotados* = 0). Los productos solo cotización no cuentan para las alertas de stock.
- **Stock en línea:** en productos sin modelos, cambia el número y pulsa ✓. Con modelos, el stock se edita en la ficha.
- **Ocultar / Activar** con el ojo. Un producto oculto no aparece en la tienda y su ficha da 404, pero sus pedidos se conservan. **No hay botón de eliminar**: los pedidos antiguos apuntan al producto.
- **Duplicar** crea una copia oculta con sus modelos y sin SKU, lista para ajustar y activar.
- La insignia **Revisar clasificación** marca productos cuya marca no está en la lista de marcas del sitio o cuya subcategoría no existe en el menú. Ábrelos y elige los valores correctos.

El **Resumen** del panel muestra cuántos productos activos tienen stock bajo y enlaza a ese filtro.

---

## Subcategorías y categoría que se guarda

La subcategoría decide en qué parte del menú aparece el producto; la categoría se guarda automáticamente según esta tabla (definida en `src/lib/categorias.ts`):

| Menú | Subcategoría | `category` que se guarda |
|---|---|---|
| Motores | Barreras Vehiculares (Talanqueras) | Barreras Vehiculares |
| Motores | Motores para Portones Corredizos / Batientes / Seccionados | Motores |
| Acceso Peatonal | Torniquetes de Trípode / de Cuerpo Entero | Torniquetes |
| Acceso Peatonal | Puertas Peatonales Automáticas | Puertas Automáticas |
| Control de Acceso | Paneles de Acceso, Multibiométrico, Reconocimiento Facial, Lectores de Huella, Terminales Biométricos, Lectores RFID | Control de Acceso |

Kits no tiene subcategorías propias: un kit se clasifica en su subcategoría real (por ejemplo, Motores para Portones Corredizos) y además marca **Es un kit**.

Agregar una subcategoría o una marca nueva sigue siendo un cambio de código en `src/lib/categorias.ts` o `src/lib/marcas.ts`.

---

## Historial: cargas por SQL

Los primeros productos se cargaron con scripts SQL (`docs/sql/02` a `06`) y subiendo los archivos a mano a los buckets `productos` y `documentos`. **Ese procedimiento ya no se usa**: los scripts quedan como historial de cómo se creó el catálogo inicial. Para cualquier cambio, usa el panel.
