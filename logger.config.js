/**
 * Configuración personalizada del logger de Next.js
 * Silencia los logs de compilación y peticiones HTTP
 */

// Override console methods para filtrar logs de Next.js
const originalLog = console.log;
const originalInfo = console.info;

// Patrones a silenciar
const silencePatterns = [
  /GET \/.*\d+ms/,
  /POST \/.*\d+ms/,
  /PUT \/.*\d+ms/,
  /DELETE \/.*\d+ms/,
  /PATCH \/.*\d+ms/,
  /compile:/,
  /proxy\.ts:/,
  /render:/,
  /\d+ms \(compile:/,
  /Local:.*http:\/\/localhost/,
  /Ready in/,
];

console.log = (...args) => {
  const message = args.join(' ');
  
  // Si el mensaje coincide con algún patrón, no lo muestres
  if (silencePatterns.some(pattern => pattern.test(message))) {
    return;
  }
  
  originalLog.apply(console, args);
};

console.info = (...args) => {
  const message = args.join(' ');
  
  if (silencePatterns.some(pattern => pattern.test(message))) {
    return;
  }
  
  originalInfo.apply(console, args);
};

export default {};
