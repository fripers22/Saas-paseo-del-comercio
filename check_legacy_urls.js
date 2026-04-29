import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '.');

dotenv.config({ path: path.join(projectRoot, '.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function checkLegacy() {
  console.log('Chequeando URLs legacy en imagen_productos...\n');
  
  const { data, error } = await supabase
    .from('imagen_productos')
    .select('id, url_imagen, url_thumb, url_medium, url_large')
    .limit(5);

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log('Primeras 5 filas:');
  data.forEach((row, i) => {
    console.log(`\n[${i+1}] ID: ${row.id}`);
    console.log(`  url_imagen: ${row.url_imagen?.substring(0, 70) || 'NULL'}...`);
    console.log(`  url_thumb:  ${row.url_thumb?.substring(0, 70) || 'NULL'}...`);
    console.log(`  url_medium: ${row.url_medium?.substring(0, 70) || 'NULL'}...`);
    console.log(`  url_large:  ${row.url_large?.substring(0, 70) || 'NULL'}...`);
  });

  // Contar URLs legacy
  const { data: legacyCount } = await supabase
    .from('imagen_productos')
    .select('id')
    .or("url_thumb.ilike.%contabo%,url_medium.ilike.%contabo%,url_large.ilike.%contabo%")
    .limit(1);

  console.log(`\n\nConteo de URLs con 'contabo' en variantes: ${legacyCount?.length || 0}`);
}

checkLegacy().catch(console.error);
