# Design

Mundo visual comprometido para GradeFlow. Fuente: brief del usuario (fusión de la
eficiencia de LeetCode con la estética "Hermes Agent"). Este documento manda sobre el
gusto propio; cualquier trabajo futuro lo preserva salvo que el usuario lo cambie.

## Modo

**Operate.** El usuario (un estudiante) viene a completar una tarea: escribir Python,
enviarlo y leer el veredicto. La escanabilidad, la consistencia y la legibilidad en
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
| Texto primario | `#FAFAFA` | `--color-primary` (`text-primary`) |
| Texto secundario | `#A1A1AA` | `--color-secondary` (`text-secondary`) |
| Acento Hermes | `#F97316` | `--color-accent` (`bg-accent` / `text-accent`) |
| Acento hover | `#EA580C` | `--color-accent-hover` |
| Éxito (COMPILED) | `#10B981` | `--color-ok` |
| Aviso (COMPILE_ERROR) | `#F59E0B` | `--color-warn` |
| Error/fallo (FAILED, red) | `#EF4444` | `--color-err` |

Números de línea del editor: `#52525B` (gutter decorativo, no texto de cuerpo).

**Tres estados, no dos.** El brief solo nombra success/error, pero la verdad de
producto (PRODUCT.md) exige distinguir tres resultados: `COMPILED` verde, `COMPILE_ERROR`
ámbar (es el código del estudiante, no un fallo), `FAILED` rojo (fallo del sistema). Por
eso se añade el token ámbar `--color-warn`.

## Accesibilidad — desviación consciente del brief

El brief fija el botón primario con fondo `#F97316` y texto `#FAFAFA`. Blanco sobre ese
naranja da ~2.5:1 y falla el mínimo de legibilidad. Se conserva el fondo naranja vibrante
(la intención del brief) pero **la etiqueta del botón primario es oscura** (`#09090B`,
~6:1). Todo lo demás cumple ≥4.5:1 para texto de cuerpo.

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

## Layout — pantalla principal (estilo LeetCode, 100vh)

- **Header** (`h-14`): fondo base, borde inferior 1px. Izquierda: logo mono con marca
  dibujada en SVG. Centro: breadcrumb (`Asignación demo · Python`). Derecha: enlace a
  Entregas + botones Ejecutar (secundario) y Enviar (primario naranja).
- **Split horizontal** (arrastrable, resizer naranja al hover/drag):
  - **Panel izquierdo (~40%):** enunciado de la asignación demo. Pestañas con subrayado
    grueso naranja en la activa (`Enunciado` / `Estados`). Bloques de código en
    `surface2` mono.
  - **Panel derecho**, split vertical:
    - **Editor (~68%):** barra con selector de lenguaje (Python, única en Fase 1) y
      reset; textarea mono con gutter de números de línea y scroll sincronizado.
    - **Consola (~32%):** fondo base (terminal). Pestañas `Resultado` / `Salida`.
      Muestra el ciclo En cola → Ejecutando → veredicto con colores de estado.

## Layout — pantalla de entregas (`/entregas`)

Lista del historial de envíos de la sesión (persistido en `localStorage`; Fase 1 no
tiene endpoint para listar entregas). Cada fila es un `<details>` nativo: resumen con
badge de estado + id corto + tiempo relativo; al abrir, el código enviado y copiar id.
Estado vacío claro cuando no hay entregas.

## Componentes clave

- **Botón** (`app/components/Button.tsx`): `primary` (naranja, etiqueta oscura),
  `secondary` (transparente, borde `line`, hover `surface2`), `ghost` (solo texto que se
  ilumina). `rounded` 4px, `h-8`, transición de color.
- **StatusBadge:** punto + etiqueta mono, tinte según estado (run/ok/warn/err).
- **Split:** divisor por pointer events, 6px, base que vira a acento en hover/drag.
- **Iconos:** SVG dibujados a mano, trazo 1.5, `currentColor` (sin emoji ni glyphs).

## Mapa a la verdad de Fase 1

El layout es de LeetCode pero el backend de Fase 1 solo: recibe un `sourceCode` Python
contra la asignación demo fija y devuelve `COMPILED` / `COMPILE_ERROR` / `FAILED` tras
polling. No existen: lista de problemas, soluciones, discusión, casos de prueba por API,
otros lenguajes, auth ni perfil. La UI no inventa esas afordancias. "Ejecutar" y
"Enviar" llaman al mismo endpoint; la diferencia es local: "Enviar" guarda la entrega en
el historial, "Ejecutar" es una prueba que no se guarda.
