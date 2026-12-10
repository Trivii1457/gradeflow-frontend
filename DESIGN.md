# Design

Mundo visual comprometido para GradeFlow. Fuente: brief del usuario (fusión de la
eficiencia de LeetCode con la estética "Hermes Agent"). Este documento manda sobre el
gusto propio; cualquier trabajo futuro lo preserva salvo que el usuario lo cambie.

## Modo

**Operate.** El usuario viene a completar una tarea: el estudiante, escribir Python,
enviarlo y leer su reporte; el docente, preparar asignaciones y revisar entregas. La escanabilidad, la consistencia y la legibilidad en
sesiones largas mandan sobre la expresión. La marca vive en los detalles precisos
(acento naranja, hairlines, terminal), no en la decoración.

## Visión

Modo oscuro nativo, brutalista-minimalista. Contrastes fuertes entre fondos casi
negros y acentos cálidos tecnológicos. Sin sombras blandas, sin gradientes, sin
esquinas muy redondeadas. Formas planas, hairlines de 1px que delimitan las áreas de
trabajo, y un acento naranja vibrante tipo IA para la acción y los estados activos.

## Tokens de color

Definidos en `app/globals.css` vía `@theme` (Tailwind v4). Utilidades entre paréntesis.

| Rol | Hex | Token / utilidad |
|---|---|---|
| Base / body | `#09090B` | `--color-base` (`bg-base`) |
| Superficie / paneles | `#18181B` | `--color-surface` (`bg-surface`) |
| Superficie activa / hover | `#27272A` | `--color-surface2` (`bg-surface2`) |
| Línea / borde | `#27272A` | `--color-line` (`border-line`) |
| Borde de campos | `#71717A` | `--color-field` (`border-field`) |
| Números de línea, separadores | `#52525B` | `--color-gutter` (`text-gutter`) |
| Texto primario | `#FAFAFA` | `--color-primary` (`text-primary`) |
| Texto secundario | `#A1A1AA` | `--color-secondary` (`text-secondary`) |
| Acento Hermes | `#F97316` | `--color-accent` (`bg-accent` / `text-accent`) |
| Acento hover | `#EA580C` | `--color-accent-hover` |
| Éxito (`GRADED`, caso que pasa) | `#10B981` | `--color-ok` |
| Aviso (código del estudiante, datos por corregir) | `#F59E0B` | `--color-warn` |
| Fallo del sistema (`FAILED`, red) | `#EF4444` | `--color-err` |

**Ámbar y rojo no son intercambiables.** La verdad de producto (PRODUCT.md) exige separar
lo que depende del código de lo que falla en el sistema. Un caso que no pasa, un
traceback o un campo por corregir van en ámbar; el rojo se reserva para `FAILED` y los
errores de red o del servidor. `RETRYING` es ámbar: hubo un problema, pero sigue en curso.

## Accesibilidad — desviación consciente del brief

El brief fija el botón primario con fondo `#F97316` y texto `#FAFAFA`. Blanco sobre ese
naranja da ~2.5:1 y falla el mínimo de legibilidad. Se conserva el fondo naranja vibrante
(la intención del brief) pero **la etiqueta del botón primario es oscura** (`#09090B`,
~6:1). Todo lo demás cumple ≥4.5:1 para texto de cuerpo.

Los campos usan `border-field` en lugar de `border-line`: el borde es lo único que los
delimita y `line` no alcanza 3:1. El editor captura Tab para indentar; Esc y luego Tab
salen de él. Con `prefers-reduced-motion` no hay animaciones.

## Tipografía

- **UI / texto general:** Geist Sans (`--font-sans`), ya cargada en `app/layout.tsx`.
  Limpia, geométrica, legible en tamaños pequeños.
- **Código y terminal:** Geist Mono (`--font-mono`). Alineación perfecta, estética
  terminal. Usada en el editor, la consola, badges de estado, ids y breadcrumbs.

## Forma y profundidad

- `border-radius`: 0–6px. `rounded` (4px) por defecto; nunca pills blandos salvo el
  punto de estado y el thumb del scrollbar.
- `borders`: `1px solid var(--color-line)` de forma intensiva para delinear áreas.
- `box-shadow`: evitar. La jerarquía viene del color de superficie y los bordes, no de
  sombras. Sin halos de color sin desplazamiento.
- Sin gradientes, sin glass decorativo, sin texto con gradiente.

