import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AuthModalContextType {
  modalAbierto: boolean;
  mostrarRegistro: boolean;
  abrirModal: (mostrarRegistro?: boolean) => void;
  cerrarModal: () => void;
  cambiarVista: (mostrarRegistro: boolean) => void;
}

const AuthModalContext = createContext<AuthModalContextType | undefined>(undefined);

export const ProveedorAuthModal: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [mostrarRegistro, setMostrarRegistro] = useState(false);

  const abrirModal = (mostrarRegistroInicial: boolean = false) => {
    setMostrarRegistro(mostrarRegistroInicial);
    setModalAbierto(true);
    console.log('🔓 Modal abierto - vista:', mostrarRegistroInicial ? 'registro' : 'login');
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setMostrarRegistro(false);
    console.log('🔒 Modal cerrado');
  };

  const cambiarVista = (mostrarRegistro: boolean) => {
    setMostrarRegistro(mostrarRegistro);
  };

  return (
    <AuthModalContext.Provider value={{
      modalAbierto,
      mostrarRegistro,
      abrirModal,
      cerrarModal,
      cambiarVista
    }}>
      {children}
    </AuthModalContext.Provider>
  );
};

export const usarAuthModal = () => {
  const context = useContext(AuthModalContext);
  if (context === undefined) {
    throw new Error('usarAuthModal debe ser usado dentro de ProveedorAuthModal');
  }
  return context;
};