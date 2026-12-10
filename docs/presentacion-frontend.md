# GradeFlow · Frontend

Calificación automática de tareas de Python, vista desde la interfaz.

- **Next.js 16 · React 19 · Tailwind v4 · TypeScript**, sin librerías extra.
- Dos piezas en un mismo proyecto: la **página pública de venta** (`/`) y la **app de trabajo**.
- El navegador solo habla con `/api/v1` en su propio origen; Next reenvía al backend (`API_ORIGIN`).
- Diseño oscuro y sobrio: líneas de 1 px, Geist Sans/Mono, naranja solo para la acción principal.

---

## Quién usa qué

| Rol | Entra por | Qué hace |
|---|---|---|
| Administrador | `/registro-organizacion` | Crea la organización, reparte el enlace de acceso y el código de docentes, ve miembros y pide plan |
| Docente | `/o/{slug}/registro` | Crea cursos, tareas, casos de prueba y rúbrica; revisa y reencola entregas |
| Estudiante | `/o/{slug}/registro` | Se une con el código del curso, entrega sus `.py` y lee su reporte |
| Propietario | `/plataforma/login` | Ve todas las organizaciones, aplica planes, suspende o reactiva |

Login: correo y contraseña. La organización solo se pide si ese correo existe en varias.

---

## El flujo principal

1. **Alta:** la organización se registra y su administrador comparte `/o/{slug}/login`.
2. **Preparación:** el docente crea el curso, comparte el código y configura la tarea.
3. **Entrega:** el estudiante escribe o sube sus archivos y pulsa *Enviar* (la API responde `202`).
4. **Seguimiento:** la pantalla consulta el estado cada 2 s, luego cada 5 s:
   `En cola → Evaluando → Evaluada` (o `La evaluación falló`).
5. **Reporte:** nota de 0 a 5, casos que pasó, puntaje por criterio y cada comentario de la IA
   **bajo la línea de código** a la que se refiere. El docente ve todas las entregas.

---

## Lo que cuida la interfaz

- **Nunca pierde trabajo:** borradores que sobreviven a recargar, a una sesión vencida y a un 409.
- **Distingue el origen del problema:** ámbar si es el código del estudiante, rojo solo si falla el sistema.
- **No inventa funciones:** solo muestra lo que la API permite; errores traducidos al español.
- **Calidad verificada:** pruebas de reglas, lint, tipos y build en GitHub Actions, más un recorrido
  de 19 pasos en navegador contra un simulador de la API.
