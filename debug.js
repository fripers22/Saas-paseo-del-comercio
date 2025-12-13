// Debug script to test imports using ES modules
console.log('🔍 Testing imports...');

import('./src/store/data/dashboardData.js')
  .then(module => {
    console.log('✅ dashboardData imported successfully');
    console.log('📊 dashboardMetrics keys:', Object.keys(module.dashboardMetrics || module.default || module));
  })
  .catch(error => {
    console.error('❌ Error importing dashboardData:', error.message);
    console.error('📍 Stack:', error.stack);
  });

// Try browser-only component import
console.log('ℹ️ Note: DashboardHeader is a React component and cannot be tested directly in Node.js');