import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './LoginPage.css';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulando autenticación
    setTimeout(() => {
      setIsLoading(false);
      alert('¡Inicio de sesión exitoso! (Demo)');
      // Redirigir a crear tienda después del login
      navigate('/crear-tienda');
    }, 1500);
  };

  const handleDemoLogin = () => {
    setEmail('demo@paseodelcomercio.com');
    setPassword('demo123');
    alert('Credenciales de demo cargadas. Haz clic en "Iniciar Sesión".');
  };

  return (
    <div className="login-root main-bg">
      {/* Fondo con animaciones */}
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
        <div className="login-container text-c animated flipInX">
          <div>
            <h1 className="logo-badge text-whitesmoke">
              <span className="fa fa-user-circle">🛍️</span>
            </h1>
          </div>
          <h3 className="text-whitesmoke margin-t">Paseo del Comercio</h3>
          <p className="text-whitesmoke">Iniciar Sesión</p>
        </div>

        {/* Formulario */}
        <div className="formbg-outer">
          <div className="formbg">
            <div className="formbg-inner padding-horizontal--48">
              <div className="container-content">
                <span className="padding-bottom--15 text-whitesmoke">Ingresa a tu cuenta</span>
                <form id="stripe-login" onSubmit={handleSubmit} className="margin-t">
                  <div className="field padding-bottom--24">
                    <label htmlFor="email" className="text-whitesmoke">Correo Electrónico</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-control"
                      placeholder="tucorreo@ejemplo.com"
                      required
                    />
                  </div>
                  
                  <div className="field padding-bottom--24">
                    <div className="grid--50-50">
                      <label htmlFor="password" className="text-whitesmoke">Contraseña</label>
                      <div className="reset-pass">
                        <Link to="/recuperar-contrasena" className="text-darkyellow">
                          <small>¿Olvidaste tu contraseña?</small>
                        </Link>
                      </div>
                    </div>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="form-control"
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <div className="field field-checkbox padding-bottom--24 flex-flex align-center">
                    <label htmlFor="rememberMe" className="text-whitesmoke">
                      <input
                        type="checkbox"
                        id="rememberMe"
                        name="rememberMe"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      Recordar sesión
                    </label>
                  </div>

                  <div className="field padding-bottom--24">
                    <button 
                      type="submit" 
                      className="form-button button-l margin-b"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Iniciando Sesión...' : 'Iniciar Sesión'}
                    </button>
                  </div>

                  <div className="field">
                    <button 
                      type="button"
                      onClick={handleDemoLogin}
                      className="demo-button"
                    >
                      Usar Credenciales de Demo
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Footer con enlaces */}
          <div className="footer-link padding-top--24">
            <span className="text-whitesmoke">
              ¿No tienes una cuenta?{' '}
              <Link to="/registro" className="text-darkyellow">
                Regístrate aquí
              </Link>
            </span>
            <div className="listing padding-top--24 padding-bottom--24 flex-flex center-center">
              <span className="text-whitesmoke">
                <Link to="/" className="text-darkyellow">← Volver al Inicio</Link>
              </span>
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

export default LoginPage;
