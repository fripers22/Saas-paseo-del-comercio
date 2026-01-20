/**
 * =========================================
 * CONTEXT: Contactos Empresa Globales
 * =========================================
 * 
 * Provider para compartir datos de contactos de la empresa entre componentes
 * y evitar múltiples llamadas a la API.
 * 
 * @module shared/context/ContactosEmpresaContext
 * @description Context para manejar contactos desde Supabase
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { contactosEmpresa as contactosEstaticos, empresaInfo } from '../data/ContactoEmpresa/contactData';
import { getAllContactos } from '../data/ContactoEmpresa/service';

const ContactosEmpresaContext = createContext();

/**
 * Hook para consumir el contexto de contactos
 */
export const useContactosEmpresa = () => {
  const context = useContext(ContactosEmpresaContext);
  if (!context) {
    throw new Error('useContactosEmpresa debe usarse dentro de ContactosEmpresaProvider');
  }
  return context;
};

/**
 * Provider de contactos de empresa
 */
export const ContactosEmpresaProvider = ({ children }) => {
  const [contactos, setContactos] = useState(contactosEstaticos);
  const [isLoading, setIsLoading] = useState(false); // ✅ Cambiar a false
  const [error, setError] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false); // ✅ Nuevo estado
  const loadingRef = React.useRef(false); // 🔒 Prevenir race conditions

  useEffect(() => {
    // ❌ NO cargar automáticamente - solo cuando se solicite
  }, []);

  const refetch = async () => {
    // 🔒 Prevenir múltiples llamadas simultáneas
    if (hasLoaded || loadingRef.current) return;
    loadingRef.current = true;
    
    setIsLoading(true);
    try {
      // ✅ Usar servicio centralizado con cache de 7 días
      const data = await getAllContactos();
      
      if (data && data.length > 0) {
        const contactosMapeados = data.map(contacto => ({
          id: contacto.id,
          nombre: contacto.nombre,
          valor: contacto.valor,
          urlIcono: contacto.urlIcono,
          tipo: getContactoTipo(contacto.nombre),
          label: getContactoLabel(contacto.nombre),
          href: getContactoHref(contacto.nombre, contacto.valor),
          createdAt: contacto.createdAt
        }));

        setContactos(contactosMapeados);
        setHasLoaded(true);
        setError(null);
      }
    } catch (err) {
      console.error('Error cargando contactos empresa:', err);
      setError(err);
      console.warn('Usando datos de contacto estáticos como fallback');
    } finally {
      setIsLoading(false);
      loadingRef.current = false; // 🔒 Liberar el lock
    }
  };

  const value = {
    contactos,
    empresaInfo,
    isLoading,
    error,
    hasLoaded,
    refetch
  };

  return (
    <ContactosEmpresaContext.Provider value={value}>
      {children}
    </ContactosEmpresaContext.Provider>
  );
};

// =========================================
// FUNCIONES HELPER
// =========================================

/**
 * Determinar el tipo de contacto según el nombre
 */
function getContactoTipo(nombre) {
  const tipo = nombre.toLowerCase();
  if (tipo.includes('email') || tipo.includes('correo')) return 'email';
  if (tipo.includes('phone') || tipo.includes('telefono') || tipo.includes('whatsapp')) return 'phone';
  return 'text';
}

/**
 * Obtener label descriptivo
 */
function getContactoLabel(nombre) {
  const labels = {
    'email': 'Correo electrónico',
    'phone': 'Teléfono',
    'company': 'Empresa',
    'whatsapp': 'WhatsApp',
    'address': 'Dirección'
  };
  return labels[nombre.toLowerCase()] || nombre;
}

/**
 * Generar href según tipo de contacto
 */
function getContactoHref(nombre, valor) {
  const tipo = getContactoTipo(nombre);
  
  if (tipo === 'email') {
    return `mailto:${valor}`;
  }
  
  if (tipo === 'phone') {
    // Limpiar el valor del teléfono para el href
    const phoneClean = valor.replace(/\s+/g, '').replace(/[()-]/g, '');
    return `tel:${phoneClean}`;
  }
  
  return null;
}

export default ContactosEmpresaContext;
