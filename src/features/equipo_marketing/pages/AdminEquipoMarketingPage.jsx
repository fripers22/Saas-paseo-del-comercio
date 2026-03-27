/**
 * =========================================
 * COMPONENTE: Admin Equipo Marketing
 * =========================================
 * 
 * Página para gestionar:
 * - Miembros del equipo
 * - Configuración global (WhatsApp, logos, etc)
 */

import { useState, useEffect } from 'react';
import { useEquipoMarketing } from '../hooks/useEquipoMarketing';
import CrearMiembroForm from '../components/CrearMiembroForm';
import ConfiguracionForm from '../components/ConfiguracionForm';
import styles from '../styles/AdminEquipo.module.css';

const normalizeImageUrl = (value = '') => {
  const raw = String(value || '').trim();
  if (!raw) return '';

  const driveMatch = raw.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1200`;
  }

  return raw;
};

const resolveMemberPhoto = (miembro) => {
  const photo = normalizeImageUrl(miembro?.foto_url);
  if (photo) return photo;

  return '';
};

export const AdminEquipoMarketingPage = () => {
  const { miembros, config, loading, error, eliminarMiembro } = useEquipoMarketing();
  const [showFormulario, setShowFormulario] = useState(false);
  const [miembroAEditar, setMiembroAEditar] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [activeTab, setActiveTab] = useState('miembros'); // 'miembros' o 'configuracion'

  const handleRefresh = () => {
    window.location.reload();
  };

  const handleDeleteClick = (miembroId) => {
    setDeleteConfirm(miembroId);
  };

  const handleConfirmDelete = async (miembroId) => {
    try {
      await eliminarMiembro(miembroId);
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Error eliminando:', err);
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1>📱 Gestionar Equipo de Marketing</h1>
        <p>Administra los miembros y configuración de tu equipo</p>
      </div>

      {/* Tabs */}
      <div className={styles.tabsContainer}>
        <button
          onClick={() => setActiveTab('miembros')}
          className={`${styles.tabButton} ${activeTab === 'miembros' ? styles.tabActive : ''}`}
        >
          👥 Miembros
        </button>
        <button
          onClick={() => setActiveTab('configuracion')}
          className={`${styles.tabButton} ${activeTab === 'configuracion' ? styles.tabActive : ''}`}
        >
          ⚙️ Configuración
        </button>
      </div>

      {/* TAB: MIEMBROS */}
      {activeTab === 'miembros' && (
        <div className={styles.tabContent}>
          {/* Botón para crear nuevo */}
          {!showFormulario && !miembroAEditar && (
            <button
              onClick={() => setShowFormulario(true)}
              className={styles.btnNuevo}
            >
              ➕ Agregar Nuevo Miembro
            </button>
          )}

          {/* Formulario crear/editar */}
          {(showFormulario || miembroAEditar) && (
            <div className={styles.formContainer}>
              <div className={styles.formContent}>
                <button
                  onClick={() => {
                    setShowFormulario(false);
                    setMiembroAEditar(null);
                  }}
                  className={styles.btnCerrar}
                >
                  ✕
                </button>
                <CrearMiembroForm
                  miembroAEditar={miembroAEditar}
                  onSuccess={() => {
                    setShowFormulario(false);
                    setMiembroAEditar(null);
                    handleRefresh();
                  }}
                />
              </div>
            </div>
          )}

          {/* Mensajes de error */}
          {error && (
            <div className={styles.error}>
              ❌ {error}
            </div>
          )}

          {/* Lista de miembros */}
          <div className={styles.listContainer}>
            <h2>Miembros Actuales ({miembros.length})</h2>

            {loading ? (
              <p className={styles.loading}>⏳ Cargando...</p>
            ) : miembros.length === 0 ? (
              <p className={styles.vacio}>
                No hay miembros aún. ¡Agrega el primero!
              </p>
            ) : (
              <div className={styles.membersList}>
                {miembros.map((miembro) => {
                  const memberPhoto = resolveMemberPhoto(miembro);

                  return (
                  <div key={miembro.id} className={styles.memberCard}>
                    {/* Foto */}
                    {memberPhoto && (
                      <div className={styles.fotoContainer}>
                        <img
                          src={memberPhoto}
                          alt={miembro.nombre}
                          className={styles.foto}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    )}

                    {/* Info */}
                    <div className={styles.info}>
                      <h3>{miembro.nombre}</h3>
                      <p className={styles.rol}>
                        <strong>Rol:</strong> {miembro.rol}
                      </p>
                      <p className={styles.funcion}>
                        <strong>Función:</strong> {miembro.funcion}
                      </p>
                      <p className={styles.orden}>
                        Posición: {miembro.posicion_orden}
                      </p>
                      <p className={styles.estado}>
                        Estado: {miembro.activo ? '✅ Activo' : '⛔ Inactivo'}
                      </p>
                    </div>

                    {/* Acciones */}
                    <div className={styles.acciones}>
                      <button
                        onClick={() => setMiembroAEditar(miembro)}
                        className={styles.btnEditar}
                        title="Editar miembro"
                      >
                        ✏️ Editar
                      </button>

                      {deleteConfirm === miembro.id ? (
                        <div className={styles.confirmDelete}>
                          <p>¿Estás seguro?</p>
                          <button
                            onClick={() => handleConfirmDelete(miembro.id)}
                            className={styles.btnConfirmDelete}
                          >
                            Sí, eliminar
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className={styles.btnCancel}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleDeleteClick(miembro.id)}
                          className={styles.btnEliminar}
                          title="Eliminar miembro"
                        >
                          🗑️ Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: CONFIGURACION */}
      {activeTab === 'configuracion' && (
        <div className={styles.tabContent}>
          {config && (
            <ConfiguracionForm
              config={config}
              onSuccess={() => {
                handleRefresh();
              }}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default AdminEquipoMarketingPage;
