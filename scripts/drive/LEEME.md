# Cada AAB firmado, a tu Drive

El proceso `.github/workflows/android-aab.yml` sube el AAB a Drive si existe el secreto `DRIVE_SUBIDA_URL`. Sin él, se salta ese paso y el AAB queda solo en GitHub.

1. En script.google.com, crea un proyecto nuevo y pega `subir-aab.gs`. Cambia `CARPETA` por el identificador de la carpeta: lo que va detrás de `folders/` en su dirección.
2. En **Servicios**, añade **Drive API**.
3. Ejecuta `darPermiso` y acepta con tu cuenta.
4. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: tú. Acceso: cualquier usuario. Copia la dirección que termina en `/exec`.
5. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**. Nombre `DRIVE_SUBIDA_URL`, valor la dirección.

Quien tenga esa dirección puede dejar archivos en la carpeta, así que no la publiques: este repositorio es público.
