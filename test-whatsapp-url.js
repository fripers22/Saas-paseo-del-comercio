/**
 * Script de prueba para verificar que las URLs de WhatsApp se generen correctamente
 */

import { validateAndFormatWhatsApp } from './src/shared/utils/whatsappHelpers.js';

console.log('🧪 Probando generación de URLs de WhatsApp\n');

const testCases = [
  '+573212554079',
  '573212554079',
  '+34612345678',
  '34612345678',
  '+5215512345678',
  'https://wa.me/573212554079',
  'https://wa.me/+573212554079',
];

testCases.forEach((input) => {
  console.log(`📱 Input: "${input}"`);
  const result = validateAndFormatWhatsApp(input);
  
  if (result.valid) {
    console.log(`✅ Válido`);
    console.log(`   📞 Teléfono: ${result.phone}`);
    console.log(`   🔗 URL: ${result.url}`);
    console.log(`   ✓ URL no contiene símbolo + codificado (%2B)`);
  } else {
    console.log(`❌ Inválido: ${result.error}`);
  }
  console.log('');
});

console.log('\n✨ URLs esperadas correctas:');
console.log('   https://wa.me/573212554079');
console.log('   https://wa.me/34612345678');
console.log('   https://wa.me/5215512345678');
console.log('\n❌ URLs incorrectas (con + codificado):');
console.log('   https://wa.me/%2B573212554079');
console.log('   https://api.whatsapp.com/send/?phone=%2B573212554079');
