from src import create_app, db

# Crear la aplicación Flask
app = create_app()

# Crear todas las tablas dentro del contexto de la aplicación
with app.app_context():
    print('Creando tablas en la base de datos...')
    db.create_all()
    print('¡Tablas creadas exitosamente!')
