import { useEffect, useMemo, useState } from 'react';
import AdminRoute from '../../components/AdminRoute';
import Header from '../../src/shared/components/Header';

const FILTERS = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'aprobado', label: 'Aprobado' },
  { value: 'rechazado', label: 'Rechazado' },
];

function formatDate(value) {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return date.toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function AdminLegalVerificationPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pendiente');
  const [notes, setNotes] = useState({});
  const [feedback, setFeedback] = useState('');
  const [rowActionLoading, setRowActionLoading] = useState({});

  const load = async () => {
    setLoading(true);
    setFeedback('');

    try {
      const res = await fetch(`/api/usuarios/legal-verification/admin?estado=${filter}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (!data.success) {
        setFeedback(data.error || 'No se pudo cargar la lista de verificaciones.');
        setRows([]);
        return;
      }

      setRows(data.data || []);
    } catch {
      setFeedback('Error de conexión cargando las verificaciones.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const sortedRows = useMemo(
    () => [...rows].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)),
    [rows],
  );

  const summary = useMemo(() => {
    return rows.reduce(
      (acc, row) => {
        const status = row.estado_verificacion || 'pendiente';
        if (status === 'aprobado') acc.aprobado += 1;
        else if (status === 'rechazado') acc.rechazado += 1;
        else acc.pendiente += 1;
        return acc;
      },
      { pendiente: 0, aprobado: 0, rechazado: 0 },
    );
  }, [rows]);

  const review = async (usuarioId, estado) => {
    if (rowActionLoading[usuarioId]) return;

    setRowActionLoading((prev) => ({ ...prev, [usuarioId]: true }));
    setFeedback('');

    const observaciones = notes[usuarioId] || '';
    try {
      const res = await fetch('/api/usuarios/legal-verification/admin', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_id: usuarioId,
          estado_verificacion: estado,
          observaciones_admin: observaciones,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        setFeedback(data.error || 'No se pudo actualizar la solicitud.');
        return;
      }

      setFeedback(
        estado === 'aprobado'
          ? `Solicitud del usuario ${usuarioId} aprobada correctamente.`
          : `Solicitud del usuario ${usuarioId} rechazada correctamente.`,
      );
      await load();
    } catch {
      setFeedback('Error de conexión al intentar actualizar la solicitud.');
    } finally {
      setRowActionLoading((prev) => ({ ...prev, [usuarioId]: false }));
    }
  };

  return (
    <>
      <Header />
      <main className="admin-legal-page">
        <section className="hero">
          <div>
            <h1>Verificación Legal de Emprendimientos</h1>
            <p>Revisa los documentos y decide si cada negocio recibe acceso al sistema.</p>
          </div>
          <div className="hero-stats">
            <span><strong>{summary.pendiente}</strong> pendientes</span>
            <span><strong>{summary.aprobado}</strong> aprobados</span>
            <span><strong>{summary.rechazado}</strong> rechazados</span>
          </div>
        </section>

        <section className="toolbar">
          <label htmlFor="estado-filter">Filtrar por estado</label>
          <select id="estado-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {FILTERS.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </section>

        {feedback && <p className="feedback">{feedback}</p>}

        {loading ? (
          <p className="empty-state">Cargando solicitudes...</p>
        ) : sortedRows.length === 0 ? (
          <p className="empty-state">No hay solicitudes en este estado.</p>
        ) : (
          <div className="request-list">
            {sortedRows.map((row) => {
              const status = row.estado_verificacion || 'pendiente';
              const statusClass = `status-chip status-${status}`;
              const actionLoading = Boolean(rowActionLoading[row.usuario_id]);

              return (
                <section key={row.id} className="request-card">
                  <div className="request-header">
                    <div>
                      <h3>{row.nombre_comercio}</h3>
                      <p>Usuario ID: <strong>{row.usuario_id}</strong></p>
                    </div>
                    <span className={statusClass}>{status}</span>
                  </div>

                  <div className="meta-grid">
                    <p><strong>Documento:</strong> {row.tipo_documento} - {row.numero_documento}</p>
                    <p><strong>Registro cámara:</strong> {row.numero_registro_camara || 'No informado'}</p>
                    <p><strong>Última actualización:</strong> {formatDate(row.updated_at)}</p>
                  </div>

                  <div className="links-grid">
                    <a href={row.url_documento_identidad} target="_blank" rel="noreferrer">Documento identidad</a>
                    <a href={row.url_documento_camara_comercio} target="_blank" rel="noreferrer">Cámara de comercio</a>
                    <a href={row.url_documento_rut} target="_blank" rel="noreferrer">RUT</a>
                  </div>

                  <label className="notes-label" htmlFor={`notes-${row.usuario_id}`}>Observaciones para el emprendedor</label>
                  <textarea
                    id={`notes-${row.usuario_id}`}
                    placeholder="Escribe el motivo de aprobación/rechazo..."
                    value={notes[row.usuario_id] ?? row.observaciones_admin ?? ''}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [row.usuario_id]: e.target.value }))}
                    rows={3}
                  />

                  <div className="actions-row">
                    <button
                      className="btn-approve"
                      onClick={() => review(row.usuario_id, 'aprobado')}
                      disabled={actionLoading}
                    >
                      {actionLoading ? 'Procesando...' : 'Aprobar acceso'}
                    </button>
                    <button
                      className="btn-reject"
                      onClick={() => review(row.usuario_id, 'rechazado')}
                      disabled={actionLoading}
                    >
                      {actionLoading ? 'Procesando...' : 'Rechazar'}
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <style jsx>{`
        .admin-legal-page {
          max-width: 1100px;
          margin: 0 auto;
          padding: 1.5rem 1rem 2rem;
          color: var(--color-text-primary, #141414);
          font-family: "Segoe UI", "Avenir Next", sans-serif;
        }

        .hero {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          padding: 1rem 1.1rem;
          border-radius: 14px;
          border: 1px solid var(--color-border, #ddd);
          background: linear-gradient(
            120deg,
            var(--color-bg-primary, #fff) 0%,
            var(--color-bg-secondary, #f6f6f6) 100%
          );
          margin-bottom: 1rem;
        }

        .hero h1 {
          margin: 0;
          font-size: clamp(1.3rem, 2.4vw, 1.9rem);
        }

        .hero p {
          margin: 0.35rem 0 0;
          color: var(--color-text-secondary, #555);
        }

        .hero-stats {
          display: grid;
          gap: 0.3rem;
          font-size: 0.9rem;
          align-content: start;
          text-align: right;
          color: var(--color-text-secondary, #555);
        }

        .toolbar {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          margin-bottom: 0.8rem;
        }

        .toolbar label {
          font-weight: 600;
          color: var(--color-text-secondary, #555);
        }

        .toolbar select {
          border: 1px solid var(--color-border, #ccc);
          border-radius: 8px;
          padding: 0.45rem 0.55rem;
          background: var(--color-bg-primary, #fff);
          color: var(--color-text-primary, #111);
        }

        .feedback {
          margin: 0 0 0.85rem;
          border: 1px solid rgba(212, 175, 55, 0.4);
          border-radius: 10px;
          padding: 0.65rem 0.75rem;
          background: rgba(212, 175, 55, 0.12);
          color: var(--color-text-primary, #1b1b1b);
          font-weight: 600;
        }

        .empty-state {
          margin-top: 1rem;
          color: var(--color-text-secondary, #555);
        }

        .request-list {
          display: grid;
          gap: 1rem;
        }

        .request-card {
          border: 1px solid var(--color-border, #ddd);
          border-radius: 12px;
          padding: 1rem;
          background: var(--color-bg-primary, #fff);
          box-shadow: 0 8px 22px var(--color-shadow, rgba(0, 0, 0, 0.06));
        }

        .request-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 0.7rem;
        }

        .request-header h3 {
          margin: 0;
          font-size: 1.15rem;
        }

        .request-header p {
          margin: 0.25rem 0 0;
          color: var(--color-text-secondary, #666);
        }

        .status-chip {
          border-radius: 999px;
          padding: 0.28rem 0.65rem;
          font-size: 0.78rem;
          text-transform: capitalize;
          font-weight: 700;
          border: 1px solid transparent;
        }

        .status-pendiente {
          color: #9c6e00;
          background: rgba(156, 110, 0, 0.14);
          border-color: rgba(156, 110, 0, 0.32);
        }

        .status-aprobado {
          color: #1f8f53;
          background: rgba(31, 143, 83, 0.14);
          border-color: rgba(31, 143, 83, 0.3);
        }

        .status-rechazado {
          color: #b7403d;
          background: rgba(183, 64, 61, 0.14);
          border-color: rgba(183, 64, 61, 0.3);
        }

        .meta-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.55rem;
          margin-bottom: 0.7rem;
        }

        .meta-grid p {
          margin: 0;
          font-size: 0.92rem;
        }

        .links-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.5rem;
          margin-bottom: 0.7rem;
        }

        .links-grid a {
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 600;
          color: #245fa7;
          padding: 0.46rem 0.58rem;
          border-radius: 8px;
          background: rgba(36, 95, 167, 0.1);
          border: 1px solid rgba(36, 95, 167, 0.22);
          text-align: center;
        }

        .notes-label {
          display: block;
          font-size: 0.86rem;
          font-weight: 600;
          margin-bottom: 0.35rem;
          color: var(--color-text-secondary, #666);
        }

        textarea {
          width: 100%;
          border: 1px solid var(--color-border, #ccc);
          border-radius: 8px;
          padding: 0.6rem;
          resize: vertical;
          background: var(--color-bg-primary, #fff);
          color: var(--color-text-primary, #111);
          margin-bottom: 0.75rem;
        }

        .actions-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
        }

        .actions-row button {
          border: none;
          border-radius: 8px;
          padding: 0.56rem 0.86rem;
          cursor: pointer;
          font-weight: 700;
        }

        .actions-row button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .btn-approve {
          background: #1f8f53;
          color: #fff;
        }

        .btn-reject {
          background: #b7403d;
          color: #fff;
        }

        @media (max-width: 900px) {
          .meta-grid,
          .links-grid {
            grid-template-columns: 1fr;
          }

          .hero {
            flex-direction: column;
          }

          .hero-stats {
            text-align: left;
          }
        }
        `}</style>
      </main>
    </>
  );
}

export default function AdminVerificacionEmprendimientos() {
  return (
    <AdminRoute>
      <AdminLegalVerificationPage />
    </AdminRoute>
  );
}
