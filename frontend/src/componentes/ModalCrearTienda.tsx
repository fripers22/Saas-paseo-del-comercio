import React, { useState } from "react";
import FormularioCrearTienda from "./FormularioCrearTienda";

const ModalCrearTienda: React.FC<{ abierto: boolean; cerrar: () => void }> = ({ abierto, cerrar }) => {
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Crear Tienda</h2>
          <button onClick={cerrar} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
        </div>
        <div className="p-6">
          <FormularioCrearTienda />
        </div>
      </div>
    </div>
  );
};

export default ModalCrearTienda;
