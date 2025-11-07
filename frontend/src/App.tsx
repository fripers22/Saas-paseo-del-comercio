import { ProveedorAuth } from './contexts/AuthContext';
import { ProveedorAuthModal } from './contexts/AuthModalContext'; // ← Nuevo
import { ProveedorContextoFiltros } from './contexts/FiltersContext';
import Encabezado from './components/design/Header';
import BarraFiltros from './components/design/FilterBar';
import ElementosDestacados from './components/sections/FeaturedItems';
import CategoriaSeccion from './components/sections/CategorySection';
import { AuthModal } from './components/auth/AuthModal';
import ModalCrearTienda from './components/CreateStoreModal';
import React, { useState } from 'react';

function App() {
  const [modalTiendaAbierto, setModalTiendaAbierto] = useState(false);

  const BotonCrearTienda = () => (
    <div className="flex justify-end p-4">
      <button
        className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 font-bold"
        onClick={() => setModalTiendaAbierto(true)}
      >
        Crear Tienda
      </button>
    </div>
  );

  return (
    <ProveedorAuth>
      <ProveedorAuthModal>
        <ProveedorContextoFiltros>
          <div className="min-h-screen" style={{ backgroundColor: '#feffda' }}>
            <Encabezado />
            <AuthModal />
            <main className="w-full">
              <BarraFiltros />
              <ElementosDestacados />
              <CategoriaSeccion />
              <BotonCrearTienda />
              <ModalCrearTienda abierto={modalTiendaAbierto} cerrar={() => setModalTiendaAbierto(false)} />
            </main>
          </div>
        </ProveedorContextoFiltros>
      </ProveedorAuthModal>
    </ProveedorAuth>
  );
}

export default App;