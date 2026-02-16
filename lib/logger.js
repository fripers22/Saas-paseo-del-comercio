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
      console.log(this._format('DEBUG', message, data));
      if (data) console.log(data);
    }
  }

  /**
   * Log informativo (desarrollo y staging)
   */
  info(message, data = null) {
    if (currentLevel <= LogLevel.INFO) {
      console.log(this._format('INFO', message, data));
      if (data) console.log(data);
    }
  }

  /**
   * Advertencias (desarrollo, staging y producción)
   */
  warn(message, data = null) {
    if (currentLevel <= LogLevel.WARN) {
      console.warn(this._format('WARN', message, data));
      if (data) console.warn(data);
    }
  }

  /**
   * Errores (siempre se muestran)
   */
  error(message, error = null) {
    if (currentLevel <= LogLevel.ERROR) {
      console.error(this._format('ERROR', message, error));
      if (error) {
        if (error instanceof Error) {
          console.error(error.stack || error.message);
        } else {
          console.error(error);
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
