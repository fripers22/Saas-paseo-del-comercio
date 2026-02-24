#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

const legacyBase = ['con', 'tabo'].join('');
const legacyBucket = `${legacyBase}_images`;

const LEGACY_PATTERNS = [
  new RegExp(`\\b${legacyBase}\\b`, 'i'),
  new RegExp(`${legacyBase}storage\\.com`, 'i'),
  new RegExp(`\\b${legacyBucket}\\b`, 'i'),
  new RegExp(`scripts\\/storage\\/${legacyBase}\\/`, 'i'),
  new RegExp(`backend\\/${legacyBucket}\\/`, 'i'),
];

const FLOWS = [
  {
    id: 'tienda',
    nombre: 'Crear/Modificar tienda',
    frontend: [
      {
        file: 'src/shared/data/CreateStore/storeData.js',
        mustContain: [
          '/api/tiendas/crear'
        ]
      },
      {
        file: 'src/features/store/view/pages/CreateStorePage.jsx',
        mustContain: [
          '/api/tiendas/${storeId}/update'
        ]
      },
      {
        file: 'src/features/store/view/pages/hooks/useFileUpload.js',
        mustContain: [
          '/api/upload/image'
        ]
      }
    ],
    backend: [
      {
        file: 'pages/api/upload/image.js',
        mustContain: [
          'ImageStorageService',
          'uploadImageWithVariants'
        ]
      },
      {
        file: 'pages/api/tiendas/crear.js',
        mustContain: [
          'req.method !== "POST"',
          'createStore('
        ]
      },
      {
        file: 'pages/api/tiendas/[id]/update.js',
        mustContain: [
          'req.method !== "PUT"',
          'ImageStorageService.deleteImageByUrl'
        ]
      }
    ]
  },
  {
    id: 'producto',
    nombre: 'Crear/Modificar producto',
    frontend: [
      {
        file: 'src/features/store/view/pages/hooks/useProductForm.js',
        mustContain: [
          '/api/products/create',
          '/api/products/${initialProduct.id}'
        ]
      },
      {
        file: 'src/features/store/services/imageUploadService.js',
        mustContain: [
          '/api/upload/producto-imagen'
        ]
      }
    ],
    backend: [
      {
        file: 'pages/api/upload/producto-imagen.js',
        mustContain: [
          'ImageStorageService',
          'uploadImageWithVariants'
        ]
      },
      {
        file: 'pages/api/products/create.js',
        mustContain: [
          "req.method !== 'POST'",
          'createProductComplete('
        ]
      },
      {
        file: 'pages/api/products/[id].js',
        mustContain: [
          "if (req.method === 'PUT')",
          "if (req.method === 'DELETE')"
        ]
      }
    ]
  },
  {
    id: 'organizacion',
    nombre: 'Crear/Modificar organización',
    frontend: [
      {
        file: 'src/store/data/organizationData.js',
        mustContain: [
          "method: 'POST'",
          "method: 'PUT'",
          '${API_BASE_URL}/${orgId}/imagenes'
        ]
      },
      {
        file: 'src/features/dashboard/view/components/CreateOrganizationModal.jsx',
        mustContain: [
          'createOrganization(',
          'uploadOrganizationLogo('
        ]
      },
      {
        file: 'src/features/dashboard/view/components/EditOrganizationModal.jsx',
        mustContain: [
          '/api/organizaciones/${organization.id}',
          '/api/organizaciones/${organization.id}/imagenes'
        ]
      }
    ],
    backend: [
      {
        file: 'pages/api/organizaciones/index.js',
        mustContain: [
          "case 'POST'",
          'handlePost'
        ]
      },
      {
        file: 'pages/api/organizaciones/[id].js',
        mustContain: [
          "case \"PUT\"",
          'handlePut'
        ]
      },
      {
        file: 'pages/api/organizaciones/[id]/imagenes.js',
        mustContain: [
          'ImageStorageService',
          'uploadImageWithVariants',
          'deleteImageByUrl'
        ]
      }
    ]
  },
  {
    id: 'plazoleta',
    nombre: 'Crear/Modificar plazoleta',
    frontend: [
      {
        file: 'src/features/administracionBD/view/pages/AgregarPlazoletaPage.jsx',
        mustContain: [
          '/api/plazoletas/create',
          '/api/plazoletas/${editingId}',
          '/api/imagenes/upload'
        ]
      }
    ],
    backend: [
      {
        file: 'pages/api/imagenes/upload.js',
        mustContain: [
          'ImageStorageService',
          'uploadImageWithVariants'
        ]
      },
      {
        file: 'pages/api/plazoletas/create.js',
        mustContain: [
          "req.method !== 'POST'",
          ".from('plazoleta')",
          '.insert('
        ]
      },
      {
        file: 'pages/api/plazoletas/[id].js',
        mustContain: [
          "if (req.method === 'PUT')",
          'ImageStorageService.deleteImageByUrl'
        ]
      }
    ]
  },
  {
    id: 'contactos',
    nombre: 'Agregar/Modificar contactos',
    frontend: [
      {
        file: 'src/features/administracionBD/view/pages/GestionarContactosPage.jsx',
        mustContain: [
          '/api/contactos-empresa/create',
          '/api/contactos-empresa/update/${editingId}',
          '/api/imagenes/upload'
        ]
      }
    ],
    backend: [
      {
        file: 'pages/api/imagenes/upload.js',
        mustContain: [
          'ImageStorageService',
          'uploadImageWithVariants'
        ]
      },
      {
        file: 'pages/api/contactos-empresa/create.js',
        mustContain: [
          "req.method !== 'POST'",
          'contactosEmpresaService.createContactoEmpresa'
        ]
      },
      {
        file: 'pages/api/contactos-empresa/update/[id].js',
        mustContain: [
          "req.method !== 'PUT'",
          'contactosEmpresaService.updateContactoEmpresa'
        ]
      }
    ]
  },
  {
    id: 'redes',
    nombre: 'Agregar/Modificar redes sociales',
    frontend: [
      {
        file: 'src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx',
        mustContain: [
          '/api/redes-sociales/create',
          '/api/redes-sociales/update/${editingId}',
          '/api/imagenes/upload'
        ]
      }
    ],
    backend: [
      {
        file: 'pages/api/imagenes/upload.js',
        mustContain: [
          'ImageStorageService',
          'uploadImageWithVariants'
        ]
      },
      {
        file: 'pages/api/redes-sociales/create.js',
        mustContain: [
          "req.method !== 'POST'",
          'redesSocialesService.createRedSocial'
        ]
      },
      {
        file: 'pages/api/redes-sociales/update/[id].js',
        mustContain: [
          "req.method !== 'PUT'",
          'redesSocialesService.updateRedSocial'
        ]
      }
    ]
  }
];

