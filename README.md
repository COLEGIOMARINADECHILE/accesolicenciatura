# Ceremonias e invitaciones · Colegio Marina de Chile

## Publicar esta versión

1. Crea una hoja de cálculo de Google para esta aplicación. En Extensiones → Apps Script, copia el contenido de Code.gs de la carpeta hermana 2_APPS_SCRIPT. Activa la visualización del manifiesto en la configuración del proyecto y copia appsscript.json.
2. Guarda y recarga la hoja. En el menú Control Transición ejecuta Preparar hojas y luego Definir PIN de operadores. Esa PIN da acceso de administrador. Los funcionarios usan su propia PIN del panel.
3. En Apps Script configura URL_PAGINA con la dirección de tu nuevo sitio para los correos del equipo. Implementa como aplicación web, ejecutada por el propietario y con acceso para cualquier usuario. Copia la URL terminada en /exec a APPS_SCRIPT_URL en docs/config.js.
4. Sube el contenido de 1_GITHUB a un repositorio nuevo. En Settings → Pages elige Deploy from a branch y la carpeta /docs. Abre la dirección publicada, ingresa con la PIN y ve a Admin → Eventos e invitaciones. También puedes abrir eventos.html directamente.

## Operar un evento

- Crea una ceremonia, indica su tipo, fecha, hora y lugar y guarda. Puedes volver a editar esos datos. Vuelve a imprimir si cambia la convocatoria.
- En Crear invitaciones pega una línea por estudiante con código y nombre separados por punto y coma. Cada código identifica a un estudiante dentro del evento. Define cuántas invitaciones emitir y genera el lote. Puedes agregar estudiantes en lotes posteriores.
- Imprimir invitaciones / PDF abre la impresión del navegador con los códigos QR del evento. Selecciona A4 o Guardar como PDF.
- En la puerta, abre Control de ingreso de otros eventos desde Escanear. Selecciona la ceremonia y usa Leer QR o escribe el código. Se requiere conexión para validar. El perfil Orden puede consultar, y los perfiles Acceso y Administrador registran ingresos.
- En Asistencia del evento, Actualizar consulta los registros de todos los equipos. El promedio divide los ingresos únicos por el número de estudiantes con invitaciones emitidas en ese evento. La tabla muestra también los ceros.
- Cada nueva ceremonia crea su propia pestaña Ceremonia_… en la hoja de cálculo. La página de eventos muestra las ceremonias creadas en este módulo. El panel anterior conserva sus propias listas y registros.
