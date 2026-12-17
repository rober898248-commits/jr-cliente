# Frontend — Gestión de Clientes (React + Vite + TypeScript + Tailwind CSS)

Interfaz web para el sistema de gestión de clientes con autenticación y control por roles (`ADMIN` y `USER`).

## Requisitos
- Node.js 20+
- Tener el proyecto `backend/` corriendo en `http://localhost:3000` (o la URL configurada en `.env`)

## 1. Variables de entorno
Asegúrate de tener el archivo `.env` en esta carpeta (puedes basarte en `.env.example`):

```env
VITE_API_URL=http://localhost:3000/api
```

## 2. Instalación
```powershell
npm install
```

## 3. Levantar la aplicación en desarrollo
```powershell
npm run dev
```
La aplicación quedará disponible en `http://localhost:5173`.

## 4. Build de producción
```powershell
npm run build
```
Los archivos compilados se generan en la carpeta `dist/`.

## Funcionalidades
- **Inicio de sesión y registro** con JWT.
- **Control por roles:**
  - `ADMIN`: puede ver, buscar por nombre, registrar nuevos clientes, editarlos y eliminarlos (con validaciones en `nombre`, `correo` y `celular`).
  - `USER`: puede ver y buscar clientes por nombre en modo solo lectura.

## Despliegue en AWS Amplify
1. Conecta el repositorio en AWS Amplify indicando `frontend` como directorio raíz.
2. Configura la variable de entorno en Amplify:
   - `VITE_API_URL` apuntando a `<URL_DEL_BACKEND>/api`
