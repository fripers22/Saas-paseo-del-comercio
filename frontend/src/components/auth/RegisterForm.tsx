import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

export const FormularioRegistro: React.FC = () => {
  const [datos, setDatos] = useState({
    email: '',
    username: '',       // ← Cambiado de 'nombre' a 'username'
    telefono: '',
    password: '',
    confirmarPassword: ''
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  
  const { registro } = useAuth();

  const manejarCambio = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDatos({
      ...datos,
      [e.target.name]: e.target.value
    });
  };

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    console.log('📋 [RegisterForm] Submit iniciado');

    // Validaciones
    if (datos.password !== datos.confirmarPassword) {
      console.warn('⚠️ [RegisterForm] Las contraseñas no coinciden');
      setError('Las contraseñas no coinciden');
      return;
    }

    if (datos.password.length < 6) {
      console.warn('⚠️ [RegisterForm] Contraseña muy corta');
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setCargando(true);

    try {
      console.log('📤 [RegisterForm] Enviando datos de registro...');
      // Enviar solo los datos necesarios al backend
      const { confirmarPassword, ...datosEnvio } = datos;
      await registro(datosEnvio);
      console.log('✅ [RegisterForm] Registro completado exitosamente');
    } catch (err) {
      console.error('❌ [RegisterForm] Error en registro:', err);
      setError(err instanceof Error ? err.message : 'Error al registrar usuario');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Registrarse como Cliente</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <form onSubmit={manejarSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Nombre de Usuario
          </label>
          <input
            type="text"
            name="username"       // ← Cambiado de 'nombre' a 'username'
            value={datos.username}
            onChange={manejarCambio}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={datos.email}
            onChange={manejarCambio}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Teléfono (Opcional)
          </label>
          <input
            type="tel"
            name="telefono"
            value={datos.telefono}
            onChange={manejarCambio}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Contraseña
          </label>
          <input
            type="password"
            name="password"
            value={datos.password}
            onChange={manejarCambio}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            minLength={6}
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Confirmar Contraseña
          </label>
          <input
            type="password"
            name="confirmarPassword"
            value={datos.confirmarPassword}
            onChange={manejarCambio}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        
        <button
          type="submit"
          disabled={cargando}
          className="w-full bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50"
        >
          {cargando ? 'Registrando...' : 'Registrarse como Cliente'}
        </button>
      </form>
    </div>
  );
};