/**
 * Sistema de Logging Optimizado para Producción
 * 
 * Uso:
 * import logger from '@/lib/logger';
 * logger.debug('Mensaje de debug', { datos: 'adicionales' });
 * logger.info('Operación exitosa');
 * logger.warn('Advertencia');
 * logger.error('Error crítico', error);
 */

const isDevelopment = process.env.NODE_ENV === 'development';
const isVerbose = process.env.VERBOSE_LOGS === 'true';
const isProduction = process.env.NODE_ENV === 'production';

const SENSITIVE_KEYS = new Set([
  'password',
  'pass',
  'token',
  'access_token',
  'refresh_token',
  'authorization',
  'cookie',
  'set-cookie',
  'api_key',
  'apikey',
  'secret',
  'client_secret',
  'supabase_service_role_key',
  'clerk_secret_key'
]);

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function shouldRedact(key) {
  return SENSITIVE_KEYS.has(String(key).toLowerCase());
}

function sanitizeValue(value, depth = 0) {
  if (depth > 4) return '[Truncated]';
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }

  if (isPlainObject(value)) {
    return Object.entries(value).reduce((acc, [key, val]) => {
      acc[key] = shouldRedact(key) ? '[Redacted]' : sanitizeValue(val, depth + 1);
      return acc;
    }, {});
  }

  return value;
}

function sanitizeData(data) {
  return sanitizeValue(data);
}

// Niveles de logging
const LogLevel = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  NONE: 4
};

// Nivel de logging según entorno
const currentLevel = isProduction 
  ? LogLevel.ERROR  // Solo errores en producción
  : isVerbose 
    ? LogLevel.DEBUG  // Todo en modo verbose
    : LogLevel.INFO;  // Info+ en desarrollo normal

class Logger {
  constructor(service = 'app') {
    this.service = service;
  }

  /**
   * Formatea el mensaje con timestamp y servicio
   */
  _format(level, message, data) {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level}] [${this.service}]`;
    
    if (data) {
      return `${prefix} ${message}`;
    }
    return `${prefix} ${message}`;
  }

  /**
   * Log de debugging (solo en desarrollo con VERBOSE_LOGS=true)
   */
  debug(message, data = null) {
    if (currentLevel <= LogLevel.DEBUG) {
      const safeData = data ? sanitizeData(data) : null;
      console.log(this._format('DEBUG', message, safeData));
      if (safeData) console.log(safeData);
    }
  }

  /**
   * Log informativo (desarrollo y staging)
   */
  info(message, data = null) {
    if (currentLevel <= LogLevel.INFO) {
      const safeData = data ? sanitizeData(data) : null;
      console.log(this._format('INFO', message, safeData));
      if (safeData) console.log(safeData);
    }
  }

  /**
   * Advertencias (desarrollo, staging y producción)
   */
  warn(message, data = null) {
    if (currentLevel <= LogLevel.WARN) {
      const safeData = data ? sanitizeData(data) : null;
      console.warn(this._format('WARN', message, safeData));
      if (safeData) console.warn(safeData);
    }
  }

  /**
   * Errores (siempre se muestran)
   */
  error(message, error = null) {
    if (currentLevel <= LogLevel.ERROR) {
      const safeError = error ? sanitizeData(error) : null;
      console.error(this._format('ERROR', message, safeError));
      if (error) {
        if (error instanceof Error) {
          const errorPayload = isProduction
            ? { message: error.message }
            : { message: error.message, stack: error.stack };
          console.error(sanitizeData(errorPayload));
        } else if (safeError) {
          console.error(safeError);
        }
      }
    }
  }

  /**
   * Crea un logger específico para un servicio
   */
  child(serviceName) {
    return new Logger(`${this.service}:${serviceName}`);
  }
}

// Exportar instancia por defecto
const logger = new Logger('app');

// Exportar también la clase para crear loggers específicos
export { Logger };
export default logger;
