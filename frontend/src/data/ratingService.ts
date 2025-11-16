import axios from 'axios';

const API_URL = 'http://localhost:5000';

export const ratingService = {
  async crearCalificacion(data: {
    tienda_id: number;
    estrellas: number;
    comentario: string;
    nombre_cliente: string;
  }) {
    const response = await axios.post(`${API_URL}/rating/calificaciones`, data);
    return response.data;
  },

  async obtenerCalificacionesTienda(tiendaId: number) {
    const response = await axios.get(`${API_URL}/rating/calificaciones/tienda/${tiendaId}`);
    return response.data;
  }
};
