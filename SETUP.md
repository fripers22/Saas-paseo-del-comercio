# 🏪 Pasaje del Comercio - Guía de Instalación

## 📋 Requisitos Previos

Antes de instalar, asegúrate de tener:

- **Docker Desktop** instalado y ejecutándose
- **Node.js** (versión 18 o superior) 
- **Git** (opcional, para clonación)

## 🚀 Instalación Rápida

### Opción 1: Con Docker (Recomendado)
```bash
# 1. Extraer o clonar el proyecto
cd pasaje-del-comercio

# 2. Ejecutar con Docker
docker-compose up --build

# 3. Abrir en navegador
http://localhost:3000
```

### Opción 2: Sin Docker
```bash
# 1. Ir a la carpeta frontend
cd frontend

# 2. Instalar dependencias
npm install

# 3. Ejecutar en desarrollo
npm run dev

# 4. Abrir en navegador
http://localhost:5173
```

## 🔧 Comandos Útiles

```bash
# Detener contenedores
docker-compose down

# Reconstruir desde cero
docker-compose up --build --force-recreate

# Ver logs
docker-compose logs frontend

# Compilar para producción
npm run build
```

## 📁 Estructura del Proyecto

```
pasaje-del-comercio/
├── frontend/          # Aplicación React + TypeScript
├── docker-compose.yml # Configuración Docker
└── README.md         # Este archivo
├── backend/          # Aplicación con Flask + Python, comunicación con el frontend por medio de API
```

## 🎨 Características

- ✅ E-commerce responsive
- ✅ Filtros horizontales
- ✅ Sistema de imágenes optimizado
- ✅ Fuente personalizada Lemiesz
- ✅ Tema amarillo/negro profesional
- ✅ Componentes en español

## 🐛 Solución de Problemas

**Puerto ocupado:**
```bash
# Cambiar puerto en docker-compose.yml
ports:
  - "3001:3000"  # Usar 3001 en lugar de 3000
```

**Dependencias faltantes:**
```bash
cd frontend
npm ci  # Instala versiones exactas
```

**Docker no responde:**
```bash
docker system prune  # Limpiar caché Docker
```

## 📞 Soporte

Si tienes problemas, verifica:
1. Docker Desktop está ejecutándose
2. Puerto 3000 está libre
3. Node.js versión 18+
4. Todas las carpetas están incluidas

---
🚀 **¡Proyecto listo para desarrollo!**


## Bakend

El Backend esta realizado con Flask, Python. Dentro hay 3 carpetas:

- Models (para colocar las tablas, sus atributos y relaciones, con SQLalchemy)
- Controllers (Consultas y ingresos a la DB, también con SQLalchemy)
- Routes (Creación de rutas para la API y comunicarse con el Frontend, React)
  
Si tienes dudas sobre SQLalchemy toma de referencia de user_model y rol_model como es decrar relaciones y atributos con tipos de datos. Intenta seguir la estructura del proyecto para que haya orden y se facilmente escalable

Por último, veraz archivos __init__ que son para indicar código que se inicia apenas se entre a la carpeta, el único que te interesa es el que esta justo debajo de /backend y es en esta sección:


```python
from .Routes.auth_route import auth_bp

    app.register_blueprint(auth_bp, url_prefix="/auth")

```

Donde registras rutas nuevas, por ejemplo si quieres que todo lo del vendedor quede /vendedor sería así:

```python
from .Routes.vendedor_route import vendedor_bp

    app.register_blueprint(vendedor_bp, url_prefix="/vendedor")

```

y en vendedor_route.py:

```python

vendedor_bp = Blueprint("vendedor", __name__)

```

Y listo, ya dentro de vendedor_route creas las rutas o endpoint colocando encima de cada función etiquetas, ejemplo:

```python

@vendedor_bp.route("/crear_tienda", methods=["POST"])
def crear_tienda():
    data = request.get_json()

    # Resto del código o lógica de la función

```


## Verificar DB

Si quieres ver cualquier cosa la DB, ejecuta el proyecto con:
```bash
 docker-compose up --build
 ```

 Y ahora abre en el navegador http://localhost:8080/

 Veráz que se abre una pestaña de PhpMyAdmin y pedirá unas credenciales que son:

 User: root
 Pass: paseo_comercio_2024

 Guardalas para inicar rápido

 ### Hacer cambios en la DB

 Si quiere añadir tablas o alguna modificaciones ve a /backend/Models y crear un nuevo archivo:

 nombre_model.py 

 O modifica uno existente, si ya terminaste o quieres rectificar los cambios abre la terminal o CMD (dentro de la ruta del proyecto o presiona CTRL+J para abrir desde VS Code) y digita:

 ```bash
 docker-compose exec backend bash
 ```

 Veraz que cambia el incio de cada línea viendo: root@3c9971cb837b:/app# 

 Ahora ejecuta ( si vez que no está la carpeta "migrations" dentro de backend)

  ```bash
 flask db init
 ```

 Ese comando solo hay que hacerlo una vez, ahora para que se hagan los cambios ejecuta:

   ```bash
 flask db migrate -m "Descripción del cambio"
 flask db upgrade
 ```

 El último para que se haga definitivo los cambios
