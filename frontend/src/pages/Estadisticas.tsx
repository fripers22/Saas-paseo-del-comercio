import React from 'react';
import { useLocation } from 'react-router-dom';


interface Producto {
  producto_id: number;
  nombre: string;
}

const Estadisticas: React.FC = () => {
  const location = useLocation();
  const { visitasProductos = {}, productos = [] } = location.state || {};

 
const [modoOscuro, setModoOscuro] = React.useState(() => {
  if (typeof window !== "undefined") {
    return document.body.classList.contains("dark-mode") ||
           localStorage.getItem("darkMode") === "true";
  }
  return false;
});

// Estado para controlar si mostrar la gráfica circular
const [mostrarGraficaCircular, setMostrarGraficaCircular] = React.useState(false);

  // Sincronizar con el modo oscuro del dashboard
  React.useEffect(() => {
    const checkDarkMode = () => {
      const isDark = document.body.classList.contains('dark-mode') || 
                    localStorage.getItem('darkMode') === 'true';
      setModoOscuro(isDark);
    };


    
    // Observar cambios en el modo oscuro
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.body, { 
      attributes: true, 
      attributeFilter: ['class'] 
    });

    return () => observer.disconnect();
  }, []);

  // Convertir el objeto de visitas a array para la gráfica
  const datosGrafica = Object.entries(visitasProductos)
    .map(([productoId, visitas]) => {
      const producto = productos.find((p: Producto) => p.producto_id === parseInt(productoId));
      return {
        nombre: producto?.nombre || `Producto ${productoId}`,
        visitas: visitas as number
      };
    })
    .sort((a, b) => b.visitas - a.visitas); // Ordenar por visitas descendente

  const totalVisitas = Object.values(visitasProductos).reduce((sum: number, visitas: number) => sum + visitas, 0);
  const productosVisitados = Object.keys(visitasProductos).length;
  const productoMasPopular = datosGrafica.length > 0 ? datosGrafica[0].nombre : 'Ninguno';
  const promedioVisitas = productosVisitados > 0 ? (totalVisitas / productosVisitados).toFixed(1) : '0';

  // Colores optimizados para modo oscuro
  const colors = {
    // Fondos
    background: modoOscuro ? 'bg-gray-900' : 'bg-gray-50',
    card: modoOscuro ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-200',
    cardHover: modoOscuro ? 'hover:bg-gray-700' : 'hover:bg-gray-50',
    
    // Textos
    text: modoOscuro ? 'text-white' : 'text-gray-900',
    textSecondary: modoOscuro ? 'text-gray-300' : 'text-gray-600',
    textMuted: modoOscuro ? 'text-gray-400' : 'text-gray-500',
    
    // Colores principales
    primary: modoOscuro ? 'text-blue-300' : 'text-blue-600',
    secondary: modoOscuro ? 'text-green-300' : 'text-green-600',
    accent: modoOscuro ? 'text-purple-300' : 'text-purple-600',
    warning: modoOscuro ? 'text-orange-300' : 'text-orange-500',
    
    // Gradientes
    gradient: modoOscuro 
      ? 'from-purple-900 via-blue-900 to-indigo-900' 
      : 'from-blue-500 via-purple-500 to-indigo-500',
    
    // Barras de progreso - fondo
    progressBg: modoOscuro ? 'bg-gray-700' : 'bg-gray-200',
    
    // Insights backgrounds
    insightPrimary: modoOscuro ? 'bg-blue-900/30 border-blue-700' : 'bg-blue-50 border-blue-200',
    insightSecondary: modoOscuro ? 'bg-green-900/30 border-green-700' : 'bg-green-50 border-green-200'
  };

  return (
<div className={`estadisticas-container min-h-screen transition-all duration-500 ${colors.background} ${colors.text}`}>

      {/* Header con gradiente mejorado */}
      <div className={`bg-gradient-to-r ${colors.gradient} py-12 px-8 shadow-2xl relative overflow-hidden`}>
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                📈 Estadísticas Avanzadas
              </h1>
              <p className="text-blue-100 text-lg opacity-90">
                Análisis detallado del rendimiento de tus productos
              </p>
            </div>
<div className="text-right">
  <div className="flex items-center gap-4">
    <button
      onClick={() => setMostrarGraficaCircular(!mostrarGraficaCircular)}
      className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
        modoOscuro 
          ? 'bg-green-600 hover:bg-green-700 text-white' 
          : 'bg-green-500 hover:bg-green-600 text-white'
      }`}
    >
      {mostrarGraficaCircular ? '⭕ Ocultar Circular' : '⭕ Ver Circular'}
    </button>
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
      modoOscuro ? 'bg-gray-800/50 text-gray-200' : 'bg-white/20 text-white'
    }`}>
      <span>{modoOscuro ? '🌙' : '☀️'}</span>
      <span className="text-sm">Modo {modoOscuro ? 'Oscuro' : 'Claro'}</span>
    </div>
  </div>
