# types/ - Definiciones de TypeScript

Contratos de datos compartidos en toda la aplicación.

## 🎯 Qué va aquí

Definiciones de tipos TypeScript para:
- Entidades principales (Product, Store, User, Order)
- Respuestas de API
- Props de componentes compartidos
- Configuraciones globales

## 📝 Estructura Recomendada

```typescript
// types/product.ts
export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  category: string;
  storeId: string;
}

export interface ProductListResponse {
  data: Product[];
  total: number;
  page: number;
}
```

## ✅ Buenas Prácticas

- Un archivo por entidad principal
- Nombres claros y descriptivos
- Documentar propiedades complejas con comentarios
- Exportar tipos e interfaces (no clases aquí)

## 🔗 Uso

Importa estos tipos en componentes, hooks y services:

```typescript
import { Product } from '@/new_src/types/product';

export function ProductCard({ product }: { product: Product }) {
  // ...
}
```

Tipos específicos de una vista pueden vivir en su propia carpeta si son complejos.
