# 🗄️ Supabase Backend

Esta carpeta contiene toda la lógica relacionada con **Supabase (PostgreSQL Database)**.

## 📁 Estructura

```
supabase/
├── config/                      # Configuraciones de conexión
│   ├── database.connection.config.js
│   └── supabase.client.config.js
│
├── models/                      # Modelos de datos organizados
│   ├── tienda/
│   ├── producto/
│   ├── usuario/
│   ├── categoria/
│   ├── horario/
│   ├── plazoleta/
│   ├── imagenes/
│   ├── etiquetas/
│   ├── valoraciones/
│   ├── index.js                # Exportación central
│   └── README.md               # Documentación de modelos
│
├── services/                    # Servicios de negocio
│   ├── products.service.js
│   └── stores.service.js
│
├── utils/                       # Utilidades
│   └── database.utils.js
│
├── test-connection.js          # Script de prueba de conexión
├── test-models-validation.js   # Script de validación de modelos
├── get-db-structure.js         # Script para detectar estructura
└── insert-test-data.js         # Script para datos de prueba
```

## 🚀 Uso

### Importar Modelos

```javascript
import { StoreModel, ProductModel, UsuarioModel } from '@/backend/supabase/models';

const tiendas = await StoreModel.getAll();
```

### Pruebas

```bash
npm run db:test      # Verificar conexión con Supabase
npm run db:validate  # Validar todos los modelos
```

## 📖 Documentación

- **Modelos completos:** Ver [models/README.md](./models/README.md)
- **Configuración:** Las credenciales están en `backend/.env.local`

## 🔗 Variables de Entorno

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```
