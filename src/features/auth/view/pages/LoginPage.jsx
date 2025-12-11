'use client';

import React, { useState, useEffect } from 'react';
import { useNavigate } from '../../../../lib/navigation';
// CSS importado en _app.jsx

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Quitar scroll al cargar el componente
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    // Validación básica
    if (!email || !password) {
      setError('Por favor, completa todos los campos');
      setIsLoading(false);
      return;
    }

    // Simulando autenticación
    setTimeout(() => {
      setIsLoading(false);
      // Verificar si el usuario existe en localStorage
      const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
      const usuarioEncontrado = usuarios.find(user => 
        user.email === email && user.password === password
      );

      if (usuarioEncontrado) {
        localStorage.setItem('currentUser', JSON.stringify(usuarioEncontrado));
        alert(`¡Bienvenido de nuevo, ${usuarioEncontrado.nombre}! 🎉`);
        // Redirigir al dashboard o crear tienda según corresponda
        if (usuarioEncontrado.tiendaCreada) {
          navigate('/dashboard');
        } else {
          navigate('/crear-tienda');
        }
      } else {
        setError('Credenciales incorrectas. Intenta con demo@ejemplo.com / demo123');
      }
    }, 1500);
  };

  const handleDemoLogin = () => {
    setEmail('demo@ejemplo.com');
    setPassword('demo123');
    setRememberMe(true);
    setError('');
    alert('Credenciales de demostración cargadas. Haz clic en "Iniciar Sesión".');
  };

  return (
    <div className="login-root main-bg" style={{ overflow: 'hidden' }}>
      {/* Fondo simplificado con nueva paleta */}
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
        <div className="login-container text-c animated flipInX" style={{ marginTop: '-50px' }}>
          <div>
            <h1 className="logo-badge" style={{ color: '#ffffff' }}>
              <span className="fa fa-user-circle">🛍️</span>
            </h1>
          </div>
          <h3 className="margin-t" style={{ color: '#ffffff', fontSize: '1.8rem' }}>
            Paseo del Comercio
          </h3>
          <p style={{ color: '#ffffff', fontSize: '1.1rem' }}>Iniciar Sesión</p>
        </div>

        {/* Formulario - CONTENEDOR AGRANDADO */}
        <div className="formbg-outer" style={{ 
          width: '90%',
          maxWidth: '500px',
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
                <span style={{ 
                  color: '#000000',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  display: 'block',
                  marginBottom: '25px',
                  textAlign: 'center'
                }}>
                  Ingresa a tu cuenta
                </span>
                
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

                <form id="stripe-login" onSubmit={handleSubmit} className="margin-t">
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
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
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
                      placeholder="tucorreo@ejemplo.com"
                      required
                    />
                  </div>
                  
                  <div className="field padding-bottom--24">
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}>
                      <label htmlFor="password" style={{ 
                        color: '#000000',
                        fontSize: '0.95rem',
                        fontWeight: '600'
                      }}>
                        Contraseña *
                      </label>
                      <div className="reset-pass">
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate('/recuperar-contrasena');
                          }}
                          style={{ 
                            color: '#666666',
                            textDecoration: 'underline',
                            fontSize: '0.85rem',
                            fontWeight: '500',
                            cursor: 'pointer'
                          }}
                        >
                          <small>¿Olvidaste tu contraseña?</small>
                        </a>
                      </div>
                    </div>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <div className="field field-checkbox padding-bottom--32 flex-flex align-center">
                    <label htmlFor="rememberMe" style={{ 
                      color: '#000000',
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        id="rememberMe"
                        name="rememberMe"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        style={{
                          width: '18px',
                          height: '18px',
                          cursor: 'pointer',
                          accentColor: '#000000'
                        }}
                      />
                      Recordar sesión
                    </label>
                  </div>

                  <div className="field padding-bottom--24">
                    <button 
                      type="submit" 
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
                      {isLoading ? 'Iniciando Sesión...' : 'Iniciar Sesión'}
                    </button>
                  </div>

                  <div className="field">
                    <button 
                      type="button"
                      onClick={handleDemoLogin}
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
                        transition: 'all 0.3s ease'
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
                      Usar Credenciales de Demostración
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
            <p style={{ 
              color: '#ffffff',
              fontSize: '1rem',
              marginBottom: '20px'
            }}>
              ¿No tienes una cuenta?{' '}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/registro');
                }}
                style={{ 
                  color: '#ffffff',
                  textDecoration: 'underline',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Regístrate aquí
              </a>
            </p>

            <div className="listing padding-top--24 padding-bottom--24 flex-flex center-center" style={{ 
              gap: '20px',
              marginBottom: '15px'
            }}>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/');
                }}
                style={{ 
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer'
                }}
              >
                ← Volver al Inicio
              </a>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/terminos');
                }}
                style={{ 
                  color: '#ffffff',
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
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                Privacidad
              </a>
            </div>
            
            <p style={{ 
              color: '#cccccc',
              fontSize: '0.85rem'
            }}>
              Paseo del Comercio © {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;

