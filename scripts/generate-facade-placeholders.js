/**
 * Script para generar imágenes placeholder temporales para las fachadas
 * Ejecutar: node scripts/generate-facade-placeholders.js
 */

const fs = require('fs');
const path = require('path');

const categories = [
  { id: 'tecnologia', name: 'TECNOLOGÍA', color1: '#1e3a8a', color2: '#3b82f6' },
  { id: 'comidas', name: 'COMIDAS', color1: '#7c2d12', color2: '#f97316' },
  { id: 'moda', name: 'MODA', color1: '#831843', color2: '#ec4899' },
  { id: 'hogar', name: 'HOGAR', color1: '#581c87', color2: '#a855f7' },
  { id: 'salud', name: 'SALUD', color1: '#14532d', color2: '#22c55e' },
  { id: 'servicios', name: 'SERVICIOS', color1: '#1e293b', color2: '#64748b' },
  { id: 'automotriz', name: 'AUTOMOTRIZ', color1: '#1e293b', color2: '#475569' },
  { id: 'juguetes', name: 'JUGUETES', color1: '#9f1239', color2: '#f43f5e' },
  { id: 'belleza', name: 'BELLEZA', color1: '#9f1239', color2: '#fb7185' },
  { id: 'deportes', name: 'DEPORTES', color1: '#164e63', color2: '#06b6d4' },
  { id: 'profesional', name: 'BELLEZA PROFESIONAL', color1: '#831843', color2: '#db2777' },
];

const facadesDir = path.join(__dirname, '..', 'public', 'assets', 'facades');

// Asegurarse de que el directorio existe
if (!fs.existsSync(facadesDir)) {
  fs.mkdirSync(facadesDir, { recursive: true });
}

categories.forEach(category => {
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="${category.id}-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${category.color1};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${category.color2};stop-opacity:1" />
    </linearGradient>
  </defs>
  <!-- Fondo degradado -->
  <rect width="1200" height="800" fill="url(#${category.id}-gradient)"/>
  
  <!-- Piso -->
  <rect y="700" width="1200" height="100" fill="#1e293b" opacity="0.8"/>
  
  <!-- Vitrinas simuladas -->
  <rect x="100" y="200" width="180" height="450" fill="#1e293b" opacity="0.7" rx="5"/>
  <rect x="120" y="220" width="140" height="200" fill="#334155" opacity="0.9"/>
  <rect x="120" y="440" width="140" height="190" fill="#334155" opacity="0.9"/>
  
  <rect x="340" y="200" width="180" height="450" fill="#1e293b" opacity="0.7" rx="5"/>
  <rect x="360" y="220" width="140" height="200" fill="#334155" opacity="0.9"/>
  <rect x="360" y="440" width="140" height="190" fill="#334155" opacity="0.9"/>
  
  <rect x="580" y="200" width="180" height="450" fill="#1e293b" opacity="0.7" rx="5"/>
  <rect x="600" y="220" width="140" height="200" fill="#334155" opacity="0.9"/>
  <rect x="600" y="440" width="140" height="190" fill="#334155" opacity="0.9"/>
  
  <rect x="820" y="200" width="180" height="450" fill="#1e293b" opacity="0.7" rx="5"/>
  <rect x="840" y="220" width="140" height="200" fill="#334155" opacity="0.9"/>
  <rect x="840" y="440" width="140" height="190" fill="#334155" opacity="0.9"/>
  
  <!-- Letrero central -->
  <rect x="300" y="80" width="600" height="80" fill="#1e293b" opacity="0.9" rx="10"/>
  <text x="600" y="135" font-family="Arial, sans-serif" font-size="42" fill="white" text-anchor="middle" font-weight="bold">
    ${category.name}
  </text>
  
  <!-- Luces decorativas -->
  <circle cx="150" cy="170" r="15" fill="#fbbf24" opacity="0.8"/>
  <circle cx="430" cy="170" r="15" fill="#fbbf24" opacity="0.8"/>
  <circle cx="710" cy="170" r="15" fill="#fbbf24" opacity="0.8"/>
  <circle cx="990" cy="170" r="15" fill="#fbbf24" opacity="0.8"/>
  
  <!-- Detalles decorativos -->
  <line x1="0" y1="700" x2="1200" y2="700" stroke="#fbbf24" stroke-width="3"/>
</svg>`;

  const outputPath = path.join(facadesDir, `fachada-${category.id}.svg`);
  fs.writeFileSync(outputPath, svgContent);
  console.log(`✅ Generado: fachada-${category.id}.svg`);
});

console.log('\n🎉 ¡Todos los placeholders SVG han sido generados!');
console.log(`📁 Ubicación: ${facadesDir}`);
console.log('\n💡 Puedes usar estos placeholders temporalmente.');
console.log('   Reemplázalos con imágenes reales en formato .avif para mejor calidad.\n');
