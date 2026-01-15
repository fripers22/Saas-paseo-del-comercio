# 🔌 GUÍA: CONEXIÓN FRONTEND ↔ BACKEND

Esta guía explica cómo conectar el frontend con los servicios de backend (Supabase + Contabo S3).

> **📊 IMPORTANTE:** Todos los modelos de Supabase han sido validados.

---

## 📋 CONFIGURACIÓN INICIAL

### 1. Variables de Entorno

**Archivo:** `.env.local` (raíz del proyecto)

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=http://tu-supabase-url.com
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Contabo S3
AWS_ACCESS_KEY_ID=tu_access_key
AWS_SECRET_ACCESS_KEY=tu_secret_key
AWS_S3_BUCKET_NAME=paseocomercio
AWS_REGION=us-central-1
S3_ENDPOINT_URL=https://usc1.contabostorage.com
S3_BASE_URL=https://usc1.contabostorage.com
CONTABO_TENANT_ID=tu_tenant_id
CONTABO_BUCKET_FOLDER=paseocomercio
```

### 2. Dependencias NPM

```bash
npm install @supabase/supabase-js @aws-sdk/client-s3 @aws-sdk/s3-request-presigner formidable
```

---

## 🏗️ ARQUITECTURA DE CONEXIÓN

```
FRONTEND (pages/)
      ↓ HTTP Request
API ROUTES (pages/api/)
      ↓ Importa servicios
BACKEND (backend/)
      ├── supabase/ → PostgreSQL
      └── contabo_images/ → S3 Storage
```

---

## 📝 PASO 1: CREAR API ROUTE

**Ubicación:** `pages/api/upload-image.js`

```javascript
// 1. IMPORTAR SERVICIOS DEL BACKEND
import imageStorageService from '../../backend/contabo_images/service';
import { supabaseAdmin } from '../../backend/supabase/config/supabase.client.config';
import formidable from 'formidable';
import fs from 'fs';

// 2. CONFIGURAR NEXT.JS (desactivar bodyParser)
export const config = {
  api: {
    bodyParser: false, // Necesario para FormData
  },
};

// 3. HANDLER DE LA API
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // A. PARSEAR FORMDATA
    const form = formidable({ multiples: false });
    const { fields, files } = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        else resolve({ fields, files });
      });
    });

    const uploadedFile = files.file[0];
    const folder = fields.folder[0]; // 'plazoletas', 'productos', etc
    const metadata = JSON.parse(fields.metadata[0]);

    // B. LEER ARCHIVO
    const fileBuffer = fs.readFileSync(uploadedFile.filepath);
    const fileObject = {
      buffer: fileBuffer,
      originalname: uploadedFile.originalFilename,
      mimetype: uploadedFile.mimetype,
      size: fileBuffer.length
    };

    // C. SUBIR A CONTABO S3
    const contaboResult = await imageStorageService.uploadImage(fileObject, folder);
    
    if (!contaboResult.success) {
      throw new Error(contaboResult.error);
    }

    // D. GUARDAR URL EN SUPABASE
    const tableName = `imagen_${folder.slice(0, -1)}`; // plazoletas → imagen_plazoleta
    
    const { data, error } = await supabaseAdmin
      .from(tableName)
      .insert({
        ...metadata,
        url_imagen: contaboResult.url
      })
      .select()
      .single();

    if (error) throw error;

    // E. RETORNAR RESULTADO
    return res.status(200).json({
      success: true,
      contabo: contaboResult,
      supabase: data
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
```

---

## 🎨 PASO 2: USAR DESDE FRONTEND

**Ubicación:** `pages/dashboard/crear-plazoleta.jsx`

```javascript
import { useState } from 'react';

export default function CrearPlazoleta() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. PREPARAR FORMDATA
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'plazoletas');
      formData.append('metadata', JSON.stringify({
        id_ubicacion: 1, // ID de la plazoleta
        // Agregar campos adicionales según tu tabla
      }));

      // 2. LLAMAR A LA API
      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
        console.log('✅ Imagen URL:', data.contabo.url);
        console.log('✅ ID en BD:', data.supabase.id);
      } else {
        alert('Error: ' + data.error);
      }

    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleUpload}>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files[0])}
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Subiendo...' : 'Subir Imagen'}
      </button>

      {result && (
        <div>
          <p>✅ Subida exitosa</p>
          <img src={result.contabo.url} alt="Preview" width="300" />
        </div>
      )}
    </form>
  );
}
```

---

## 🔄 FLUJO COMPLETO: SUBIR IMAGEN

### Diagrama de Flujo

```
1. USUARIO SELECCIONA IMAGEN
   ↓
2. FRONTEND crea FormData
   - file: archivo
   - folder: 'plazoletas'
   - metadata: { id_ubicacion: 1 }
   ↓
3. FETCH /api/upload-image
   ↓
4. API ROUTE recibe petición
   ↓
5. PARSEAR FORMDATA (formidable)
   ↓
6. BACKEND/CONTABO: imageStorageService.uploadImage()
   ├─ Genera nombre único: timestamp-random.jpg
   ├─ Valida tipo (image/jpeg, png, etc)
   ├─ Valida tamaño (máx 5MB)
   ├─ Sube a S3: plazoletas/123456-789.jpg
   └─ Retorna URL: https://usc1.contabostorage.com/.../imagen.jpg
   ↓
7. BACKEND/SUPABASE: supabaseAdmin.insert()
   ├─ Tabla: imagen_plazoleta
   ├─ Campos:
   │   • id_ubicacion: 1 (del metadata)
   │   • url_imagen: https://... (de Contabo)
   │   • fecha_subida: automático
   │   • activa: true (automático)
   └─ Retorna registro completo
   ↓