function readText(relPath) {
  const absPath = path.join(projectRoot, relPath);
  if (!fs.existsSync(absPath)) {
    return { ok: false, error: 'Archivo no existe', content: '' };
  }

  try {
    const content = fs.readFileSync(absPath, 'utf8');
    return { ok: true, error: null, content };
  } catch (error) {
    return { ok: false, error: error.message, content: '' };
  }
}

function hasLegacyResidue(content) {
  return LEGACY_PATTERNS.some((pattern) => pattern.test(content));
}

function checkFile({ file, mustContain }) {
  const result = readText(file);
  if (!result.ok) {
    return {
      file,
      ok: false,
      errors: [result.error],
      missing: [],
      hasLegacy: false,
    };
  }

  const missing = mustContain.filter((snippet) => !result.content.includes(snippet));
  const hasLegacy = hasLegacyResidue(result.content);
  const errors = [];

  if (missing.length > 0) {
    errors.push(`Faltan patrones: ${missing.join(' | ')}`);
  }

  if (hasLegacy) {
    errors.push('Contiene referencias legacy prohibidas');
  }

  return {
    file,
    ok: errors.length === 0,
    errors,
    missing,
    hasLegacy,
  };
}

function verifyFlow(flow) {
  const frontendChecks = flow.frontend.map(checkFile);
  const backendChecks = flow.backend.map(checkFile);
  const checks = [...frontendChecks, ...backendChecks];

  return {
    ...flow,
    checks,
    ok: checks.every((item) => item.ok),
  };
}

function printFlow(flowResult) {
  const prefix = flowResult.ok ? '✅' : '❌';
  console.log(`\n${prefix} ${flowResult.nombre}`);

  for (const check of flowResult.checks) {
    if (check.ok) {
      console.log(`  ✅ ${check.file}`);
    } else {
      console.log(`  ❌ ${check.file}`);
      for (const error of check.errors) {
        console.log(`     - ${error}`);
      }
    }
  }
}

function main() {
  console.log('========================================');
  console.log('VERIFICACIÓN FORMULARIOS INSERT/UPDATE R2');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);
  console.log(`Flujos objetivo: ${FLOWS.length}`);

  const results = FLOWS.map(verifyFlow);
  results.forEach(printFlow);

  const passing = results.filter((flow) => flow.ok).length;
  const failing = results.length - passing;

  console.log('\n========================================');
  console.log('RESUMEN');
  console.log('========================================');
  console.log(`Flujos OK: ${passing}/${results.length}`);
  console.log(`Flujos con hallazgos: ${failing}/${results.length}`);

  if (failing > 0) {
    console.error('\n❌ Verificación fallida: hay flujos con hallazgos');
    process.exit(1);
  }

  console.log('\n✅ Todos los flujos de formularios solicitados validan integración con storage R2 y sin residuos legacy');
}

main();
