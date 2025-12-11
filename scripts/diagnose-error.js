#!/usr/bin/env node

/**
 * 🔍 Script de diagnóstico para identificar errores en Next.js
 * Ejecutar con: node scripts/diagnose-error.js
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

console.log('\n🔍 INICIANDO DIAGNÓSTICO DEL PROYECTO NEXT.JS\n');
console.log('='.repeat(60));

// 1. Verificar archivos críticos
console.log('\n📁 1. VERIFICANDO ARCHIVOS CRÍTICOS:');
const criticalFiles = [
  'next.config.js',
  'package.json',
  'pages/_app.jsx',
  'pages/_document.jsx',
  'pages/index.jsx'
];

criticalFiles.forEach(file => {
  const path = join(projectRoot, file);
  const exists = existsSync(path);
  console.log(`  ${exists ? '✅' : '❌'} ${file}`);
});

// 2. Verificar dependencias incompatibles
console.log('\n📦 2. VERIFICANDO DEPENDENCIAS:');
try {
  const packageJson = JSON.parse(readFileSync(join(projectRoot, 'package.json'), 'utf-8'));
  
  console.log('  Dependencias actuales:');
  console.log(`    - Next.js: ${packageJson.dependencies.next || 'NO INSTALADO'}`);
  console.log(`    - React: ${packageJson.dependencies.react || 'NO INSTALADO'}`);
  console.log(`    - React-DOM: ${packageJson.dependencies['react-dom'] || 'NO INSTALADO'}`);
  
  // ⚠️ INCOMPATIBILIDADES CRÍTICAS CON NEXT.JS
  const incompatibleDeps = {
    'react-router-dom': '❌ INCOMPATIBLE - Next.js usa su propio router',
    'vite': '⚠️  CONFLICTO - Next.js no usa Vite'
  };
  
  console.log('\n  ⚠️  Dependencias problemáticas encontradas:');
  Object.keys(incompatibleDeps).forEach(dep => {
    if (packageJson.dependencies[dep] || packageJson.devDependencies?.[dep]) {
      console.log(`    ${incompatibleDeps[dep]}: ${packageJson.dependencies[dep] || packageJson.devDependencies[dep]}`);
    }
  });
} catch (error) {
  console.error('  ❌ Error leyendo package.json:', error.message);
}

// 3. Verificar imports problemáticos
console.log('\n🔍 3. VERIFICANDO IMPORTS EN pages/index.jsx:');
try {
  const indexContent = readFileSync(join(projectRoot, 'pages/index.jsx'), 'utf-8');
  
  const problematicImports = [
    { pattern: /from ['"]react-router-dom['"]/g, issue: 'react-router-dom (incompatible con Next.js)' },
    { pattern: /useNavigate|useLocation|useParams/g, issue: 'Hooks de React Router (usar next/navigation)' },
    { pattern: /BrowserRouter|Routes|Route/g, issue: 'Componentes de React Router' }
  ];
  
  problematicImports.forEach(({ pattern, issue }) => {
    const matches = indexContent.match(pattern);
    if (matches) {
      console.log(`  ❌ Detectado: ${issue}`);
      console.log(`     Ocurrencias: ${matches.length}`);
    }
  });
} catch (error) {
  console.error('  ❌ Error leyendo pages/index.jsx:', error.message);
}

// 4. Verificar HomePage
console.log('\n🏠 4. VERIFICANDO HomePage COMPONENT:');
const homePagePath = join(projectRoot, 'src/features/home/view/pages/HomePage.jsx');
if (existsSync(homePagePath)) {
  try {
    const homePageContent = readFileSync(homePagePath, 'utf-8');
    
    // Verificar imports problemáticos en HomePage
    if (homePageContent.includes('react-router-dom')) {
      console.log('  ❌ PROBLEMA CRÍTICO: HomePage usa react-router-dom');
      console.log('     Líneas problemáticas:');
      
      const lines = homePageContent.split('\n');
      lines.forEach((line, index) => {
        if (line.includes('react-router-dom') || 
            line.includes('useNavigate') || 
            line.includes('useLocation')) {
          console.log(`     Línea ${index + 1}: ${line.trim()}`);
        }
      });
    }
    
    // Verificar si usa sessionStorage/localStorage sin protección SSR
    if (homePageContent.includes('sessionStorage') || homePageContent.includes('localStorage')) {
      const hasSSRProtection = homePageContent.includes('typeof window') || 
                                homePageContent.includes('typeof sessionStorage');
      console.log(`  ${hasSSRProtection ? '✅' : '⚠️'} Uso de Storage API (SSR protection: ${hasSSRProtection ? 'SÍ' : 'NO'})`);
    }
  } catch (error) {
    console.error('  ❌ Error leyendo HomePage.jsx:', error.message);
  }
} else {
  console.log('  ❌ HomePage.jsx no encontrado');
}

// 5. Recomendaciones
console.log('\n💡 5. RECOMENDACIONES:');
console.log('  1. Eliminar react-router-dom del proyecto');
console.log('  2. Reemplazar useNavigate() con next/navigation (useRouter)');
console.log('  3. Reemplazar useLocation() con next/navigation (usePathname, useSearchParams)');
console.log('  4. Proteger código cliente con useEffect() o "use client"');
console.log('  5. Usar el sistema de routing de Next.js (carpeta pages/)');

console.log('\n='.repeat(60));
console.log('\n✅ DIAGNÓSTICO COMPLETADO\n');