8. API ROUTE retorna JSON
   {
     success: true,
     contabo: { url, key, size },
     supabase: { id, url_imagen, ... }
   }
   ↓
9. FRONTEND recibe respuesta
   - Muestra imagen desde contabo.url
   - Guarda supabase.id para referencia
```

---

## 📊 MAPEO DE CAMPOS

### Frontend → API Route

```javascript
FormData {
  file: File,              // Archivo de imagen
  folder: 'plazoletas',    // Carpeta destino en S3
  metadata: JSON.stringify({
    id_ubicacion: 1,       // Campo de la tabla Supabase
    // Campos adicionales según tu modelo
  })
}
```

### API Route → Contabo

```javascript
imageStorageService.uploadImage(fileObject, folder)

fileObject = {
  buffer: Buffer,          // Contenido del archivo
  originalname: String,    // Nombre original
  mimetype: String,        // 'image/jpeg'
  size: Number            // Tamaño en bytes
}

folder = 'plazoletas'     // Carpeta en bucket S3
```

### API Route → Supabase

```javascript
supabaseAdmin.from(tableName).insert(data)

tableName = 'imagen_plazoleta'  // Calculado desde folder

data = {
  id_ubicacion: 1,         // Del metadata (frontend)
  url_imagen: 'https://...' // De Contabo
  // Campos automáticos: id, fecha_subida, activa
}
```

---

## 🗂️ TABLAS Y CARPETAS

### Mapeo Automático

| Carpeta S3    | Tabla Supabase        | Foreign Key      |
|---------------|-----------------------|------------------|
| plazoletas/   | imagen_plazoleta      | id_ubicacion     |
| productos/    | imagen_productos      | producto_id      |
| tiendas/      | imagen_tienda         | tienda_id        |
| usuarios/     | imagen_usuario        | usuario_id       |
| categorias/   | imagen_categoria      | categoria_id     |

### Estructura de Tablas

**Todas las tablas de imágenes tienen:**

```sql
CREATE TABLE imagen_plazoleta (
  id SERIAL PRIMARY KEY,
  fecha_subida TIMESTAMP DEFAULT NOW(),
  id_ubicacion INTEGER REFERENCES plazoleta(id),  -- Foreign key
  url_imagen TEXT NOT NULL,                       -- URL de Contabo
  tipo_imagen TEXT DEFAULT 'principal',
  orden INTEGER,
  alt_text TEXT,
  activa BOOLEAN DEFAULT TRUE
);
```

---

## ⚙️ CONFIGURACIÓN DE SERVICIOS

### Supabase Admin Client

**Archivo:** `backend/supabase/config/supabase.client.config.js`

```javascript
import { createClient } from '@supabase/supabase-js';

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,  // ⚠️ Bypasea RLS
  {
    auth: { persistSession: false },
    db: { schema: 'public' }
  }
);
```

**¿Por qué Admin?** Porque las tablas tienen Row Level Security (RLS) y necesitamos permisos totales para INSERT.

### Contabo S3 Service

**Archivo:** `backend/contabo_images/service.js`

```javascript
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.S3_ENDPOINT_URL,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

export async function uploadImage(fileObject, folder) {
  const fileName = `${Date.now()}-${Math.random()}.jpg`;
  const key = `${folder}/${fileName}`;

  await s3Client.send(new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: key,
    Body: fileObject.buffer,
    ContentType: fileObject.mimetype,
    ACL: 'public-read'
  }));

  const url = `${process.env.S3_BASE_URL}/${process.env.CONTABO_TENANT_ID}:${process.env.AWS_S3_BUCKET_NAME}/${key}`;

  return { success: true, url, key };
}
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

### Backend

- [ ] Variables de entorno configuradas en `.env.local`
- [ ] Dependencias instaladas (`npm install`)
- [ ] Servicios probados (`npm run db:test`, `npm run s3:test`)
- [ ] Modelos actualizados con columnas correctas
- [ ] Admin client configurado

### API Routes

- [ ] Archivo `pages/api/upload-image.js` creado
- [ ] FormData parser configurado (formidable)
- [ ] Importaciones de servicios correctas
- [ ] Manejo de errores implementado
- [ ] Respuesta JSON estructurada

### Frontend

- [ ] Componente con input file
- [ ] FormData preparado correctamente
- [ ] Llamada fetch a `/api/upload-image`
- [ ] Manejo de loading state
- [ ] Manejo de errores
- [ ] Visualización de resultado

---

## 🐛 DEBUGGING

### Error: "Could not find column"
**Causa:** Nombre de columna incorrecto en el modelo  
**Solución:** Verificar estructura real con script de prueba

### Error: "Foreign key constraint"
**Causa:** El ID referenciado no existe en la tabla padre  
**Solución:** Verificar que el ID existe antes de insertar

### Error: "NoSuchKey" en Contabo
**Causa:** El bucket o carpeta no existe  
**Solución:** Verificar credenciales y bucket en Contabo

### Error: "RLS policy violation"
**Causa:** Usando `supabaseClient` en lugar de `supabaseAdmin`  
**Solución:** Usar `supabaseAdmin` en API routes

---

## 📚 RECURSOS

- **Supabase Docs:** https://supabase.com/docs
- **AWS S3 SDK:** https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/
- **Next.js API Routes:** https://nextjs.org/docs/api-routes/introduction
- **Formidable:** https://github.com/node-formidable/formidable

---

## 💡 TIPS

1. **Siempre usa `supabaseAdmin`** en API routes para bypass RLS
2. **Valida el archivo** antes de subirlo (tipo y tamaño)
3. **Usa nombres únicos** con timestamp para evitar colisiones
4. **Maneja errores** en cada paso del flujo
5. **Limpia archivos temporales** después de procesarlos
6. **Retorna URLs públicas** desde Contabo para mostrar imágenes
