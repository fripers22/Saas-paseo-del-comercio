import { ProveedorAuth } from './contextos/ContextoAuth';
import { ProveedorAuthModal } from './contextos/ContextoAuthModal'; // ← Nuevo
import { ProveedorContextoFiltros } from './contextos/ContextoFiltros';
import Encabezado from './componentes/diseno/Encabezado';
import BarraFiltros from './componentes/diseno/BarraFiltros';
import ElementosDestacados from './componentes/secciones/ElementosDestacados';
import CategoriaSeccion from './componentes/secciones/CategoriaSeccion';
import { AuthModal } from './componentes/auth/AuthModal';
import ModalCrearTienda from './componentes/ModalCrearTienda';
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