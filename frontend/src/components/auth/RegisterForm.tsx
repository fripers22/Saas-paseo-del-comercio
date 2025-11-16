import React, { useState, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/auth.css';

export const FormularioRegistro: React.FC = () => {
  const [datos, setDatos] = useState({
    email: '',
    username: '',
    telefono: '',
    password: '',
    confirmarPassword: ''
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const { registro } = useAuth();

  // Calcular la seguridad de la contraseña
  const seguridadPassword = useMemo(() => {
    const password = datos.password;
    if (!password) return { nivel: 0, texto: '', color: '', porcentaje: 0 };

    let puntos = 0;
    
    // Longitud
    if (password.length >= 6) puntos += 20;
    if (password.length >= 8) puntos += 10;
    if (password.length >= 12) puntos += 10;
    
    // Complejidad
    if (/[a-z]/.test(password)) puntos += 15; // Minúsculas
    if (/[A-Z]/.test(password)) puntos += 15; // Mayúsculas
    if (/[0-9]/.test(password)) puntos += 15; // Números
    if (/[^a-zA-Z0-9]/.test(password)) puntos += 15; // Caracteres especiales
    
    // Determinar nivel
    if (puntos < 40) {
      return { nivel: 1, texto: 'Débil', color: 'bg-red-500', porcentaje: 25 };
    } else if (puntos < 60) {
      return { nivel: 2, texto: 'Regular', color: 'bg-orange-500', porcentaje: 50 };
    } else if (puntos < 80) {
      return { nivel: 3, texto: 'Buena', color: 'bg-yellow-500', porcentaje: 75 };
    } else {
      return { nivel: 4, texto: 'Muy segura', color: 'bg-green-500', porcentaje: 100 };
    }
  }, [datos.password]);

  const manejarCambio = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDatos({
      ...datos,
      [e.target.name]: e.target.value
    });
  };

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validaciones
    if (datos.password !== datos.confirmarPassword) {
      setError('❌ Las contraseñas no coinciden');
      return;
    }

    if (datos.password.length < 6) {
      setError('❌ La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setCargando(true);

    try {
      // Enviar solo los datos necesarios al backend
      const { confirmarPassword, ...datosEnvio } = datos;
      await registro(datosEnvio);
    } catch (err) {
      // Capturar el mensaje de error específico del backend
      if (err instanceof Error) {
        const mensaje = err.message.toLowerCase();
        
        // Verificar primero si el correo ya está registrado (incluye la palabra "correo")
        if (mensaje.includes('ya está registrado') || mensaje.includes('ya existe')) {
          setError('❌ Este correo electrónico ya está registrado. Intenta iniciar sesión.');
        } else if (mensaje.includes('username')) {
          setError('❌ El nombre de usuario ya está en uso.');
        } else if (mensaje.includes('email') && !mensaje.includes('registrado')) {
          setError('❌ El correo electrónico no es válido.');
        } else {
          setError(`❌ ${err.message}`);
        }
      } else {
        setError('❌ Error al registrar usuario. Intenta nuevamente.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="w-full">
      {error && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={manejarSubmit} className="space-y-6">
        <div className="group">
          <label htmlFor="username" className="label-container flex items-center text-base font-semibold text-gray-700 mb-2 group-hover:text-gray-900 transition-colors duration-300">
            <span className="inline-block mr-2 animate-emoji-1">👤</span>
            <span className="animate-label">Nombre de Usuario</span>
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-6 w-6 text-gray-400 group-hover:text-yellow-500 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={datos.username}
              onChange={manejarCambio}
              className="block w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 hover:border-gray-400 transition-all duration-300 ease-in-out"
              placeholder="Tu nombre de usuario"
            />
          </div>
        </div>

        <div className="group">
          <label htmlFor="email" className="label-container flex items-center text-base font-semibold text-gray-700 mb-2 group-hover:text-gray-900 transition-colors duration-300">
            <span className="inline-block mr-2 animate-emoji-2">📧</span>
            <span className="animate-label">Correo electrónico</span>
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-6 w-6 text-gray-400 group-hover:text-yellow-500 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={datos.email}
              onChange={manejarCambio}
              className="block w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 hover:border-gray-400 transition-all duration-300 ease-in-out"
              placeholder="tu@ejemplo.com"
            />
          </div>
        </div>

        <div className="group">
          <label htmlFor="telefono" className="label-container flex items-center text-base font-semibold text-gray-700 mb-2 group-hover:text-gray-900 transition-colors duration-300">
            <span className="inline-block mr-2 animate-emoji-3">📱</span>
            <span className="animate-label">Teléfono <span className="text-gray-500 font-normal text-sm">(Opcional)</span></span>
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-6 w-6 text-gray-400 group-hover:text-yellow-500 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
              </svg>
            </div>
            <input
              id="telefono"
              name="telefono"
              type="tel"
              autoComplete="tel"
              value={datos.telefono}
              onChange={manejarCambio}
              className="block w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 hover:border-gray-400 transition-all duration-300 ease-in-out"
              placeholder="+57 300 123 4567"
            />
          </div>
        </div>

        <div className="group">
          <label htmlFor="password" className="label-container flex items-center text-base font-semibold text-gray-700 mb-2 group-hover:text-gray-900 transition-colors duration-300">
            <span className="inline-block mr-2 animate-emoji-4">🔒</span>
            <span className="animate-label">Contraseña</span>
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-6 w-6 text-gray-400 group-hover:text-yellow-500 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              value={datos.password}
              onChange={manejarCambio}
              className="block w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 hover:border-gray-400 transition-all duration-300 ease-in-out"
              placeholder="••••••••"
              minLength={6}
            />
          </div>
          
          {/* Barra de seguridad de contraseña */}
          {datos.password && (
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">
                  Seguridad de la contraseña:
                </span>
                <span className={`text-sm font-bold ${
                  seguridadPassword.nivel === 1 ? 'text-red-600' :
                  seguridadPassword.nivel === 2 ? 'text-orange-600' :
                  seguridadPassword.nivel === 3 ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {seguridadPassword.texto}
                </span>
              </div>
              
              {/* Barra de progreso */}
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${seguridadPassword.color}`}
                  style={{ width: `${seguridadPassword.porcentaje}%` }}
                >
                  <div className="h-full w-full animate-pulse opacity-50"></div>
                </div>
              </div>
              
              {/* Requisitos de contraseña */}
              <div className="mt-3 space-y-1 text-xs">
                <div className={`flex items-center ${datos.password.length >= 8 ? 'text-green-600' : 'text-gray-500'}`}>
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    {datos.password.length >= 8 ? (
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    ) : (
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    )}
                  </svg>
                  Al menos 8 caracteres
                </div>
                <div className={`flex items-center ${/[A-Z]/.test(datos.password) ? 'text-green-600' : 'text-gray-500'}`}>
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    {/[A-Z]/.test(datos.password) ? (
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    ) : (
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    )}
                  </svg>
                  Una letra mayúscula
                </div>
                <div className={`flex items-center ${/[0-9]/.test(datos.password) ? 'text-green-600' : 'text-gray-500'}`}>
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    {/[0-9]/.test(datos.password) ? (
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    ) : (
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    )}
                  </svg>
                  Un número
                </div>
                <div className={`flex items-center ${/[^a-zA-Z0-9]/.test(datos.password) ? 'text-green-600' : 'text-gray-500'}`}>
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    {/[^a-zA-Z0-9]/.test(datos.password) ? (
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    ) : (
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    )}
                  </svg>
                  Un carácter especial (!@#$%^&*)
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="group">
          <label htmlFor="confirmarPassword" className="label-container flex items-center text-base font-semibold text-gray-700 mb-2 group-hover:text-gray-900 transition-colors duration-300">
            <span className="inline-block mr-2 animate-emoji-5">🔐</span>
            <span className="animate-label">Confirmar Contraseña</span>
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-6 w-6 text-gray-400 group-hover:text-yellow-500 transition-colors duration-300" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              id="confirmarPassword"
              name="confirmarPassword"
              type="password"
              autoComplete="new-password"
              required
              value={datos.confirmarPassword}
              onChange={manejarCambio}
              className="block w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 hover:border-gray-400 transition-all duration-300 ease-in-out"
              placeholder="••••••••"
            />
          </div>
          
          {/* Indicador de coincidencia de contraseñas */}
          {datos.confirmarPassword && (
            <div className="mt-2 flex items-center">
              {datos.password === datos.confirmarPassword ? (
                <div className="flex items-center text-green-600 text-sm font-medium">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Las contraseñas coinciden
                </div>
              ) : (
                <div className="flex items-center text-red-600 text-sm font-medium">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  Las contraseñas no coinciden
                </div>
              )}
            </div>
          )}
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={cargando}
            className="group relative w-full flex justify-center py-5 px-6 border border-transparent text-lg font-bold rounded-xl text-white bg-black hover:bg-gray-800 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-yellow-500 transition-all duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg hover:shadow-xl"
          >
            {cargando ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creando cuenta...
              </>
            ) : (
              <span className="flex items-center">
                <span>Registrarse como Cliente</span>
                <svg className="ml-2 w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};