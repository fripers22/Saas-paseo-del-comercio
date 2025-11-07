# 🛒 Pasaje del Comercio / Comercio en Santander

**Centro Comercial Digital de Santander, Colombia**

[![GitHub](https://img.shields.io/badge/GitHub-Comercio_En_Santander-181717?logo=github)](https://github.com/AlexisJaimes25/Comercio_En_Santander)
[![Issues](https://img.shields.io/github/issues/AlexisJaimes25/Comercio_En_Santander)](https://github.com/AlexisJaimes25/Comercio_En_Santander/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/AlexisJaimes25/Comercio_En_Santander/pulls)

Plataforma web que conecta tiendas, productos y sistemas informáticos en el departamento de Santander, diseñada para ser escalable, económica y de alta calidad.

## 📚 Documentación para Desarrolladores

- **[Guía de Trabajo en Equipo](GUIA_TRABAJO_EQUIPO.md)** - Guía completa de Git, flujo de trabajo, comandos y mejores prácticas
- **[Setup del Proyecto](SETUP.md)** - Configuración inicial del entorno de desarrollo

## 🚀 Características

- **🎨 Diseño Moderno**: Interfaz amarillo/negro con experiencia de usuario optimizada
- **📱 Responsive**: Adaptable a dispositivos móviles, tablets y desktop
- **⚡ Alto Rendimiento**: Construido con React + TypeScript + Vite
- **🐳 Dockerizado**: Fácil deployment y desarrollo consistente
- **🏗️ Escalable**: Arquitectura preparada para crecimiento
- **💰 Económico**: Optimizado para costos mínimos de hosting

## 🛠️ Stack Tecnológico

### Frontend
- **React 18** con TypeScript
- **Vite** para desarrollo rápido
- **Tailwind CSS** para estilos optimizados
- **Context API** para manejo de estado

### Colores de Marca
- `#FCD34D` - Amarillo primario (fondo)
- `#F59E0B` - Amarillo secundario (menú superior)
- `#1F2937` - Negro texto
- `#111827` - Negro botones

## 📦 Instalación y Ejecución

### Prerrequisitos
- Docker y Docker Compose instalados
- Git

### 🚀 Inicio Rápido

1. **Clonar el repositorio**
```bash
git clone https://github.com/AlexisJaimes25/Comercio_En_Santander.git
cd Comercio_En_Santander
```

2. **Levantar el proyecto con Docker**
```bash
docker-compose up --build
```

3. **Acceder a la aplicación**
- Frontend: http://localhost:3000
- Backend: http://localhost:8000 (cuando esté implementado)

### 🔧 Desarrollo Local

**Solo Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Con Base de Datos:**
```bash
# Levantar solo la base de datos
docker-compose up database redis -d

# Ejecutar frontend localmente
cd frontend
npm run dev
```

## 🏗️ Estructura del Proyecto

```
pasaje-del-comercio/
├── docker-compose.yml          # Configuración de Docker
├── frontend/                   # Aplicación React
│   ├── src/
│   │   ├── componentes/       # Componentes en español
│   │   │   ├── diseno/        # Layout components
│   │   │   ├── interfaz/      # UI components
│   │   │   └── secciones/     # Section components
│   │   ├── contextos/         # Context providers
│   │   ├── datos/             # Mock data
│   │   ├── tipos/             # TypeScript types
│   │   └── utilidades/        # Utility functions
│   ├── Dockerfile
│   └── package.json
├── backend/                    # API Node.js (futuro)
│   ├── src/
│   ├── Dockerfile
│   └── package.json
└── database/                   # Scripts de BD
    └── init.sql
```

## 🎯 Funcionalidades Actuales

### ✅ Implementado
- [x] Diseño base con colores de marca
- [x] Encabezado con logo y botón de acción
- [x] Sistema de navegación por pestañas
- [x] Estructura de componentes en español
- [x] Sistema de tipos TypeScript
- [x] Configuración Docker completa
- [x] Datos de prueba con ciudades de Santander

### 🔄 En Desarrollo
- [ ] Barra de filtros desplegable
- [ ] Catálogo de productos destacados
- [ ] Grids por categorías
- [ ] Sistema de búsqueda
- [ ] Integración con backend

### 📋 Próximas Fases
- [ ] Backend con Node.js + Express
- [ ] Base de datos MySQL
- [ ] Sistema de autenticación
- [ ] Panel de administración para tiendas
- [ ] Procesamiento de pagos
- [ ] Sistema de calificaciones

## 🗂️ Datos de Prueba

### Ciudades de Santander
- Bucaramanga, Floridablanca, Girón, Piedecuesta
- Barrancabermeja, San Gil, Socorro, Málaga
- Barbosa, Lebrija, Sabana de Torres, Puerto Wilches
- Y 8 ciudades más del departamento

### Categorías
- **Productos**: Tecnología, Ropa, Hogar, Alimentación, Salud, Deportes
- **Tiendas**: Locales, Online, Servicios, Restaurantes, Belleza, Automotriz
- **Sistemas**: IA/Generación, E-commerce, Gestión, Marketing, Contabilidad, Inventario

## 🔧 Scripts Disponibles

```bash
# Desarrollo con Docker
docker-compose up              # Levantar todos los servicios
docker-compose up frontend     # Solo frontend
docker-compose down           # Detener servicios

# Frontend local
npm run dev                   # Servidor desarrollo
npm run build                 # Build producción
npm run preview              # Vista previa del build

# Base de datos
docker-compose exec database mysql -u root -p  # Acceso MySQL
```

## 🌟 Optimizaciones Implementadas

### Performance
- **Code splitting** automático con Vite
- **Lazy loading** de imágenes
- **Componentes memoizados** con React.memo
- **CSS optimizado** con Tailwind

### UX/UI
- **Transiciones suaves** en todos los elementos
- **Estados de carga** con skeletons
- **Hover effects** interactivos
- **Diseño responsive** mobile-first

### Desarrollo
- **TypeScript estricto** para mejor mantenibilidad
- **Nombres en español** para facilitar desarrollo local
- **Estructura modular** y escalable
- **Documentación completa**

## 🚀 Deployment

### Producción
```bash
# Build optimizado
docker-compose -f docker-compose.prod.yml up --build

# Variables de entorno
cp .env.example .env.production
```

### Hosting Recomendado
- **VPS**: DigitalOcean/Linode ($5-10/mes)
- **CDN**: Cloudflare (gratuito)
- **Dominio**: .com.co para Colombia

## 🤝 Contribución

1. Fork del proyecto
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📄 Licencia

Proyecto propietario - Todos los derechos reservados

## 👥 Equipo

- **Desarrollo**: Equipo de desarrollo Pasaje del Comercio
- **Diseño**: Basado en colores de marca amarillo/negro
- **Ubicación**: Santander, Colombia

---

**¡Construyendo el futuro del comercio digital en Santander! 🇨🇴**