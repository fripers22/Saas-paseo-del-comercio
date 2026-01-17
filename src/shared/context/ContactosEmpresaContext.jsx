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
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchContactos = async () => {
      try {
        setIsLoading(true);
        
        // Llamar a la API de contactos
        const response = await fetch('/api/contactos-empresa/get-all');
        
        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }

        const result = await response.json();
        
        if (result.success && result.data && isMounted) {
          // Mapear datos de la API al formato esperado por el frontend
          const contactosMapeados = result.data.map(contacto => ({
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
          setError(null);
        }
      } catch (err) {
        console.error('Error cargando contactos empresa:', err);
        if (isMounted) {
          setError(err);
          // Mantener datos estáticos como fallback
          console.warn('Usando datos de contacto estáticos como fallback');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchContactos();

    return () => {
      isMounted = false;
    };
  }, []); // Solo ejecutar una vez al montar

  const value = {
    contactos,
    empresaInfo,
    isLoading,
    error,
    refetch: async () => {
      try {
        const response = await fetch('/api/contactos-empresa/get-all');
        const result = await response.json();
        
        if (result.success && result.data) {
          const contactosMapeados = result.data.map(contacto => ({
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
        }
      } catch (err) {
        console.error('Error al refrescar contactos:', err);
        throw err;
      }
    }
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
