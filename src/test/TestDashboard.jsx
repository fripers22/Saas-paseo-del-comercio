// Dashboard independiente para testing
export default function TestDashboard() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: '#333', marginBottom: '20px' }}>🎯 Test Dashboard</h1>
      
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '30px',
        borderRadius: '10px',
        marginBottom: '20px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <h2 style={{ margin: 0, fontSize: '24px' }}>✅ Dashboard Funcional</h2>
        <p style={{ margin: '10px 0 0 0', opacity: 0.9 }}>
          El sistema base está funcionando correctamente
        </p>
      </div>

      <div style={{
        background: '#f8f9fa',
        padding: '20px',
        borderRadius: '8px',
        border: '1px solid #e9ecef'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#495057' }}>🔧 Estado de Componentes</h3>
        <div style={{ display: 'grid', gap: '10px' }}>
          <div style={{ padding: '10px', background: '#d4edda', borderRadius: '5px', color: '#155724' }}>
            ✅ ThemeToggle - Creado y listo
          </div>
          <div style={{ padding: '10px', background: '#d4edda', borderRadius: '5px', color: '#155724' }}>
            ✅ DashboardHeader - Creado y listo
          </div>
          <div style={{ padding: '10px', background: '#d4edda', borderRadius: '5px', color: '#155724' }}>
            ✅ DashboardStats - Creado y listo
          </div>
          <div style={{ padding: '10px', background: '#fff3cd', borderRadius: '5px', color: '#856404' }}>
            🔄 Integrando componentes gradualmente...
          </div>
        </div>
      </div>

      <div style={{
        marginTop: '20px',
        padding: '15px',
        background: '#e3f2fd',
        borderRadius: '8px',
        border: '1px solid #90caf9'
      }}>
        <p style={{ margin: 0, color: '#1565c0', fontWeight: '500' }}>
          📝 Próximo paso: Integrar los nuevos componentes profesionales uno por uno
        </p>
      </div>
    </div>
  );
}