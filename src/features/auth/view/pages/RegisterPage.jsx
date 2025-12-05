// src/features/auth/view/pages/RegisterPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './RegisterPage.css';

function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: '',
    telefono: ''
  });
  const [aceptarTerminos, setAceptarTerminos] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Validaciones
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (!aceptarTerminos) {
      setError('Debes aceptar los términos y condiciones');
      return;
    }

    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setIsLoading(true);

    // Simular registro (2 segundos)
    setTimeout(() => {
      // Crear objeto de usuario
      const nuevoUsuario = {
        id: Date.now(),
        nombre: formData.nombre,
        email: formData.email,
        telefono: formData.telefono || '',
        password: formData.password, // ¡En producción esto debería estar encriptado!
        fechaRegistro: new Date().toISOString(),
        tiendaCreada: false
      };

      // Guardar en localStorage
      localStorage.setItem('currentUser', JSON.stringify(nuevoUsuario));
      
      // También guardar en lista de usuarios (para login futuro)
      const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
      usuarios.push(nuevoUsuario);
      localStorage.setItem('usuarios', JSON.stringify(usuarios));

      setIsLoading(false);
      
      // Mostrar mensaje y redirigir
      alert(`¡Registro exitoso, ${formData.nombre}! 🎉\nAhora puedes crear tu tienda.`);
      navigate('/crear-tienda');
    }, 2000);
  };

  const handleDemoRegistro = () => {
    setFormData({
      nombre: 'Juan Pérez',
      email: 'juan@ejemplo.com',
      password: 'demo123',
      confirmPassword: 'demo123',
      telefono: '+52 123 456 7890'
    });
    setAceptarTerminos(true);
    alert('Datos de demostración cargados. Haz clic en "Registrarse".');
  };

  return (
    <div className="registro-root main-bg">
      {/* Fondo con animaciones (mismo que login) */}
      <div className="loginbackground">
        <div className="loginbackground-gridContainer">
          <div className="box-root flex-flex" style={{ gridArea: 'top / start / 8 / end' }}>
            <div className="box-root" style={{ backgroundImage: 'linear-gradient(transparent 0%, rgba(33, 33, 33, 0.1) 33%)', flexGrow: 1 }}></div>
          </div>
          <div className="box-root flex-flex" style={{ gridArea: '4 / 2 / auto / 5' }}>
            <div className="box-root box-divider--light-all-2 animationLeftRight tans3s" style={{ flexGrow: 1 }}></div>
          </div>
          <div className="box-root flex-flex" style={{ gridArea: '6 / start / auto / 2' }}>
            <div className="box-root box-background--gold800" style={{ flexGrow: 1 }}></div>
          </div>
          <div className="box-root flex-flex" style={{ gridArea: '7 / start / auto / 4' }}>
            <div className="box-root box-background--gold animationLeftRight" style={{ flexGrow: 1 }}></div>
          </div>
          <div className="box-root flex-flex" style={{ gridArea: '8 / 4 / auto / 6' }}>
            <div className="box-root box-background--gray100 animationLeftRight tans3s" style={{ flexGrow: 1 }}></div>
          </div>
          <div className="box-root flex-flex" style={{ gridArea: '2 / 15 / auto / end' }}>
            <div className="box-root box-background--gold200 animationRightLeft tans4s" style={{ flexGrow: 1 }}></div>
          </div>
          <div className="box-root flex-flex" style={{ gridArea: '3 / 14 / auto / end' }}>
            <div className="box-root box-background--gold animationRightLeft" style={{ flexGrow: 1 }}></div>
          </div>
          <div className="box-root flex-flex" style={{ gridArea: '4 / 17 / auto / 20' }}>
            <div className="box-root box-background--gray100 animationRightLeft tans4s" style={{ flexGrow: 1 }}></div>
          </div>
          <div className="box-root flex-flex" style={{ gridArea: '5 / 14 / auto / 17' }}>
            <div className="box-root box-divider--light-all-2 animationRightLeft tans3s" style={{ flexGrow: 1 }}></div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="box-root flex-flex flex-direction--column" style={{ flexGrow: 1, zIndex: 9 }}>
        {/* Logo y título */}
        <div className="registro-container text-c animated flipInX">
          <div>
            <h1 className="logo-badge text-whitesmoke">
              <span className="fa fa-user-circle">🛍️</span>
            </h1>
          </div>
          <h3 className="text-whitesmoke margin-t">Paseo del Comercio</h3>
          <p className="text-whitesmoke">Crear Cuenta</p>
        </div>

        {/* Formulario */}
        <div className="formbg-outer">
          <div className="formbg">
            <div className="formbg-inner padding-horizontal--48">
              <div className="container-content">
                
                {error && (
                  <div className="error-message" style={{
                    backgroundColor: 'rgba(255, 87, 87, 0.2)',
                    border: '1px solid #ff5757',
                    color: '#ffcccc',
                    padding: '10px',
                    borderRadius: '5px',
                    marginBottom: '15px',
                    textAlign: 'center'
                  }}>
                    ⚠️ {error}
                  </div>
                )}

                <form id="stripe-registro" onSubmit={handleSubmit} className="margin-t">
                  <div className="field padding-bottom--20">
                    <label htmlFor="nombre" className="text-whitesmoke">Nombre Completo *</label>
                    <input
                      type="text"
                      id="nombre"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Juan Pérez"
                      required
                    />
                  </div>
                  
                  <div className="field padding-bottom--20">
                    <label htmlFor="email" className="text-whitesmoke">Correo Electrónico *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="tucorreo@ejemplo.com"
                      required
                    />
                  </div>

                  <div className="field padding-bottom--20">
                    <label htmlFor="telefono" className="text-whitesmoke">Teléfono (Opcional)</label>
                    <input
                      type="tel"
                      id="telefono"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="+52 123 456 7890"
                    />
                  </div>

                  <div className="field padding-bottom--20">
                    <label htmlFor="password" className="text-whitesmoke">Contraseña *</label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="•••••••• (mínimo 6 caracteres)"
                      minLength="6"
                      required
                    />
                    <small className="form-hint text-darkyellow">
                      Mínimo 6 caracteres
                    </small>
                  </div>

                  <div className="field padding-bottom--20">
                    <label htmlFor="confirmPassword" className="text-whitesmoke">Confirmar Contraseña *</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <div className="field field-checkbox padding-bottom--24 flex-flex align-center">
                    <label htmlFor="aceptarTerminos" className="text-whitesmoke">
                      <input
                        type="checkbox"
                        id="aceptarTerminos"
                        name="aceptarTerminos"
                        checked={aceptarTerminos}
                        onChange={(e) => setAceptarTerminos(e.target.checked)}
                        required
                      />
                      Acepto los{' '}
                      <Link to="/terminos" className="text-darkyellow">
                        Términos y Condiciones
                      </Link>{' '}
                      y la{' '}
                      <Link to="/privacidad" className="text-darkyellow">
                        Política de Privacidad
                      </Link>{' '}
                      *
                    </label>
                  </div>

                  <div className="field padding-bottom--24">
                    <button 
                      type="submit" 
                      className="form-button button-l margin-b"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Creando Cuenta...' : 'Registrarse'}
                    </button>
                  </div>

                  <div className="already-account-section margin-b-20 text-center">
                    <p className="text-whitesmoke" style={{ marginBottom: '10px' }}>
                      ¿Ya eres parte de nuestra comunidad?
                    </p>
                    <Link 
                      to="/login" 
                      className="login-redirect-btn"
                      style={{
                        display: 'inline-block',
                        padding: '10px 25px',
                        background: 'transparent',
                        border: '2px solid #c9a227',
                        color: '#c9a227',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        fontWeight: 'bold',
                        fontSize: '1rem',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = '#c9a227';
                        e.target.style.color = '#1a1a1a';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'transparent';
                        e.target.style.color = '#c9a227';
                      }}
                    >
                      🔓 ¿Ya tienes cuenta? ¡Logeate!
                    </Link>
                  </div>

                  <div className="field">
                    <button 
                      type="button"
                      onClick={handleDemoRegistro}
                      className="demo-button"
                    >
                      Cargar Datos de Demostración
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          {/* Footer con enlaces */}
          <div className="footer-link padding-top--24">
            
            {/* Beneficios del registro */}
            <div className="benefits-section" style={{
              marginTop: '25px',
              padding: '15px',
              background: 'rgba(201, 162, 39, 0.1)',
              borderRadius: '8px',
              textAlign: 'left'
            }}>
              <h4 className="text-whitesmoke" style={{ marginBottom: '10px' }}>✨ Beneficios de registrarte:</h4>
              <ul className="benefits-list text-whitesmoke" style={{ 
                listStyle: 'none',
                paddingLeft: '0',
                fontSize: '0.9rem'
              }}>
                <li style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#c9a227' }}>🏪</span>
                  <span>Crea tu tienda virtual personalizada</span>
                </li>
                <li style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#c9a227' }}>📦</span>
                  <span>Gestiona productos ilimitados</span>
                </li>
                <li style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#c9a227' }}>📊</span>
                  <span>Accede a estadísticas de ventas</span>
                </li>
                <li style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#c9a227' }}>🔗</span>
                  <span>Comparte tu tienda con clientes</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#c9a227' }}>💬</span>
                  <span>Recibe consultas directamente</span>
                </li>
              </ul>
            </div>

            <div className="listing padding-top--24 padding-bottom--24 flex-flex center-center">
              <span className="text-whitesmoke">
                <Link to="/terminos" className="text-darkyellow">Términos</Link>
              </span>
              <span className="text-whitesmoke">
                <Link to="/privacidad" className="text-darkyellow">Privacidad</Link>
              </span>
            </div>
            <p className="margin-t text-whitesmoke text-center">
              <small>Paseo del Comercio © {new Date().getFullYear()}</small>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
