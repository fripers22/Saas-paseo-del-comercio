import React, { useState, useEffect } from 'react';
import { IconCheck, IconX } from '@tabler/icons-react';
import styles from './PhoneInput.module.css';

/**
 * Códigos de país disponibles para WhatsApp
 */
const COUNTRY_CODES = [
  { code: '+34', country: 'España', flag: '🇪🇸', length: 9 },
  { code: '+1', country: 'USA/Canadá', flag: '🇺🇸', length: 10 },
  { code: '+52', country: 'México', flag: '🇲🇽', length: 10 },
  { code: '+57', country: 'Colombia', flag: '🇨🇴', length: 10 },
  { code: '+54', country: 'Argentina', flag: '🇦🇷', length: 10 },
  { code: '+56', country: 'Chile', flag: '🇨🇱', length: 9 },
  { code: '+51', country: 'Perú', flag: '🇵🇪', length: 9 },
  { code: '+58', country: 'Venezuela', flag: '🇻🇪', length: 10 },
  { code: '+593', country: 'Ecuador', flag: '🇪🇨', length: 9 },
  { code: '+598', country: 'Uruguay', flag: '🇺🇾', length: 9 },
];

/**
 * Componente de input de teléfono con selector de código de país
 * @param {Object} props
 * @param {string} props.value - Valor del número completo (+código + número)
 * @param {function} props.onChange - Callback cuando el valor cambia
 * @param {string} props.placeholder - Placeholder para el input
 * @param {boolean} props.required - Si el campo es requerido
 * @param {string} props.error - Mensaje de error
 * @param {boolean} props.showValidation - Mostrar indicador de validación
 */
