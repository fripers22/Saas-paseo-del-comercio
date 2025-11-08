import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo } from 'react';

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

  const abrirModal = useCallback((mostrarRegistroInicial: boolean = false) => {
    setMostrarRegistro(mostrarRegistroInicial);
    setModalAbierto(true);
  }, []);

  const cerrarModal = useCallback(() => {
    setModalAbierto(false);
    setMostrarRegistro(false);
  }, []);

  const cambiarVista = useCallback((mostrarRegistro: boolean) => {
    setMostrarRegistro(mostrarRegistro);
  }, []);

  const contextValue = useMemo(() => ({
    modalAbierto,
    mostrarRegistro,
    abrirModal,
    cerrarModal,
    cambiarVista
  }), [modalAbierto, mostrarRegistro, abrirModal, cerrarModal, cambiarVista]);

  return (
    <AuthModalContext.Provider value={contextValue}>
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