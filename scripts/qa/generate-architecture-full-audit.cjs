const fs = require('fs');
const path = require('path');

const roots = ['.github','backend','components','docs','lib','pages','public','scripts','src','styles','__tests__'];
const codeExt = new Set(['.js','.jsx','.ts','.tsx','.mjs','.cjs']);

function walk(dir){
  const out=[];
  if(!fs.existsSync(dir)) return out;
  for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
    const p = path.join(dir, ent.name);
    if(ent.isDirectory()) out.push(...walk(p));
    else out.push(p.replace(/\\/g,'/'));
  }
  return out;
}

function category(rel){
  if(rel.startsWith('pages/api/')) return 'api-route';
  if(/src\/features\/.+\/domain\/(entities|value-objects)\//.test(rel)) return 'domain';
  if(/src\/features\/.+\/application\/use-cases\//.test(rel)) return 'use-case';
  if(/src\/features\/.+\/infrastructure\/repositories\//.test(rel)) return 'repository';
  if(/src\/features\/.+\/(viewmodel|hooks)\//.test(rel)) return 'viewmodel-hook';
  if(/src\/features\/.+\/view\/components\//.test(rel)) return 'feature-component';
  if(/src\/features\/.+\/view\/pages\//.test(rel)) return 'feature-page';
  if(rel.startsWith('public/')) return 'public-asset';
  if(rel.startsWith('docs/')) return 'docs';
  if(rel.startsWith('scripts/') || rel.startsWith('backend/scripts/')) return 'script';
  return 'other';
}

function limit(rel){
  if(rel.startsWith('pages/api/')) return 40;
  if(/src\/features\/.+\/domain\/(entities|value-objects)\//.test(rel)) return 120;
  if(/src\/features\/.+\/application\/use-cases\//.test(rel)) return 120;
  if(/src\/features\/.+\/infrastructure\/repositories\//.test(rel)) return 150;
  if(/src\/features\/.+\/(viewmodel|hooks)\//.test(rel)) return 120;
  if(/src\/features\/.+\/view\/components\//.test(rel)) return 150;
  if(/src\/features\/.+\/view\/pages\//.test(rel)) return 180;
  return null;
}

const files = roots.flatMap(walk).sort();
let critical=0, high=0, medium=0, ok=0, na=0;
const rows = [];

for(const rel of files){
  const ext = path.extname(rel).toLowerCase();
  const isCode = codeExt.has(ext);
  const cat = category(rel);
  const lim = limit(rel);
  let lines='';
  let sev='N/A';
  const f=[];

  if(isCode){
    const content = fs.readFileSync(rel,'utf8');
    const lineCount = content.split(/\r?\n/).length;
    lines = String(lineCount);

    if(lim !== null && lineCount > lim) f.push(`over-limit(${lim})`);
    if(rel.startsWith('pages/api/') && /error\.stack/.test(content)) f.push('error.stack-in-api');

    if(/\.from\(/.test(content)){
      const allowed = /src\/features\/.+\/infrastructure\/repositories\//.test(rel)
        || /backend\/.+\/repositories\//.test(rel)
        || /backend\/supabase\/models\//.test(rel)
        || /backend\/supabase\/services\//.test(rel);
      if(!allowed) f.push('from-outside-repository');
    }

    if(/createClient\(/.test(content)){
      const allowedCreate = /backend\/supabase\/config\//.test(rel)
        || /lib\/supabaseClient\.js$/.test(rel)
        || /src\/lib\/supabaseClient/.test(rel);
      if(!allowedCreate) f.push('createClient-outside-config');
    }

    if((/from\s+['\"][^'\"]*src\/shared\/data/.test(content) || /from\s+['\"]@\/shared\/data/.test(content))
      && (/src\/features\/.+\/(view|viewmodel|hooks)\//.test(rel) || rel.startsWith('pages/') || rel.startsWith('components/'))){
      f.push('forbidden-shared-data-import');
    }

    if(/fetch\(/.test(content) && !rel.startsWith('pages/api/')
      && (/src\/features\/.+\/view\//.test(rel) || /^pages\/.+\.(js|jsx|ts|tsx)$/.test(rel) || /^components\/.+\.(js|jsx|ts|tsx)$/.test(rel))){
      f.push('fetch-in-view-layer');
    }

    if((/supabaseClient|from\s+['\"][^'\"]*supabase/.test(content)) && /src\/features\/.+\/(view|viewmodel|hooks)\//.test(rel)){
      f.push('supabase-in-ui-layer');
    }

    if(/\.(backup|old|deprecated|bak)\./.test(rel)) f.push('legacy-backup-file');

    if(f.length===0){ sev='OK'; ok++; }
    else {
      const hasCritical = f.includes('forbidden-shared-data-import') || f.includes('from-outside-repository') || f.includes('supabase-in-ui-layer') || (f.includes('over-limit(40)') && cat==='api-route');
      const hasHigh = f.includes('fetch-in-view-layer') || f.some(x=>x.startsWith('over-limit(')) || f.includes('createClient-outside-config') || f.includes('error.stack-in-api');
      if(hasCritical){ sev='CRITICAL'; critical++; }
      else if(hasHigh){ sev='HIGH'; high++; }
      else { sev='MEDIUM'; medium++; }
    }
  } else {
    if(/\.(backup|old|deprecated|bak)$/.test(rel) || /\.(backup|old|deprecated|bak)\./.test(rel)){
      sev='MEDIUM'; medium++; f.push('legacy-backup-file');
    } else { sev='N/A'; na++; }
  }

  rows.push(`| ${rel} | ${cat} | ${lines} | ${sev} | ${f.length?f.join(', '):'-'} |`);
}

const out=[];
out.push('# Auditoria Completa Por Archivo');
out.push('');
out.push(`Fecha: ${new Date().toISOString()} UTC`);
out.push('');
out.push('Cobertura: .github, backend, components, docs, lib, pages, public, scripts, src, styles, __tests__.');
out.push('');
out.push('## Resumen');
out.push(`- Total archivos auditados: ${files.length}`);
out.push(`- CRITICAL: ${critical}`);
out.push(`- HIGH: ${high}`);
out.push(`- MEDIUM: ${medium}`);
out.push(`- OK: ${ok}`);
out.push(`- N/A: ${na}`);
out.push('');
out.push('## Detalle por archivo');
out.push('');
out.push('| Archivo | Categoria | Lineas | Severidad | Hallazgos |');
out.push('|---|---:|---:|---|---|');
out.push(...rows);

fs.writeFileSync('.github/project-context/architecture-full-audit.md', out.join('\n'),'utf8');
console.log('OK: generado .github/project-context/architecture-full-audit.md con', files.length, 'archivos');