export function PhoneInput({ 
  value = '', 
  onChange, 
  placeholder = 'Número de teléfono',
  required = false,
  error = '',
  showValidation = false,
  compact = false
}) {
  // Detectar código de país del valor inicial
  const detectCountryCode = (phoneValue) => {
    if (!phoneValue) return '+57'; // Colombia por defecto
    
    // Buscar coincidencia de código de país (códigos de 1-3 dígitos)
    for (const { code } of COUNTRY_CODES) {
      if (phoneValue.startsWith(code)) {
        return code;
      }
    }
    
    return '+57'; // Default
  };

  const extractPhoneNumber = (phoneValue, countryCode) => {
    if (!phoneValue) return '';
    
    let cleanValue = String(phoneValue).trim();
    
    // Si empieza con +, buscar y eliminar el código de país
    if (cleanValue.startsWith('+')) {
      // Bucle de mayor a menor longitud para encontrar el código más largo primero
      for (let length = 3; length >= 1; length--) {
        for (const { code } of COUNTRY_CODES) {
          if (code.length === length && cleanValue.startsWith(code)) {
            return cleanValue.slice(code.length).trim();
          }
        }
      }
    } else {
      // No empieza con +: intentar encontrar el código en los primeros dígitos
      const digitsOnly = cleanValue.replace(/\D/g, '');
      
      // Probar códigos de 3, 2, luego 1 dígito
      for (let length = 3; length >= 1; length--) {
        for (const { code } of COUNTRY_CODES) {
          const codeDigits = code.replace('+', '');
          if (codeDigits.length === length && digitsOnly.startsWith(codeDigits)) {
            // Encontrado: eliminar el código de los dígitos
            return digitsOnly.slice(codeDigits.length);
          }
        }
      }
    }
    
    return cleanValue.replace(/[^\d\s]/g, ''); // Devolver solo dígitos y espacios
  };

  const [selectedCountry, setSelectedCountry] = useState(() => detectCountryCode(value));
  const [phoneNumber, setPhoneNumber] = useState(() => extractPhoneNumber(value, detectCountryCode(value)));
  const [isValid, setIsValid] = useState(null);

  // Actualizar cuando cambie el valor externo
  useEffect(() => {
    const detectedCode = detectCountryCode(value);
    const extractedNumber = extractPhoneNumber(value, detectedCode);
    
    setSelectedCountry(detectedCode);
    setPhoneNumber(extractedNumber);
  }, [value]);

  // Validar número de teléfono
  useEffect(() => {
    if (!phoneNumber) {
      setIsValid(null);
      return;
    }

    // Limpiar número (solo dígitos)
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    // Encontrar la configuración del país seleccionado
    const countryConfig = COUNTRY_CODES.find(c => c.code === selectedCountry);
    
    if (!countryConfig) {
      setIsValid(false);
      return;
    }

    // Validar longitud
    const minLength = countryConfig.length - 1; // Permitir un dígito menos
    const maxLength = countryConfig.length + 1; // Permitir un dígito más
    
    if (cleaned.length >= minLength && cleaned.length <= maxLength) {
      setIsValid(true);
    } else {
      setIsValid(false);
    }
  }, [phoneNumber, selectedCountry]);

  // Manejar cambio de código de país
  const handleCountryChange = (e) => {
    const newCode = e.target.value;
    setSelectedCountry(newCode);
    
    // Notificar cambio completo
    const fullNumber = phoneNumber ? `${newCode}${phoneNumber.replace(/\D/g, '')}` : newCode;
    onChange(fullNumber);
  };

  // Manejar cambio de número
  const handlePhoneChange = (e) => {
    let inputValue = e.target.value;
    
    // Permitir solo dígitos y espacios
    inputValue = inputValue.replace(/[^\d\s]/g, '');
    
    setPhoneNumber(inputValue);
    
    // Notificar cambio completo (código + número sin espacios)
    const cleanedNumber = inputValue.replace(/\s/g, '');
    const fullNumber = cleanedNumber ? `${selectedCountry}${cleanedNumber}` : '';
    onChange(fullNumber);
  };

  // Formatear número con espacios para mejor legibilidad
  const formatPhoneDisplay = (num) => {
    const cleaned = num.replace(/\s/g, '');
    
    // Colombia: 300 123 4567
    if (selectedCountry === '+57' && cleaned.length > 3) {
      return cleaned.replace(/(\d{3})(\d{3})?(\d{4})?/, '$1 $2 $3').trim();
    }
    
    // México: 55 1234 5678
    if (selectedCountry === '+52' && cleaned.length > 2) {
      return cleaned.replace(/(\d{2})(\d{4})?(\d{4})?/, '$1 $2 $3').trim();
    }
    
    // España: 612 34 56 78
    if (selectedCountry === '+34' && cleaned.length > 3) {
      return cleaned.replace(/(\d{3})(\d{2})?(\d{2})?(\d{2})?/, '$1 $2 $3 $4').trim();
    }
    
    // Default: agrupar de 3 en 3
    return cleaned.replace(/(\d{3})(?=\d)/g, '$1 ');
  };

  const countryConfig = COUNTRY_CODES.find(c => c.code === selectedCountry);

  return (
    <div className={`${styles.phoneInputContainer} ${compact ? styles.compactContainer : ''}`}>
      <div className={styles.phoneInputWrapper}>
        {/* Selector de código de país */}
        <select 
          value={selectedCountry}
          onChange={handleCountryChange}
          className={`${styles.countrySelect} ${compact ? styles.compactField : ''}`}
          title="Seleccionar código de país"
        >
          {COUNTRY_CODES.map(({ code, country, flag }) => (
            <option key={code} value={code}>
              {flag} {code}
            </option>
          ))}
        </select>

        {/* Input de número */}
        <input
          type="text"
          value={formatPhoneDisplay(phoneNumber)}
          onChange={handlePhoneChange}
          placeholder={placeholder}
          required={required}
          className={`${styles.phoneInput} ${
            error ? styles.error : 
            isValid === true ? styles.valid : 
            isValid === false ? styles.invalid : ''
          } ${compact ? styles.compactField : ''}`}
          maxLength={15}
        />

        {/* Indicador de validación */}
        {showValidation && phoneNumber && (
          <div className={styles.validationIcon}>
            {isValid === true ? (
              <IconCheck size={compact ? 16 : 20} color="#26a269" />
            ) : isValid === false ? (
              <IconX size={compact ? 16 : 20} color="#e01b24" />
            ) : null}
          </div>
        )}
      </div>

      {/* Mensaje de ayuda/error */}
      {!compact && phoneNumber && isValid === false && !error && (
        <small className={styles.helpText}>
          El número debe tener {countryConfig?.length || 9} dígitos aproximadamente
        </small>
      )}
      
      {error && (
        <small className={styles.errorText}>
          {error}
        </small>
      )}

      {/* Preview del número completo */}
      {!compact && phoneNumber && isValid && (
        <small className={styles.previewText}>
          Número completo: <strong>{selectedCountry}{phoneNumber.replace(/\s/g, '')}</strong>
        </small>
      )}
    </div>
  );
}
