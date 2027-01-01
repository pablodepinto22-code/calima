// Google Apps Script (script.google.com) con el que GitHub deja cada AAB firmado en tu Drive.
// Solo abre el hueco para un archivo .aab en la carpeta de abajo. No lee, ni cambia, ni borra nada.
// Cómo se pone en marcha: scripts/drive/LEEME.md
const CARPETA = 'PON_AQUI_EL_ID_DE_LA_CARPETA';

function doGet(e) {
  const nombre = String(e && e.parameter && e.parameter.nombre || '');
  if (!/^Rebufo-[\w.-]{1,60}\.aab$/.test(nombre)) return ContentService.createTextOutput('Nombre no válido');
  const r = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'X-Upload-Content-Type': 'application/octet-stream' },
    payload: JSON.stringify({ name: nombre, parents: [CARPETA] }),
  });
  const h = r.getHeaders();
  return ContentService.createTextOutput(h.Location || h.location || 'Drive responde ' + r.getResponseCode());
}

// Ejecútala una vez a mano para dar el permiso de Drive
function darPermiso() { Logger.log(DriveApp.getFolderById(CARPETA).getName()); }
// DriveApp.createFile() — esta línea hace que Google pida permiso para escribir, no la borres
