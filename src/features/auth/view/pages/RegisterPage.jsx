'use client';

import React, { useState, useEffect } from 'react';
import { useNavigate } from '../../../../lib/navigation';
// CSS importado en _app.jsx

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

  // Quitar scroll al cargar el componente
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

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
    <div className="registro-root main-bg" style={{ overflow: 'hidden' }}>
      {/* Fondo simplificado con nuevos colores */}
      <div className="loginbackground" style={{ 
        backgroundColor: '#000000',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1
      }}>
        <div className="loginbackground-gridContainer">
          {/* Mantener algunas animaciones pero con nueva paleta */}
          <div className="box-root flex-flex" style={{ gridArea: 'top / start / 8 / end' }}>
            <div className="box-root" style={{ 
              backgroundImage: 'linear-gradient(transparent 0%, rgba(255, 255, 255, 0.1) 33%)', 
              flexGrow: 1 
            }}></div>
          </div>
          <div className="box-root flex-flex" style={{ gridArea: '4 / 2 / auto / 5' }}>
            <div className="box-root box-divider--light-all-2 animationLeftRight tans3s" style={{ 
              flexGrow: 1,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              border: '1px solid rgba(255, 255, 255, 0.3)'
            }}></div>
          </div>
          <div className="box-root flex-flex" style={{ gridArea: '7 / start / auto / 4' }}>
            <div className="box-root box-background--white animationLeftRight" style={{ 
              flexGrow: 1,
              backgroundColor: 'rgba(255, 255, 255, 0.1)'
            }}></div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="box-root flex-flex flex-direction--column" style={{ 
        flexGrow: 1, 
        zIndex: 9,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {/* Logo y título */}
        <div className="registro-container text-c animated flipInX" style={{ marginTop: '-50px' }}>
          <div>
            <h1 className="logo-badge" style={{ color: '#ffffff' }}>
              <span className="fa fa-user-circle">🛍️</span>
            </h1>
          </div>
          <h3 className="margin-t" style={{ color: '#ffffff', fontSize: '1.8rem' }}>
            Paseo del Comercio
          </h3>
          <p style={{ color: '#ffffff', fontSize: '1.1rem' }}>Crear Cuenta</p>
        </div>

        {/* Formulario - CONTENEDOR AGRANDADO */}
        <div className="formbg-outer" style={{ 
          width: '90%',
          maxWidth: '550px',
          margin: '0 auto'
        }}>
          <div className="formbg" style={{ 
            backgroundColor: '#ffffff',
            borderRadius: '15px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
          }}>
            <div className="formbg-inner" style={{ 
              padding: '40px 48px'
            }}>
              <div className="container-content">
                
                {error && (
                  <div className="error-message" style={{
                    backgroundColor: 'rgba(255, 87, 87, 0.1)',
                    border: '1px solid #ff5757',
                    color: '#ff0000',
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                    textAlign: 'center',
                    fontSize: '0.95rem'
                  }}>
                    ⚠️ {error}
                  </div>
                )}

                <form id="stripe-registro" onSubmit={handleSubmit} className="margin-t">
                  <div className="field padding-bottom--24">
                    <label htmlFor="nombre" style={{ 
                      color: '#000000',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      marginBottom: '8px',
                      display: 'block'
                    }}>
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      id="nombre"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Juan Pérez"
                      required
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        color: '#000000',
                        backgroundColor: '#ffffff',
                        transition: 'border 0.3s ease'
                      }}
                    />
                  </div>
                  
                  <div className="field padding-bottom--24">
                    <label htmlFor="email" style={{ 
                      color: '#000000',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      marginBottom: '8px',
                      display: 'block'
                    }}>
                      Correo Electrónico *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="tucorreo@ejemplo.com"
                      required
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        color: '#000000',
                        backgroundColor: '#ffffff',
                        transition: 'border 0.3s ease'
                      }}
                    />
                  </div>

                  <div className="field padding-bottom--24">
                    <label htmlFor="telefono" style={{ 
                      color: '#000000',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      marginBottom: '8px',
                      display: 'block'
                    }}>
                      Teléfono (Opcional)
                    </label>
                    <input
                      type="tel"
                      id="telefono"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="+52 123 456 7890"
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        color: '#000000',
                        backgroundColor: '#ffffff',
                        transition: 'border 0.3s ease'
                      }}
                    />
                  </div>

                  <div className="field padding-bottom--24">
                    <label htmlFor="password" style={{ 
                      color: '#000000',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      marginBottom: '8px',
                      display: 'block'
                    }}>
                      Contraseña *
                    </label>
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
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        color: '#000000',
                        backgroundColor: '#ffffff',
                        transition: 'border 0.3s ease'
                      }}
                    />
                    <small style={{
                      display: 'block',
                      marginTop: '6px',
                      fontSize: '0.85rem',
                      color: '#666666'
                    }}>
                      Mínimo 6 caracteres
                    </small>
                  </div>

                  <div className="field padding-bottom--24">
                    <label htmlFor="confirmPassword" style={{ 
                      color: '#000000',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      marginBottom: '8px',
                      display: 'block'
                    }}>
                      Confirmar Contraseña *
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="••••••••"
                      required
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        color: '#000000',
                        backgroundColor: '#ffffff',
                        transition: 'border 0.3s ease'
                      }}
                    />
                  </div>

                  <div className="field field-checkbox padding-bottom--32 flex-flex align-center">
                    <label htmlFor="aceptarTerminos" style={{ 
                      color: '#000000',
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        id="aceptarTerminos"
                        name="aceptarTerminos"
                        checked={aceptarTerminos}
                        onChange={(e) => setAceptarTerminos(e.target.checked)}
                        required
                        style={{
                          width: '18px',
                          height: '18px',
                          cursor: 'pointer'
                        }}
                      />
                      Acepto los{' '}
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/terminos');
                        }}
                        style={{ 
                          color: '#000000',
                          textDecoration: 'underline',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        Términos y Condiciones
                      </a>{' '}
                      y la{' '}
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/privacidad');
                        }}
                        style={{ 
                          color: '#000000',
                          textDecoration: 'underline',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        Política de Privacidad
                      </a>{' '}
                      *
                    </label>
                  </div>

                  <div className="field padding-bottom--24">
                    <button 
                      type="submit" 
                      className="form-button button-l margin-b"
                      disabled={isLoading}
                      style={{
                        width: '100%',
                        padding: '16px',
                        backgroundColor: isLoading ? '#666666' : '#000000',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        fontWeight: '600',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {isLoading ? 'Creando Cuenta...' : 'Registrarse'}
                    </button>
                  </div>

                  <div className="already-account-section margin-b-24 text-center">
                    <p style={{
                      color: '#000000',
                      marginBottom: '15px',
                      fontSize: '0.95rem'
                    }}>
                      ¿Ya eres parte de nuestra comunidad?
                    </p>
                    <a 
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/login');
                      }}
                      className="login-redirect-btn"
                      style={{
                        display: 'inline-block',
                        padding: '12px 28px',
                        background: 'transparent',
                        border: '2px solid #000000',
                        color: '#000000',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        fontWeight: '600',
                        fontSize: '0.95rem',
                        transition: 'all 0.3s ease',
                        cursor: 'pointer'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = '#000000';
                        e.target.style.color = '#ffffff';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'transparent';
                        e.target.style.color = '#000000';
                      }}
                    >
                      🔓 ¿Ya tienes cuenta? ¡Inicia sesión!
                    </a>
                  </div>

                  <div className="field">
                    <button 
                      type="button"
                      onClick={handleDemoRegistro}
                      style={{
                        width: '100%',
                        padding: '14px',
                        backgroundColor: 'transparent',
                        border: '2px dashed #cccccc',
                        color: '#666666',
                        borderRadius: '8px',
                        fontSize: '0.95rem',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        marginTop: '10px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.borderColor = '#000000';
                        e.target.style.color = '#000000';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.borderColor = '#cccccc';
                        e.target.style.color = '#666666';
                      }}
                    >
                      Cargar Datos de Demostración
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          
          {/* Footer con enlaces */}
          <div className="footer-link" style={{ 
            paddingTop: '30px',
            textAlign: 'center'
          }}>
            {/* Beneficios del registro */}
            <div className="benefits-section" style={{
              marginTop: '25px',
              padding: '20px',
              background: '#f8f8f8',
              borderRadius: '10px',
              textAlign: 'left',
              border: '1px solid #e0e0e0'
            }}>
              <h4 style={{ 
                color: '#000000',
                marginBottom: '15px',
                fontSize: '1.1rem'
              }}>
                ✨ Beneficios de registrarte:
              </h4>
              <ul className="benefits-list" style={{ 
                listStyle: 'none',
                paddingLeft: '0',
                fontSize: '0.9rem'
              }}>
                <li style={{ 
                  marginBottom: '10px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  color: '#000000'
                }}>
                  <span style={{ color: '#000000', fontSize: '1.2rem' }}>🏪</span>
                  <span>Crea tu tienda virtual personalizada</span>
                </li>
                <li style={{ 
                  marginBottom: '10px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  color: '#000000'
                }}>
                  <span style={{ color: '#000000', fontSize: '1.2rem' }}>📦</span>
                  <span>Gestiona productos ilimitados</span>
                </li>
                <li style={{ 
                  marginBottom: '10px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  color: '#000000'
                }}>
                  <span style={{ color: '#000000', fontSize: '1.2rem' }}>📊</span>
                  <span>Accede a estadísticas de ventas</span>
                </li>
                <li style={{ 
                  marginBottom: '10px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  color: '#000000'
                }}>
                  <span style={{ color: '#000000', fontSize: '1.2rem' }}>🔗</span>
                  <span>Comparte tu tienda con clientes</span>
                </li>
                <li style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  color: '#000000'
                }}>
                  <span style={{ color: '#000000', fontSize: '1.2rem' }}>💬</span>
                  <span>Recibe consultas directamente</span>
                </li>
              </ul>
            </div>

            <div className="listing padding-top--24 padding-bottom--24 flex-flex center-center" style={{ gap: '20px' }}>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/terminos');
                }}
                style={{ 
                  color: '#000000',
                  textDecoration: 'none',
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                Términos
              </a>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/privacidad');
                }}
                style={{ 
                  color: '#000000',
                  textDecoration: 'none',
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                Privacidad
              </a>
            </div>
            <p style={{ 
              color: '#666666',
              fontSize: '0.85rem',
              marginTop: '10px'
            }}>
              Paseo del Comercio © {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