## Superficies del navegador (tematizadas)

- **Selección de texto:** tinte de acento (`color-mix` con `--color-accent`).
- **Caret:** color de acento en editor e inputs.
- **Focus ring:** `outline` de 2px en acento con offset.
- **Scrollbars:** finos, track transparente, thumb `#27272A` redondeado.

## Layout — espacio de trabajo (estilo LeetCode, 100vh)

Lo usan el editor del estudiante y el detalle de una entrega (ambos roles).

- **Header** (`min-h-14`): fondo base, borde inferior 1px. Izquierda: logo mono con marca
  en SVG. Centro: ruta de navegación con enlaces. Derecha: acción principal de la pantalla
  (Enviar), nombre y cerrar sesión.
- **Split horizontal** (arrastrable o con flechas, divisor naranja al usarlo). Por debajo de
  768px los paneles se apilan y la página tiene un solo scroll.
  - **Editor:** a la izquierda, pestañas `Enunciado` / `Mis entregas` con subrayado naranja;
    a la derecha, pestañas de archivos, ruta editable, carga desde disco y textarea mono con
    gutter. Los problemas de validación salen en una franja bajo el código.
  - **Entrega:** a la izquierda, el ciclo En cola, Evaluando, Evaluada y después el reporte
    (nota, pruebas, rúbrica); a la derecha, el código entregado con cada observación de la IA
    **bajo la línea a la que apunta**. Es la pieza distintiva del producto y por eso también
    aparece, como ejemplo, junto a los formularios de acceso.

## Página de venta (`/`)

La única pantalla sin sesión que no es un formulario. Mismo sistema: fondo base, hairlines,
acento naranja solo en el botón principal y en los números de los pasos.

- **Portada a pantalla completa** con un campo de luz tramado (`Dither`: Bayer 4×4, cuatro grises,
  rejilla de 1 px, 20 fps, quieto con movimiento reducido) y un titular Geist Mono ligero en
  mayúsculas, en tres líneas escalonadas de distinto gris. Una sola entrada animada (`.rise`).
- **Navegación** que al bajar se recoge en una píldora flotante centrada.
- **Ilustraciones de líneas** de 1 px en marcos cuadrados para los pasos; el único trazo naranja
  es la observación del reporte.
- Encabezados de sección en Geist Mono grande, sin mayúsculas.
- El reporte anotado sigue siendo la pieza central: muestra el producto en lugar de describirlo.

El panel lateral del acceso usa el mismo campo tramado y un titular escalonado, con el reporte
de ejemplo flotando encima. Planes desde la API, precios desde `app/lib/plans.ts` («Consúltanos» mientras
falten).

## Layout — páginas de lectura y gestión

Columna de `max-w-4xl` con título, acción principal a la derecha y listas delimitadas por
hairlines. Cursos, asignaciones y configuración usan listas; las entregas, una tabla.
Los formularios se abren en la propia página, sin modales; las acciones que no se deshacen
solas (generar otro código, suspender) piden confirmación en un aviso ámbar en línea.
`ADMIN` y propietario navegan sus secciones con una fila de enlaces bajo la cabecera.

Toda pantalla pinta tres estados: cargando (esqueleto), vacío (recuadro discontinuo que dice
qué hacer) y error (mensaje propio en español con su salida).

## Componentes clave

- **Button / ButtonLink:** `primary` (naranja, etiqueta oscura), `secondary` (transparente,
  borde `line`, hover `surface2`), `ghost` (solo texto que se ilumina). `rounded` 4px, `h-8`.
- **StatusBadge / Tag:** etiqueta mono con tinte según tono (run/ok/warn/err/neutral).
- **`ui.tsx`:** Field, Notice, Empty, Skeleton, Pending, Page, Title, Tabs, Output, CopyCode.
- **CodeView:** visor de archivos con anotaciones. **ReportPane:** nota, casos y rúbrica.
- **Iconos:** SVG dibujados a mano, trazo 1.5, `currentColor` (sin emoji ni glyphs).

## Verdad del backend

La UI no inventa afordancias. No existen: ejecutar sin entregar, editar o borrar cursos y
asignaciones, lista de estudiantes del curso, corrección manual de la nota, otros lenguajes,
recuperación de contraseña, pagos en línea, altas o bajas de miembros, ni cambiar el nombre
o el slug de una organización
(`docs/frontend-integration.md` §10).