</div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 -mt-8">
        {/* Cards de métricas principales - Diseño mejorado */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
<div className={`estadisticas-card rounded-2xl shadow-lg border p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl ${colors.card}`}>
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${
                modoOscuro ? 'bg-blue-900/40 text-blue-300' : 'bg-blue-100 text-blue-600'
              }`}>
                <span className="text-2xl">👁️</span>
              </div>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                modoOscuro ? 'bg-blue-700' : 'bg-blue-500'
              }`}>
                <span className="text-white text-sm font-bold">{totalVisitas}</span>
              </div>
            </div>
            <h3 className={`text-sm font-semibold uppercase tracking-wider ${colors.textSecondary} mb-1`}>
              Total Visitas
            </h3>
            <p className={`text-3xl font-bold ${colors.primary}`}>{totalVisitas}</p>
          </div>

          {/* Productos Visitados */}
<div className={`estadisticas-card rounded-2xl shadow-lg border p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl ${colors.card}`}>
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${
                modoOscuro ? 'bg-green-900/40 text-green-300' : 'bg-green-100 text-green-600'
              }`}>
                <span className="text-2xl">📦</span>
              </div>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                modoOscuro ? 'bg-green-700' : 'bg-green-500'
              }`}>
                <span className="text-white text-sm font-bold">{productosVisitados}</span>
              </div>
            </div>
            <h3 className={`text-sm font-semibold uppercase tracking-wider ${colors.textSecondary} mb-1`}>
              Productos Visitados
            </h3>
            <p className={`text-3xl font-bold ${colors.secondary}`}>{productosVisitados}</p>
          </div>

          {/* Producto Popular */}
<div className={`estadisticas-card rounded-2xl shadow-lg border p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl ${colors.card}`}>
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${
                modoOscuro ? 'bg-purple-900/40 text-purple-300' : 'bg-purple-100 text-purple-600'
              }`}>
                <span className="text-2xl">🏆</span>
              </div>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                modoOscuro ? 'bg-purple-700' : 'bg-purple-500'
              }`}>
                <span className="text-white text-sm font-bold">#1</span>
              </div>
            </div>
            <h3 className={`text-sm font-semibold uppercase tracking-wider ${colors.textSecondary} mb-1`}>
              Producto Popular
            </h3>
            <p className={`text-lg font-bold ${colors.accent} truncate`} title={productoMasPopular}>
              {productoMasPopular}
            </p>
          </div>

          {/* Promedio por Producto */}
