// Configuración del control de acceso · Ceremonia de Transición.
// 1) Pega aquí la URL de TU Apps Script publicado como aplicación web (termina en /exec).
//    (También se puede cambiar desde la pestaña "Yo" de la página; queda guardada en el teléfono.)
// 2) Completa la fecha y el lugar: aparecen en las invitaciones, los correos y la vista previa.
// 3) Pon las fotos de los cursos en la carpeta "fotos": 8A.jpg y 8B.jpg (o cambia las rutas aquí).
window.CONFIG = {
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbySuOMw0pqHpd1QiV_XB560a_eQArp34JtW-DtihJ3bhPKzxO43vzaFasGjoyUwNm1_/exec",
  EV: {
    nombre: "Transición 2026",
    largo: "Ceremonia de Transición de 8° Básico a 1° Medio",
    fecha: "FECHA POR DEFINIR",        // ej.: "Viernes 18 de diciembre · 10:30 horas"
    lugar: "LUGAR POR DEFINIR"          // ej.: "Teatro Bío Bío · Avda. Cardenal Raúl Silva Henríquez 477, Concepción"
  },
  FOTOS: { A: "fotos/8A.jpg", B: "fotos/8B.jpg" },
  CAPACIDAD_POR_ALUMNO: 5
};