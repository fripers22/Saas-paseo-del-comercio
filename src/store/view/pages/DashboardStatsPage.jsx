// ...eliminado, ya que se importa abajo...

import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

// Recibe las estadísticas por props (usando Outlet context)
import { useOutletContext } from "react-router-dom";

const DashboardStatsPage = () => {
  const { stats, products } = useOutletContext() || {};

  const COLORS = ['#1976d2', '#c9a227', '#43a047', '#d32f2f', '#7e57c2', '#ff9800'];

  const barData = products ? products.map(p => ({ name: p.name, clicks: p.clicks ?? 0 })) : [];
  const pieData = products ? products.map(p => ({ name: p.name, value: p.clicks ?? 0 })) : [];

  return (
    <div style={{ color: '#fff', padding: '2rem', maxWidth: 900, margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem' }}>Estadísticas de tu tienda</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center' }}>
        <div style={{ background: '#232323', borderRadius: 12, padding: '1.2rem', minWidth: 260, flex: '1 1 260px', boxShadow: '0 2px 8px #0002' }}>
          <strong>Total de vistas:</strong>
          <span style={{ float: 'right', fontWeight: 700, color: '#1976d2' }}>{stats?.totalViews ?? 0}</span>
        </div>
        <div style={{ background: '#232323', borderRadius: 12, padding: '1.2rem', minWidth: 260, flex: '1 1 260px', boxShadow: '0 2px 8px #0002' }}>
          <strong>Producto más visto:</strong>
          <span style={{ float: 'right', fontWeight: 700, color: '#c9a227' }}>{stats?.mostViewedProduct ?? 'Ninguno'}</span>
        </div>
        <div style={{ background: '#232323', borderRadius: 12, padding: '1.2rem', minWidth: 260, flex: '1 1 260px', boxShadow: '0 2px 8px #0002' }}>
          <strong>Total de productos:</strong>
          <span style={{ float: 'right', fontWeight: 700, color: '#43a047' }}>{products?.length ?? 0}</span>
        </div>
      </div>

      <div style={{ marginTop: '2.5rem', display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center' }}>
        <div style={{ background: '#232323', borderRadius: 12, padding: '2rem', minWidth: 340, flex: '1 1 340px', boxShadow: '0 2px 8px #0002' }}>
          <h3 style={{ color: '#c9a227', marginBottom: '1rem' }}>Clicks por producto</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData}>
              <XAxis dataKey="name" stroke="#fff" tick={{ fill: '#fff', fontSize: 12 }} />
              <YAxis stroke="#fff" tick={{ fill: '#fff', fontSize: 12 }} allowDecimals={false} />
              <Tooltip wrapperStyle={{ background: '#232323', color: '#fff', borderRadius: 8 }} labelStyle={{ color: '#c9a227' }} itemStyle={{ color: '#1976d2' }} />
              <Bar dataKey="clicks" fill="#1976d2" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: '#232323', borderRadius: 12, padding: '2rem', minWidth: 340, flex: '1 1 340px', boxShadow: '0 2px 8px #0002' }}>
          <h3 style={{ color: '#c9a227', marginBottom: '1rem' }}>Distribución de vistas</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip wrapperStyle={{ background: '#232323', color: '#fff', borderRadius: 8 }} labelStyle={{ color: '#c9a227' }} itemStyle={{ color: '#1976d2' }} />
              <Legend iconType="circle" wrapperStyle={{ color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default DashboardStatsPage;