<div className={`estadisticas-card rounded-2xl shadow-lg border p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl ${colors.card}`}>
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${
                modoOscuro ? 'bg-orange-900/40 text-orange-300' : 'bg-orange-100 text-orange-600'
              }`}>
                <span className="text-2xl">📊</span>
              </div>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                modoOscuro ? 'bg-orange-700' : 'bg-orange-500'
              }`}>
                <span className="text-white text-sm font-bold">{promedioVisitas}</span>
              </div>
            </div>
            <h3 className={`text-sm font-semibold uppercase tracking-wider ${colors.textSecondary} mb-1`}>
              Promedio/Producto
            </h3>
            <p className={`text-3xl font-bold ${colors.warning}`}>{promedioVisitas}</p>
          </div>
        </div>

        {/* Gráfica de barras mejorada */}
        
        <div className={`rounded-2xl shadow-lg border p-8 transition-all duration-300 ${colors.card} mb-8`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <span className={`p-2 rounded-lg ${
                modoOscuro ? 'bg-gray-700 text-blue-300' : 'bg-blue-100 text-blue-600'
              }`}>
                📊
              </span>
              Distribución de Visitas por Producto
            </h2>
            <span className={`text-sm px-3 py-1 rounded-full font-medium ${
              modoOscuro ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
            }`}>
              {datosGrafica.length} producto{datosGrafica.length !== 1 ? 's' : ''}
            </span>
          </div>

          {datosGrafica.length === 0 ? (
            <div className="text-center py-12">
              <div className={`text-6xl mb-4 p-4 inline-block rounded-2xl ${
                modoOscuro ? 'bg-gray-700' : 'bg-gray-100'
              }`}>
                📈
              </div>
              <h3 className={`text-xl font-semibold mb-2 ${colors.text}`}>
                No hay datos disponibles
              </h3>
              <p className={colors.textMuted}>
                Las visitas se registrarán cuando los usuarios hagan clic en tus productos
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {datosGrafica.map((item, index) => {
                const maxVisitas = Math.max(...datosGrafica.map(d => d.visitas));
                const porcentaje = maxVisitas > 0 ? (item.visitas / maxVisitas) * 100 : 0;
                
                // Colores para las barras basados en la posición
                const barColors = {
                  0: modoOscuro ? 'from-yellow-400 to-yellow-600' : 'from-yellow-400 to-yellow-500',
                  1: modoOscuro ? 'from-gray-400 to-gray-600' : 'from-gray-400 to-gray-500',
                  2: modoOscuro ? 'from-orange-400 to-orange-600' : 'from-orange-400 to-orange-500',
                  default: modoOscuro ? 'from-blue-400 to-blue-600' : 'from-blue-400 to-blue-500'
                };

                const barColor = barColors[index as keyof typeof barColors] || barColors.default;
                
                return (
                  <div 
                    key={index}
                    className={`group p-6 rounded-xl border transition-all duration-300 hover:shadow-lg ${
                      modoOscuro ? 'border-gray-600 hover:border-gray-500' : 'border-gray-200 hover:border-gray-300'
                    } ${colors.card} ${colors.cardHover}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg ${
                          index === 0 ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' : 
                          index === 1 ? 'bg-gradient-to-r from-gray-500 to-gray-600' : 
                          index === 2 ? 'bg-gradient-to-r from-orange-500 to-orange-600' : 
                          'bg-gradient-to-r from-blue-500 to-blue-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <span className="font-semibold text-lg block">{item.nombre}</span>
                          <span className={`text-sm ${colors.textSecondary}`}>
                            {item.visitas} {item.visitas === 1 ? 'visita' : 'visitas'}
                          </span>
                        </div>
                      </div>
                      <span className={`text-2xl font-bold ${
                        index === 0 ? colors.warning : colors.primary
                      }`}>
                        {item.visitas}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <div className={`h-3 rounded-full overflow-hidden ${colors.progressBg}`}>
                          <div 
                            className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-1000 ease-out transform origin-left`}
                            style={{ width: `${porcentaje}%` }}
                          ></div>
                        </div>
                      </div>
                      <span className={`text-sm font-bold min-w-12 text-right ${
                        modoOscuro ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        {porcentaje.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Gráfica Circular */}
        {mostrarGraficaCircular && (
          <div className={`rounded-2xl shadow-lg border p-8 transition-all duration-300 ${colors.card} mb-8`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <span className={`p-2 rounded-lg ${
                  modoOscuro ? 'bg-gray-700 text-green-300' : 'bg-green-100 text-green-600'
                }`}>
                  ⭕
                </span>
                Gráfica Circular de Visitas
              </h2>
            </div>
            
            {datosGrafica.length === 0 ? (
              <div className="text-center py-12">
                <div className={`text-6xl mb-4 ${colors.textMuted}`}>📊</div>
                <p className={colors.textMuted}>No hay datos para mostrar</p>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                {/* Contenedor de la gráfica circular */}
                <div className="relative w-64 h-64">
                  <div className="w-full h-full relative">
                    {datosGrafica.slice(0, 5).map((item, index) => {
                      const total = datosGrafica.slice(0, 5).reduce((sum, d) => sum + d.visitas, 0);
                      const porcentaje = total > 0 ? (item.visitas / total) * 100 : 0;
                      const anguloAcumulado = datosGrafica.slice(0, index).reduce((sum, d) => sum + (d.visitas / total) * 360, 0);
                      
                      const colores = [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'
                      ];
                      
                      return (
                        <div
                          key={index}
                          className="absolute inset-0 rounded-full"
                          style={{
                            background: `conic-gradient(transparent 0deg, transparent ${anguloAcumulado}deg, ${colores[index]} ${anguloAcumulado}deg, ${colores[index]} ${anguloAcumulado + (porcentaje * 3.6)}deg, transparent ${anguloAcumulado + (porcentaje * 3.6)}deg)`
                          }}
                        />
                      );
                    })}
                    <div className={`absolute inset-8 rounded-full ${modoOscuro ? 'bg-gray-800' : 'bg-white'} flex items-center justify-center`}>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{totalVisitas}</div>
                        <div className="text-sm">Total</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Leyenda */}
                <div className="flex-1">
                  <div className="space-y-3">
                    {datosGrafica.slice(0, 5).map((item, index) => {
                      const total = datosGrafica.slice(0, 5).reduce((sum, d) => sum + d.visitas, 0);
                      const porcentaje = total > 0 ? ((item.visitas / total) * 100).toFixed(1) : '0';
                      const colores = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];
                      
                      return (
                        <div key={index} className="flex items-center gap-3">
                          <div 
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: colores[index] }}
                          />
                          <div className="flex-1">
                            <div className="font-medium">{item.nombre}</div>
                            <div className={`text-sm ${colors.textMuted}`}>
                              {item.visitas} visitas ({porcentaje}%)
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      
        {/* Insights adicionales - Mejorados */}
        {datosGrafica.length > 0 && (
          <div className={`rounded-2xl shadow-lg border p-8 transition-all duration-300 ${colors.card}`}>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <span className={`p-2 rounded-lg ${
                modoOscuro ? 'bg-gray-700 text-yellow-300' : 'bg-yellow-100 text-yellow-600'
              }`}>
                💡
              </span>
              Insights y Recomendaciones
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={`p-6 rounded-xl border transition-all duration-300 hover:scale-105 ${
                modoOscuro ? 'bg-blue-900/20 border-blue-700 hover:border-blue-500' : 'bg-blue-50 border-blue-200 hover:border-blue-300'
              }`}>
                <h3 className={`font-semibold text-lg mb-3 flex items-center gap-3 ${
                  modoOscuro ? 'text-blue-300' : 'text-blue-600'
                }`}>
                  <span className={`p-2 rounded-lg ${
                    modoOscuro ? 'bg-blue-700' : 'bg-blue-100'
                  }`}>
                    🎯
                  </span>
                  Producto Estrella
                </h3>
                <p className={colors.textSecondary}>
                  <strong className={modoOscuro ? 'text-blue-200' : 'text-blue-700'}>
                    {productoMasPopular}
                  </strong> es tu producto más visto con <strong>{datosGrafica[0]?.visitas} visitas</strong>.
                  Considera destacarlo aún más en tu catálogo y crear contenido promocional alrededor de él.
                </p>
              </div>
              
              <div className={`p-6 rounded-xl border transition-all duration-300 hover:scale-105 ${
                modoOscuro ? 'bg-green-900/20 border-green-700 hover:border-green-500' : 'bg-green-50 border-green-200 hover:border-green-300'
              }`}>
                <h3 className={`font-semibold text-lg mb-3 flex items-center gap-3 ${
                  modoOscuro ? 'text-green-300' : 'text-green-600'
                }`}>
                  <span className={`p-2 rounded-lg ${
                    modoOscuro ? 'bg-green-700' : 'bg-green-100'
                  }`}>
                    📈
                  </span>
                  Oportunidad de Crecimiento
                </h3>
                <p className={colors.textSecondary}>
                  {datosGrafica.length > 1 
                    ? `<strong>${datosGrafica.length - 1} productos</strong> tienen menos visitas. Considera promocionarlos en bundles o destacarlos en secciones especiales.`
                    : 'Agrega más productos para comparar el rendimiento y identificar patrones de interés.'
                  }
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Estadisticas;