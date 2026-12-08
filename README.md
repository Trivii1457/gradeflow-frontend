# GradeFlow: frontend

Interfaz web de GradeFlow, que califica código Python automáticamente. El docente crea cursos,
asignaciones, casos de prueba y rúbricas; el estudiante entrega código y recibe una nota de 0 a 5
con observaciones línea por línea.

## Desarrollo

Necesita Node 22.18 o superior y un backend (ver más abajo).

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # reglas de validación, errores y polling
npm run lint
npm run build
```

## Conexión con el backend

El navegador solo llama a `/api/v1` en el mismo origen y Next reenvía esas peticiones a la variable
`API_ORIGIN`. Si no está definida, usa `http://localhost:8080`.

```bash
# .env (no se versiona; se aplica en dev y en build)
API_ORIGIN=https://app-api-production-7496eef8.up.railway.app
```

Para desarrollar contra el backend local teniendo ese `.env`, crea `.env.development.local` con
`API_ORIGIN=http://localhost:8080`. El valor se fija al compilar: en la plataforma de despliegue,
define `API_ORIGIN` antes de `npm run build`.

**Al desplegar**, añade el dominio del frontend a `CORS_ALLOWED_ORIGINS` en el backend. Hace falta
aunque las peticiones pasen por Next, porque este reenvía la cabecera `Origin`. Si falta, iniciar
sesión y guardar responden 403.

## Estructura

- `app/lib`: cliente de la API, sesión, errores en español, reglas del backend y hooks de datos.
- `app/components`: piezas de interfaz compartidas.
- `app/docente`, `app/estudiante`: pantallas de cada rol; `app/login` y `app/registro`, el acceso.

Documentos: [guía de integración](docs/frontend-integration.md), [producto](PRODUCT.md) y
[diseño](DESIGN.md).
