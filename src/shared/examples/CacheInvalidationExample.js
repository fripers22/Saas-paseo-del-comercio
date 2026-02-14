/**
 * =========================================
 * REFERENCIA: Ejemplo de Uso de Invalidación de Caché
 * =========================================
 * 
 * Este archivo muestra cómo integrar la invalidación de caché
 * en componentes de administración que manejen contactos o redes sociales.
 * 
 * NO EDITAR - Solo para referencia
 * @module shared/examples/CacheInvalidationExample
 * @author Comercio en Santander
 * @created 2026-02-13
 */

// ============================================
// OPCIÓN 1: Usando el custom hook (Recomendado)
// ============================================

import { useMutationWithCache } from '../hooks/useMutationWithCache';

function ContactosAdminComponent() {
  const { mutate, isLoading, error } = useMutationWithCache();

  const handleCreateContacto = async (formData) => {
    try {
      const result = await mutate(async () =>
        fetch('/api/contactos-empresa/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
      );

      if (result.success) {
        // El caché fue invalidado automáticamente por el hook
        // El footer se refrescará cuando llame a refetch() la próxima vez
        console.log('✅ Contacto creado y caché invalidado');
      }
    } catch (err) {
      console.error('Error:', error);
    }
  };

  return (
    <div>
      <input type="text" placeholder="Nombre" />
      <button onClick={() => handleCreateContacto({ /* data */ })} disabled={isLoading}>
        {isLoading ? 'Guardando...' : 'Crear Contacto'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}

// ============================================
// OPCIÓN 2: Usando funciones helper directamente
// ============================================

import { mutateWithCacheInvalidation } from '../utils/cacheInvalidation';

async function handleUpdateContacto(id, data) {
  const result = await mutateWithCacheInvalidation(
    async () => {
      const response = await fetch(`/api/contactos-empresa/update/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return response.json();
    },
    'contactos' // Especificar qué caché limpiar
  );

  return result;
}

// ============================================
// OPCIÓN 3: Limpieza manual (Más control)
// ============================================

import {
  clearContactosCache,
  clearRedesSocialesCache,
  invalidateCacheViaAPI,
} from '../utils/cacheInvalidation';

async function handleMutationWithManualCache(id, data) {
  try {
    // 1. Hacer la mutación
    const response = await fetch(`/api/contactos-empresa/update/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    // 2. Si es exitosa, limpiar caché manualmente
    if (result.success) {
      clearContactosCache();
      // Opcional: sincronizar con servidor (útil para multi-tab)
      await invalidateCacheViaAPI('contactos');
    }

    return result;
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
}

// ============================================
// USO EN CONTEXTOS (Footer)
// ============================================

import { useContactosEmpresa } from '../context/ContactosEmpresaContext';
import { useRedesSociales } from '../context/RedesSocialesContext';

function FooterComponent() {
  const { contactos, refetch: refetchContactos } = useContactosEmpresa();
  const { redesSociales, refetch: refetchRedes } = useRedesSociales();

  // Cuando un administrador actualiza datos, el componente que lo hace
  // limpia el caché automáticamente via los endpoints que ahora retornan
  // el header 'X-Invalidate-Cache'

  // El siguiente refetch del Footer obtendrá datos frescos del servidor
  // (porque el caché fue limpiado y localStorage está vacío)

  return (
    <footer>
      {contactos.map(c => <div key={c.id}>{c.valor}</div>)}
      {redesSociales.map(r => <a key={r.id} href={r.url}>{r.nombre}</a>)}
    </footer>
  );
}

/**
 * ============================================
 * FLUJO DE EJECUCIÓN (Paso a Paso)
 * ============================================
 *
 * 1. Administrador actualiza un contacto en dashboard
 *    → Llama handleUpdateContacto()
 *
 * 2. El hook/función realiza la mutación API
 *    → POST/PUT/DELETE a /api/contactos-empresa/*
 *
 * 3. El servidor procesa la mutación
 *    → Actualiza base de datos
 *    → Retorna header 'X-Invalidate-Cache: contactos'
 *
 * 4. El cliente recibe la respuesta
 *    → Lee el header
 *    → Limpia localStorage.removeItem('contactos_cache')
 *
 * 5. La próxima vez que el Footer necesite datos
 *    → Llama refetch()
 *    → No encuentra caché (fue limpiado)
 *    → Consulta GET /api/contactos-empresa/get-all
 *    → Obtiene datos frescos del servidor
 *    → Guarda en caché nuevamente (7 días)
 *
 * 6. Footer se renderiza con datos actualizados ✅
 *
 * ============================================
 * SIN EFECTOS SECUNDARIOS
 * ============================================
 *
 * ✅ No modifica ningún componente existente
 * ✅ No cambia funcionalidad del Footer
 * ✅ No afecta estilos CSS
 * ✅ No modifica lógica de caché (sigue siendo 7 días)
 * ✅ Los endpoints funcionan igual (solo agregan un header)
 * ✅ Es totalmente opt-in para nuevos componentes
 * ✅ Los componentes antiguos siguen funcionando como siempre
 */

export default {
  handleCreateContacto: undefined, // Ejemplo teórico
  handleUpdateContacto,
  handleMutationWithManualCache,
};
