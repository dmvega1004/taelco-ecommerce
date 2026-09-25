# Guía de contenido para publicar proyectos — TAELCO

Este documento tiene dos usos:

1. **Para ti**, como referencia de qué datos pedirle al técnico y cómo debe quedar cada campo.
2. **Para un asistente de IA**: copia el bloque de la sección 1, pégalo junto con la descripción cruda del trabajo, y te devuelve el contenido listo para el formulario.

---

## 1. Prompt reutilizable

Copia todo lo que está dentro del bloque y pégalo seguido de la descripción del trabajo.

```
Actúa como redactor de contenido técnico-comercial para TAELCO, una empresa de
automatización de accesos y seguridad electrónica en Bucaramanga, Colombia.

Voy a darte la descripción cruda de un trabajo realizado. Devuélveme el contenido
listo para cargar en el portafolio del sitio web, con estos campos exactos:

TÍTULO
Entre 50 y 80 caracteres. Debe contener: qué se hizo + el equipo o sistema + el
municipio. Escrito como lo buscaría alguien en Google, no como un nombre interno.
Sin signos de admiración ni superlativos.
Ejemplo: "Mantenimiento preventivo de brazos electromecánicos BFT Phobos en Girón"

TIPO DE TRABAJO — elige exactamente uno:
· instalacion    — equipo nuevo puesto en funcionamiento
· mantenimiento  — intervención programada sobre equipo que funciona
· reparacion     — intervención sobre equipo o estructura dañada
· fabricacion    — construcción de estructura a la medida
· adecuacion     — modificación o mejora de una instalación existente

SECTOR — elige exactamente uno:
· conjunto_residencial · industria · comercio · institucion

MUNICIPIO
Bucaramanga, Floridablanca, Piedecuesta, Girón u otro.

FECHA
Formato DD/MM/AAAA. Si hubo varias visitas, usa la de la última intervención.

¿CUÁL ERA EL PROBLEMA?
Entre 40 y 70 palabras, en un solo párrafo. Describe qué había antes y por qué
no servía. Debe generar reconocimiento en quien tenga el mismo problema.
En mantenimientos preventivos no hay falla previa: explica el riesgo silencioso
que se estaba evitando.
NO empieces con "El cliente..." ni con "Se realizó...". Empieza por el hecho.

¿CÓMO SE RESOLVIÓ?
Entre 60 y 120 palabras, uno o dos párrafos. Describe la intervención en orden
cronológico y termina con el resultado verificado. Usa el vocabulario técnico
correcto del oficio, pero sin convertirlo en un manual.

EQUIPOS INSTALADOS
Una o dos frases. Marcas y referencias exactas de los equipos, más materiales
relevantes. Si no tienes la referencia exacta, escríbela entre corchetes para
que yo la confirme: [MODELO POR CONFIRMAR].

MARCAS
Solo de esta lista: ZKTeco · BFT · ACCESSMATIC · PPA · LiftMaster

REGLAS DE REDACCIÓN
· Español de Colombia, tono profesional y sobrio.
· Nada de superlativos vacíos: "excelente", "de la más alta calidad", "líderes".
· Nada de emojis ni signos de admiración.
· Prefiere el hecho concreto a la afirmación genérica. "Se reemplazaron los tubos
  fracturados y se aplicó anticorrosivo cromato de zinc" vale más que
  "se realizó un trabajo de alta calidad".
· No inventes datos que no estén en la descripción. Si falta algo importante,
  márcalo entre corchetes y dímelo al final.
· No menciones el nombre del cliente dentro de los textos: ese es un campo aparte
  con su propia autorización.

Al final, lista aparte:
· Qué datos faltan o quedaron en duda
· Qué fotos harían falta para que el proyecto se vea completo

DESCRIPCIÓN DEL TRABAJO:
[aquí pegas lo que te contó el técnico]
```

---

## 2. Campos del formulario

