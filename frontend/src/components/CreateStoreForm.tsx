import React, { useState } from "react";

const categorias = [
  "Restaurante",
  "Electrónica",
  "Sistemas",
  "Librería",
  "Ropa",
  "Deportes",
  "Otros"
];

export default function FormularioCrearTienda() {
  const [form, setForm] = useState<{
    nombre: string;
    descripcion: string;
    categoria: string;
    direccion: string;
    latitud: string;
    longitud: string;
    contacto: string;
    correo_electronico: string;
    horario_apertura: string;
    horario_cierre: string;
    foto_perfil: File | null;
  }>({
    nombre: "",
    descripcion: "",
    categoria: "",
    direccion: "",
    latitud: "",
    longitud: "",
    contacto: "",
    correo_electronico: "",
    horario_apertura: "",
    horario_cierre: "",
    foto_perfil: null
  });

  // Para el mapa, puedes usar una librería como react-leaflet o Google Maps
  // Aquí solo se muestra el input de latitud/longitud

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (e.target instanceof HTMLInputElement && e.target.type === "file") {
      const input = e.target as HTMLInputElement;
      setForm((prev) => ({
        ...prev,
        [name]: (input.files && input.files[0]) || null
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === "foto_perfil" && value) {
        formData.append(key, value as File);
      } else if (value !== null) {
        formData.append(key, value as string);
      }
    });
    // Enviar la petición al backend y mantener la sesión
    try {
      const response = await fetch("http://localhost:5000/tienda/crear", {
        method: "POST",
        body: formData,
        credentials: "include"
      });
      const result = await response.json();
      if (response.ok) {
        alert("Tienda creada exitosamente");
        // @ts-ignore - Funciones globales para cerrar modal y actualizar
        if (typeof window.cerrarModalCrearTienda === 'function') window.cerrarModalCrearTienda();
        // @ts-ignore - Funciones globales para cerrar modal y actualizar
        if (typeof window.actualizarTiendas === 'function') window.actualizarTiendas();
      } else {
        alert(result.error || "Error al crear la tienda");
      }
    } catch (err) {
      alert("Error de conexión con el backend");
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white shadow-lg rounded-lg p-8">
      <h2 className="text-2xl font-bold mb-6 text-center">Crear Tienda</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="nombre" type="text" placeholder="Nombre de la tienda" required className="w-full p-2 border rounded" onChange={handleChange} />
        <textarea name="descripcion" placeholder="Descripción" required className="w-full p-2 border rounded" onChange={handleChange} />
        <select name="categoria" required className="w-full p-2 border rounded" onChange={handleChange}>
          <option value="">Selecciona una categoría</option>
          {categorias.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <input name="direccion" type="text" placeholder="Dirección completa" required className="w-full p-2 border rounded" onChange={handleChange} />
        <div className="flex gap-2">
          <input name="latitud" type="number" step="any" placeholder="Latitud" required className="w-1/2 p-2 border rounded" onChange={handleChange} />
          <input name="longitud" type="number" step="any" placeholder="Longitud" required className="w-1/2 p-2 border rounded" onChange={handleChange} />
        </div>
        <input name="contacto" type="text" placeholder="Contacto" required className="w-full p-2 border rounded" onChange={handleChange} />
        <input name="correo_electronico" type="email" placeholder="Correo electrónico" required className="w-full p-2 border rounded" onChange={handleChange} />
        <div className="flex gap-2">
          <input name="horario_apertura" type="time" required className="w-1/2 p-2 border rounded" onChange={handleChange} />
          <input name="horario_cierre" type="time" required className="w-1/2 p-2 border rounded" onChange={handleChange} />
        </div>
        <input name="foto_perfil" type="file" accept="image/*" required className="w-full p-2 border rounded" onChange={handleChange} />
        {/* Aquí iría el componente de mapa para seleccionar ubicación */}
        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-bold">Crear tienda</button>
      </form>
    </div>
  );
}
