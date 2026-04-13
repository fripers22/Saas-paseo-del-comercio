export const initialBusinessDays = [
  {
    id: 'lunes',
    label: 'Lunes',
    selected: false,
    openTime: '09:00',
    closeTime: '18:00',
    closed: false
  },
  {
    id: 'martes',
    label: 'Martes',
    selected: false,
    openTime: '09:00',
    closeTime: '18:00',
    closed: false
  },
  {
    id: 'miercoles',
    label: 'Miércoles',
    selected: false,
    openTime: '09:00',
    closeTime: '18:00',
    closed: false
  },
  {
    id: 'jueves',
    label: 'Jueves',
    selected: false,
    openTime: '09:00',
    closeTime: '18:00',
    closed: false
  },
  {
    id: 'viernes',
    label: 'Viernes',
    selected: false,
    openTime: '09:00',
    closeTime: '18:00',
    closed: false
  },
  {
    id: 'sabado',
    label: 'Sábado',
    selected: false,
    openTime: '10:00',
    closeTime: '14:00',
    closed: false
  },
  {
    id: 'domingo',
    label: 'Domingo',
    selected: false,
    openTime: '10:00',
    closeTime: '14:00',
    closed: false
  }
];

export const initialStoreData = {
  name: '',
  description: '',
  logo: '',
  banner: '',
  contactEmail: '',
  contactPhone: '',
  socialMedia: {
    instagram: '',
    facebook: '',
    tiktok: '',
    whatsapp: ''
  },
  location: {
    enabled: false,
    address: '',
    coordinates: null
  }
};