| Campo | Obligatorio | Nota |
|---|---|---|
| Título | Sí | Genera el slug y la URL. Es el que más pesa para SEO |
| Tipo de trabajo | Sí | Define el color de la insignia y el filtro del portafolio |
| Sector | No | Se usa para describir al cliente cuando no hay autorización |
| Municipio | No | Clave para búsquedas locales |
| Fecha | No | Ordena el portafolio |
| Nombre del cliente | No | Solo se publica si se marca la autorización |
| Autorización del cliente | — | **Sin marcar por defecto.** Márcala solo con permiso escrito |
| El problema | No | Muy recomendable: es lo que genera reconocimiento |
| La solución | No | Muy recomendable: es lo que demuestra competencia |
| Equipos instalados | No | Lo que lee el comprador técnico |
| Marcas | No | Enlaza el proyecto con la página de cada marca |
| Servicios | No | El proyecto aparece en "Proyectos relacionados" de cada servicio marcado. Puedes marcar varios |
| Portada | Sí | Sin ella la tarjeta se ve vacía en el portafolio |
| Antes | No | Cuando existe, es el elemento más persuasivo de la página |
| Galería | No | Entre 3 y 7 imágenes |
| Destacado | — | Aparece en la Home. Máximo 3 a la vez |
| Activo | — | Desmarcar lo oculta del sitio sin borrarlo |
| Orden | — | Menor número, aparece primero |

---

## 3. Requisitos de las fotos

**Portada** — obligatoria, horizontal, 1600 px de ancho, proporción 4:3.
Debe mostrar **el resultado terminado**, no el proceso ni una pieza suelta.
Recórtale el sello de fecha: esa foto tiene que verse como un producto acabado.

**Antes** — opcional pero muy valiosa. Horizontal, mismas medidas que la portada,
para que la comparación quede pareja. **Conserva el sello de fecha**: ahí demuestra
que el daño es real y anterior.

**Galería** — entre 3 y 7. Déjalas como salieron de la cámara, con su sello de
fecha. Pueden ser verticales: la galería tolera orientaciones mezcladas.
Ordénalas cronológicamente, que es como se cuenta el proceso.

**Cuidado con lo que sale en la foto.** Placas de vehículos, números de apartamento,
nombres del conjunto en la fachada, caras de residentes. Si el cliente no autorizó
ser nombrado, tampoco debería ser identificable en las imágenes.

**Nota técnica:** el sistema renombra cada archivo al subirlo, usando el slug del
proyecto. Tus nombres locales solo sirven para tu propio orden durante la carga.

---

## 4. Qué pedirle al técnico

Pásale esta lista tal cual después de cada trabajo:

1. ¿Qué había antes y qué no funcionaba?
2. ¿Qué se hizo, paso a paso?
3. ¿Qué equipos se instalaron o intervinieron? Marca y referencia exacta
4. ¿Dónde fue? Municipio
5. ¿Qué día se terminó?
6. ¿Podemos nombrar al cliente?
7. Fotos: **una horizontal del resultado terminado**, el antes si existe, y tres o
   cuatro del proceso

El punto 7 es el que más se olvida y el más difícil de recuperar después. Pídele
que tome la foto del resultado **antes de recoger las herramientas**.

---

## 5. Procedimiento de carga

1. Preparar las fotos (portada y antes en horizontal a 1600 px; galería tal cual)
2. Entrar a `/login` con un correo autorizado
3. Panel → **Proyectos** → **Nuevo proyecto**
4. Llenar los campos con el contenido generado
5. Subir las imágenes: portada, antes, galería
6. Marcar los **Servicios** a los que corresponde el trabajo
7. Marcar **Activo**. Marcar **Destacado** solo si merece estar en la Home
8. Guardar

El proyecto aparece de inmediato en el portafolio y en la página de cada servicio
marcado, sin necesidad de desplegar nada.

---

## 6. ¿Galería o Proyecto?

| Usa… | Cuando… | Ejemplo |
|---|---|---|
| **Galería** (Panel → Galería → Subir fotos) | Tienes fotos rápidas de un equipo o de un trabajo, sin una historia que contar | Tres fotos del tablero de motobombas que se armó esta semana |
| **Proyecto** (Panel → Proyectos) | El trabajo tiene un antes, un problema y una solución que vale la pena contar | La reconstrucción de un portón que un vehículo golpeó |

- Las fotos de la Galería se muestran en la página del servicio elegido, en la sección
  "Galería de trabajos". Una foto marcada como **portada** reemplaza la foto principal
  del servicio en su página y en su tarjeta de /servicios.
- Una foto de la Galería puede vincularse a un proyecto: en el visor aparece el enlace
  "Ver el proyecto completo".
- El mismo aviso vale para ambos: no subas fotos donde se vean placas de vehículos,
  caras de personas o el nombre del conjunto o la empresa sin autorización.
