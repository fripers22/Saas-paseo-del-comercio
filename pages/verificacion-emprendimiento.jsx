import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/router';
import Header from '../src/shared/components/Header';

const initialForm = {
  nombre_comercio: '',
  razon_social: '',
  tipo_documento: 'NIT',
  numero_documento: '',
  numero_registro_camara: '',
  url_documento_identidad: '',
  url_documento_camara_comercio: '',
  url_documento_rut: '',
};

export default function VerificacionEmprendimientoPage() {
  const { user, isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusData, setStatusData] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.replace('/login?redirect_url=' + encodeURIComponent('/verificacion-emprendimiento'));
      return;
    }

    const run = async () => {
      setStatusLoading(true);
      const res = await fetch('/api/usuarios/legal-verification/my', { credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        setStatusData(data.data);
      }
      setStatusLoading(false);
    };

    run();
  }, [isLoaded, isSignedIn, router]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/usuarios/legal-verification/submit', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setMessage(data.error || 'No se pudo enviar la documentación');
      } else {
        setMessage('Documentación enviada. Te notificaremos cuando sea revisada.');
        setStatusData((prev) => ({ ...prev, estado_verificacion: 'pendiente' }));
      }
    } catch {
      setMessage('Ocurrió un error enviando la documentación.');
    } finally {
      setLoading(false);
    }
  };

  const estado = statusData?.estado_verificacion;
  const statusLabel = {
    aprobado: 'Aprobado',
    pendiente: 'Pendiente',
    rechazado: 'Rechazado',
    sin_solicitud: 'Sin solicitud',
  }[estado || 'sin_solicitud'];

  const statusTone = {
    aprobado: 'status-approved',
    pendiente: 'status-pending',
    rechazado: 'status-rejected',
    sin_solicitud: 'status-empty',
  }[estado || 'sin_solicitud'];

  return (
    <>
      <Header />
      <main className="verification-page">
        <section className="hero-card">
          <div>
            <h1>Verificación de Emprendimiento</h1>
            <p>
              Sube tu documentación legal para habilitar el acceso completo al panel de emprendedor.
            </p>
            <p className="helper-note">
              Cuenta actual: <strong>{user?.primaryEmailAddress?.emailAddress || 'usuario autenticado'}</strong>
            </p>
          </div>
          <div className="hero-badge">Proceso seguro</div>
        </section>

        <section className="status-card">
          <div className="status-row">
            <h2>Estado de revisión</h2>
            {statusLoading ? (
              <span className="status-chip status-empty">Verificando...</span>
            ) : (
              <span className={`status-chip ${statusTone}`}>{statusLabel}</span>
            )}
          </div>

          {estado === 'rechazado' && statusData?.verificacion?.observaciones_admin && (
            <p className="status-observation">
              Observaciones del administrador: {statusData.verificacion.observaciones_admin}
            </p>
          )}
        </section>

        <form onSubmit={onSubmit} className="verification-form">
          <h2>Información del comercio</h2>

          <div className="field-grid two-cols">
            <label>
              <span>Nombre del comercio</span>
              <input
                name="nombre_comercio"
                placeholder="Ej. Boutique Santander"
                value={form.nombre_comercio}
                onChange={onChange}
                required
              />
            </label>

            <label>
              <span>Razón social (opcional)</span>
              <input
                name="razon_social"
                placeholder="Ej. Boutique Santander S.A.S"
                value={form.razon_social}
                onChange={onChange}
              />
            </label>
          </div>

          <div className="field-grid three-cols">
            <label>
              <span>Tipo de documento</span>
              <select name="tipo_documento" value={form.tipo_documento} onChange={onChange} required>
                <option value="NIT">NIT</option>
                <option value="CC">Cédula de ciudadanía</option>
                <option value="CE">Cédula de extranjería</option>
              </select>
            </label>

            <label>
              <span>Número de documento</span>
              <input
                name="numero_documento"
                placeholder="Ej. 900123456"
                value={form.numero_documento}
                onChange={onChange}
                required
              />
            </label>

            <label>
              <span>Registro cámara de comercio</span>
              <input
                name="numero_registro_camara"
                placeholder="Opcional"
                value={form.numero_registro_camara}
                onChange={onChange}
              />
            </label>
          </div>

          <h2>Soportes en URL pública</h2>
          <div className="field-grid one-col">
            <label>
              <span>URL documento de identidad</span>
              <input
                type="url"
                name="url_documento_identidad"
                placeholder="https://..."
                value={form.url_documento_identidad}
                onChange={onChange}
                required
              />
            </label>

            <label>
              <span>URL certificado cámara de comercio</span>
              <input
                type="url"
                name="url_documento_camara_comercio"
                placeholder="https://..."
                value={form.url_documento_camara_comercio}
                onChange={onChange}
                required
              />
            </label>

            <label>
              <span>URL RUT</span>
              <input
                type="url"
                name="url_documento_rut"
                placeholder="https://..."
                value={form.url_documento_rut}
                onChange={onChange}
                required
              />
            </label>
          </div>

          <div className="actions-row">
            <button type="submit" disabled={loading} className="primary-btn">
              {loading ? 'Enviando documentación...' : 'Enviar documentación legal'}
            </button>

            {estado === 'aprobado' && (
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="secondary-btn"
              >
                Ir al panel de emprendedor
              </button>
            )}
          </div>

          {message && <p className="feedback-message">{message}</p>}
        </form>
      </main>

      <style jsx>{`
        .verification-page {
          --brand-gold: #d4af37;
          --brand-gold-soft: color-mix(in srgb, var(--brand-gold) 28%, transparent);
          --ink-strong: var(--color-text-primary, #141414);
          --ink-soft: var(--color-text-secondary, #414141);
          --line: color-mix(in srgb, var(--color-border, #d9d9d9) 78%, transparent);
          --surface: var(--color-bg-primary, #ffffff);
          --surface-alt: var(--color-bg-secondary, #f7f7f2);
          --approved: #1f8f53;
          --pending: #996d00;
          --rejected: #b7403d;

          max-width: 980px;
          margin: 0 auto;
          padding: 2rem 1rem 3rem;
          color: var(--ink-strong);
          font-family: "Segoe UI", "Avenir Next", sans-serif;
        }

        .hero-card {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          padding: 1.25rem;
          border-radius: 16px;
          border: 1px solid var(--line);
          background: linear-gradient(120deg, var(--surface) 0%, var(--surface-alt) 100%);
          box-shadow: 0 10px 26px var(--color-shadow, rgba(0, 0, 0, 0.08));
          margin-bottom: 1rem;
        }

        .hero-card h1 {
          margin: 0 0 0.4rem;
          font-size: clamp(1.4rem, 3vw, 2rem);
          letter-spacing: 0.01em;
        }

        .hero-card p {
          margin: 0;
          color: var(--ink-soft);
          line-height: 1.4;
        }

        .helper-note {
          margin-top: 0.5rem !important;
          font-size: 0.92rem;
        }

        .hero-badge {
          align-self: flex-start;
          padding: 0.45rem 0.75rem;
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.78rem;
          color: #6f5200;
          background: var(--brand-gold-soft);
          border: 1px solid color-mix(in srgb, var(--brand-gold) 42%, transparent);
          white-space: nowrap;
        }

        .status-card,
        .verification-form {
          border: 1px solid var(--line);
          border-radius: 16px;
          background: var(--surface);
          box-shadow: 0 8px 24px var(--color-shadow, rgba(0, 0, 0, 0.06));
        }

        .status-card {
          padding: 1rem 1.2rem;
          margin-bottom: 1rem;
        }

        .status-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }

        .status-row h2 {
          margin: 0;
          font-size: 1rem;
        }

        .status-chip {
          padding: 0.32rem 0.78rem;
          border-radius: 999px;
          font-size: 0.82rem;
          font-weight: 700;
          border: 1px solid transparent;
        }

        .status-approved {
          color: var(--approved);
          background: rgba(31, 143, 83, 0.12);
          border-color: rgba(31, 143, 83, 0.28);
        }

        .status-pending {
          color: var(--pending);
          background: rgba(153, 109, 0, 0.12);
          border-color: rgba(153, 109, 0, 0.28);
        }

        .status-rejected {
          color: var(--rejected);
          background: rgba(183, 64, 61, 0.12);
          border-color: rgba(183, 64, 61, 0.28);
        }

        .status-empty {
          color: var(--ink-soft);
          background: color-mix(in srgb, var(--color-text-secondary, #6a6a6a) 16%, transparent);
          border-color: color-mix(in srgb, var(--color-text-secondary, #6a6a6a) 30%, transparent);
        }

        .status-observation {
          margin: 0.75rem 0 0;
          padding: 0.75rem;
          border-radius: 10px;
          background: rgba(183, 64, 61, 0.06);
          border: 1px solid rgba(183, 64, 61, 0.2);
          color: #6f2321;
          font-size: 0.94rem;
        }

        .verification-form {
          padding: 1.1rem 1.2rem 1.25rem;
        }

        .verification-form h2 {
          margin: 0.35rem 0 0.75rem;
          font-size: 1.02rem;
        }

        .field-grid {
          display: grid;
          gap: 0.8rem;
          margin-bottom: 1rem;
        }

        .field-grid.two-cols {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .field-grid.three-cols {
          grid-template-columns: 1fr 1fr 1fr;
        }

        .field-grid.one-col {
          grid-template-columns: 1fr;
        }

        label {
          display: grid;
          gap: 0.35rem;
        }

        label span {
          font-size: 0.86rem;
          font-weight: 600;
          color: var(--ink-soft);
        }

        input,
        select {
          border: 1px solid var(--line);
          border-radius: 10px;
          padding: 0.62rem 0.75rem;
          font-size: 0.95rem;
          background: var(--surface);
          color: var(--ink-strong);
          outline: none;
          transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }

        input:focus,
        select:focus {
          border-color: var(--brand-gold);
          box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.2);
        }

        .actions-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.7rem;
          margin-top: 0.2rem;
        }

        .primary-btn,
        .secondary-btn {
          border: none;
          border-radius: 10px;
          font-weight: 700;
          padding: 0.72rem 1rem;
          cursor: pointer;
        }

        .primary-btn {
          color: #1c1500;
          background: linear-gradient(120deg, #d4af37 0%, #f0d575 100%);
          box-shadow: 0 8px 20px rgba(212, 175, 55, 0.3);
        }

        .primary-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .secondary-btn {
          color: #ffffff;
          background: #1f6c5d;
        }

        .feedback-message {
          margin: 0.8rem 0 0;
          font-weight: 600;
          color: var(--ink-soft);
        }

        :global([data-theme='dark']) .hero-badge {
          color: #f4e8bb;
        }

        :global([data-theme='dark']) .status-observation {
          color: #ffc6c4;
          background: rgba(183, 64, 61, 0.18);
          border-color: rgba(183, 64, 61, 0.34);
        }

        :global([data-theme='dark']) .secondary-btn {
          background: #2c8c79;
        }

        @media (max-width: 900px) {
          .field-grid.two-cols,
          .field-grid.three-cols {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .verification-page {
            padding: 1rem 0.75rem 2rem;
          }

          .hero-card,
          .status-card,
          .verification-form {
            border-radius: 12px;
          }

          .hero-card {
            flex-direction: column;
          }
        }
      `}</style>
    </>
  );
}
