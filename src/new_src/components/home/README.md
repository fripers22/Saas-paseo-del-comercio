# components/home/ - Vista Principal

Todo lo relacionado con la página de inicio.

## 🏗️ Estructura Simple

```
components/home/
├── HeroSection.jsx
├── FeaturedStores.jsx
├── useHomeData.js        → Hook que trae datos
├── home.service.js       → Llamadas a /api/home
└── styles/
    ├── desktop.css
    ├── tablet.css
    └── mobile.css
```

## ⚡ Reglas

- **Componentes:** Un archivo por componente visual
- **Hooks:** Manejo de estado y lógica en `use*.js`
- **Services:** Fetch a APIs en `*.service.js`
- **Estilos:** Separados por dispositivo en `styles/`

## 📝 Ejemplo de Hook

```javascript
// useHomeData.js
import { useState, useEffect } from 'react';
import { getFeaturedStores } from './home.service';

export function useHomeData() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFeaturedStores()
      .then(setStores)
      .finally(() => setLoading(false));
  }, []);

  return { stores, loading };
}
```

## 📝 Ejemplo de Service

```javascript
// home.service.js
export async function getFeaturedStores() {
  const res = await fetch('/api/stores/featured');
  if (!res.ok) throw new Error('Error al cargar tiendas');
  const { data } = await res.json();
  return data;
}
```
