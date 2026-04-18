/**
 * ViewModel: Gestión de Contactos de Empresa
 * 
 * Hook que encapsula toda la lógica de negocio para la gestión de contactos empresariales.
 * Coordina use-cases y estado de UI.
 */

import { useState, useEffect, useCallback } from 'react';
import { getAllContactosUseCase } from '../application/use-cases/get-all-contactos.use-case';
import { createContactoUseCase } from '../application/use-cases/create-contacto.use-case';
import { updateContactoUseCase } from '../application/use-cases/update-contacto.use-case';
import { deleteContactoUseCase } from '../application/use-cases/delete-contacto.use-case';
import { uploadIconoUseCase } from '../application/use-cases/upload-icono.use-case';
import { deleteIconoUseCase } from '../application/use-cases/delete-icono.use-case';
import { isExternalStorageUrl } from '../../../shared/utils/imageProxy';

export function useContactosViewModel() {
  // Estado de datos
  const [contactos, setContactos] = useState([]);
  const [loadingContactos, setLoadingContactos] = useState(true);
  
  // Estado del formulario
  const [formData, setFormData] = useState({
    nombre: '',
    valor: '',
    urlIcono: ''
  });
  const [editingId, setEditingId] = useState(null);
  
  // Estado de archivos
  const [iconoFile, setIconoFile] = useState(null);
  const [iconoPreview, setIconoPreview] = useState('');
  const [iconoRemovidoUrl, setIconoRemovidoUrl] = useState(null);
  
  // Estado de operaciones
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Cargar contactos al montar
  useEffect(() => {
    fetchContactos();
  }, []);

  /**
   * Obtener todos los contactos
   */
  const fetchContactos = useCallback(async () => {
    console.log('🟢 [VIEWMODEL] Cargando contactos...');
    setLoadingContactos(true);
    
    try {
      const result = await getAllContactosUseCase();

      if (result.success) {
        console.log('✅ [VIEWMODEL] Contactos recibidos:', result.data?.length || 0);
        setContactos(result.data || []);
      } else {
        console.error('❌ [VIEWMODEL] Error:', result.error);
        setMessage({ type: 'error', text: result.error });
      }
    } catch (error) {
      console.error('❌ [VIEWMODEL] Error cargando contactos:', error);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoadingContactos(false);
    }
  }, []);

  /**
   * Manejar cambios en inputs del formulario
   */
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  /**
   * Seleccionar icono predefinido (emoji)
   */
  const selectPredefinedIcon = useCallback((emoji) => {
    setFormData(prev => ({ ...prev, urlIcono: emoji }));
    setIconoFile(null);
    setIconoPreview('');
  }, []);

  /**
   * Manejar selección de archivo de icono
   */
  const handleFileChange = useCallback((file) => {
    if (!file) return null;

    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setMessage({ 
        type: 'error', 
        text: '❌ Solo se permiten imágenes (JPG, PNG, WEBP, SVG)' 
      });
      return null;
    }

    // Validar tamaño (2MB máximo)
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ 
        type: 'error', 
        text: '❌ La imagen no debe superar 2MB' 
      });
      return null;
    }

    setIconoFile(file);
    setIconoPreview(URL.createObjectURL(file));
    setFormData(prev => ({ ...prev, urlIcono: '' })); // Limpiar emoji si hay archivo
    return file;
  }, []);

  /**
   * Eliminar preview de icono
   */
  const handleRemovePreview = useCallback(() => {
    // Si estamos editando y hay un icono de storage, guardarlo para eliminarlo después
    if (editingId && formData.urlIcono && isExternalStorageUrl(formData.urlIcono)) {
      setIconoRemovidoUrl(formData.urlIcono);
    }
    setIconoFile(null);
    setIconoPreview('');
    setFormData(prev => ({ ...prev, urlIcono: '' }));
  }, [editingId, formData.urlIcono]);

  /**
   * Subir icono al storage si hay archivo seleccionado
   */
  const uploadIconoIfNeeded = useCallback(async () => {
    if (!iconoFile) return null;

    const result = await uploadIconoUseCase(
      iconoFile,
      'contactos-empresa/iconos',
      { tipo: 'icono-contacto' }
    );

    if (!result.success) {
      throw new Error(result.error || 'Error al subir imagen del icono');
    }

    return result.url;
  }, [iconoFile]);

  /**
   * Eliminar icono anterior del storage
   */
  const deleteOldIcono = useCallback(async (oldIconoUrl) => {
    if (!oldIconoUrl || !isExternalStorageUrl(oldIconoUrl)) return;

    try {
      console.log('🗑️ [VIEWMODEL] Eliminando icono anterior:', oldIconoUrl);
      await deleteIconoUseCase(oldIconoUrl);
      console.log('✅ [VIEWMODEL] Icono anterior eliminado');
    } catch (error) {
      console.warn('⚠️ [VIEWMODEL] Error eliminando icono anterior (no crítico):', error);
      // No lanzar error - continuar con la operación
    }
  }, []);

  /**
   * Crear o actualizar contacto
   */
  const handleSubmit = useCallback(async (e, onSuccess) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      let iconoUrl = formData.urlIcono;
      const iconoAnterior = formData.urlIcono;

      // Subir nuevo icono si hay archivo seleccionado
      if (iconoFile) {
        iconoUrl = await uploadIconoIfNeeded();
        
        // Eliminar icono anterior si estamos editando
        if (editingId && iconoAnterior) {
          await deleteOldIcono(iconoAnterior);
        }
      }

      // Crear o actualizar
      const useCase = editingId ? updateContactoUseCase : createContactoUseCase;
      const params = editingId 
        ? [editingId, { ...formData, urlIcono }]
        : [{ ...formData, urlIcono }];

      const result = await useCase(...params);

      if (result.success) {
        setMessage({ 
          type: 'success', 
          text: editingId 
            ? '✅ Contacto actualizado exitosamente!' 
            : '✅ Contacto creado exitosamente!' 
        });

        // Eliminar icono removido manualmente si existe
        if (iconoRemovidoUrl) {
          await deleteOldIcono(iconoRemovidoUrl);
        }

        // Resetear formulario
        resetForm();

        // Recargar lista
        await fetchContactos();

        // Callback de éxito (para invalidar caché, etc.)
        if (onSuccess) {
          onSuccess(result.data);
        }

        // Limpiar mensaje después de 3 segundos
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        setMessage({ 
          type: 'error', 
          text: `❌ Error: ${result.error}` 
        });
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: `❌ Error: ${error.message}` 
      });
    } finally {
      setLoading(false);
    }
  }, [formData, iconoFile, editingId, iconoRemovidoUrl, uploadIconoIfNeeded, deleteOldIcono, fetchContactos]);

  /**
   * Preparar formulario para editar un contacto
   */
  const handleEdit = useCallback((contacto) => {
    setFormData({
      nombre: contacto.nombre,
      valor: contacto.valor,
      urlIcono: contacto.urlIcono || ''
    });
    setEditingId(contacto.id);
    setIconoFile(null);
    setIconoRemovidoUrl(null);
    
    // Mostrar preview de la imagen existente si es una URL
    const urlIconoStr = typeof contacto.urlIcono === 'string' 
      ? contacto.urlIcono 
      : (contacto.urlIcono?.url_imagen ? String(contacto.urlIcono.url_imagen) : '');
    
    setIconoPreview(
      urlIconoStr && urlIconoStr.startsWith('http') 
        ? urlIconoStr 
        : ''
    );
  }, []);

  /**
   * Cancelar edición y resetear formulario
   */
  const handleCancelEdit = useCallback(() => {
    resetForm();
  }, []);

  /**
   * Eliminar un contacto
   */
  const handleDelete = useCallback(async (id, onSuccess) => {
    if (!confirm('¿Estás seguro de eliminar este contacto?')) return;

    try {
      const result = await deleteContactoUseCase(id);

      if (result.success) {
        setMessage({ type: 'success', text: '✅ Contacto eliminado' });
        
        // Recargar lista
        await fetchContactos();

        // Callback de éxito
        if (onSuccess) {
          onSuccess(result.data);
        }

        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        setMessage({ type: 'error', text: `❌ Error: ${result.error}` });
      }
    } catch (error) {
      setMessage({ type: 'error', text: `❌ Error: ${error.message}` });
    }
  }, [fetchContactos]);

  /**
   * Resetear formulario a estado inicial
   */
  const resetForm = useCallback(() => {
    setFormData({ nombre: '', valor: '', urlIcono: '' });
    setEditingId(null);
    setIconoFile(null);
    setIconoPreview('');
    setIconoRemovidoUrl(null);
  }, []);

  return {
    // Datos
    contactos,
    loadingContactos,
    
    // Formulario
    formData,
    editingId,
    
    // Archivos
    iconoFile,
    iconoPreview,
    
    // Estado de operaciones
    loading,
    message,
    
    // Acciones
    fetchContactos,
    handleInputChange,
    selectPredefinedIcon,
    handleFileChange,
    handleRemovePreview,
    handleSubmit,
    handleEdit,
    handleCancelEdit,
    handleDelete
  };
}
