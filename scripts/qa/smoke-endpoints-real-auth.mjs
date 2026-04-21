import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..', '..');

loadEnv({ path: path.join(repoRoot, '.env.local') });

const BASE_URL = process.env.SMOKE_BASE_URL || 'http://localhost:3001';
const CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY;
const RUN_AT_UTC = new Date().toISOString();

function nowIso() {
  return new Date().toISOString();
}

function excerpt(value, max = 240) {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  if (!text) return '';
  return text.length <= max ? text : `${text.slice(0, max)}...`;
}

async function clerkApi(pathname, options = {}) {
  if (!CLERK_SECRET_KEY) {
    throw new Error('CLERK_SECRET_KEY no esta disponible en entorno');
  }

  const response = await fetch(`https://api.clerk.com${pathname}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${CLERK_SECRET_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const bodyText = await response.text();
  let body;
  try {
    body = JSON.parse(bodyText);
  } catch {
    body = bodyText;
  }

  if (!response.ok) {
    throw new Error(`Clerk API ${pathname} fallo (${response.status}): ${excerpt(body, 320)}`);
  }

  return body;
}

function getPrimaryEmail(user) {
  const emails = Array.isArray(user?.email_addresses) ? user.email_addresses : [];
  if (!emails.length) return '';

  if (user?.primary_email_address_id) {
    const primary = emails.find((item) => item?.id === user.primary_email_address_id);
    if (primary?.email_address) return primary.email_address;
  }

  return emails[0]?.email_address || '';
}

function getPrimaryPhone(user) {
  const phones = Array.isArray(user?.phone_numbers) ? user.phone_numbers : [];
  if (!phones.length) return '';

  if (user?.primary_phone_number_id) {
    const primary = phones.find((item) => item?.id === user.primary_phone_number_id);
    if (primary?.phone_number) return primary.phone_number;
  }

  return phones[0]?.phone_number || '';
}

function buildSyncPayload(user) {
  const firstName = user?.first_name || '';
  const lastName = user?.last_name || '';
  const fullName = `${firstName} ${lastName}`.trim() || user?.username || 'Usuario Smoke';
  const technicalEmail = `smoke.${user?.id || 'user'}@example.local`;

  return {
    nombre_completo: fullName,
    email: technicalEmail,
    telefono: getPrimaryPhone(user),
  };
}

async function getAuthContext() {
  const users = await clerkApi('/v1/users?limit=10');
  const selectedUser = users?.find((item) => item?.id && getPrimaryEmail(item))
    || users?.find((item) => item?.id)
    || null;
  const userId = selectedUser?.id;

  if (!userId) {
    throw new Error('No hay usuarios en Clerk para generar sesion de smoke');
  }

  const syncPayload = buildSyncPayload(selectedUser);

  const session = await clerkApi('/v1/sessions', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId }),
  });

  if (!session?.id) {
    throw new Error('No se pudo crear sesion Clerk');
  }

  const tokenPayload = await clerkApi(`/v1/sessions/${session.id}/tokens`, {
    method: 'POST',
    body: JSON.stringify({}),
  });

  if (!tokenPayload?.jwt) {
    throw new Error('No se pudo generar JWT de sesion Clerk');
  }

  return {
    userId,
    sessionId: session.id,
    bearerToken: tokenPayload.jwt,
    syncPayload,
  };
}

async function callApi({
  name,
  method,
  endpoint,
  authMode,
  token,
  body,
}) {
  const startedAt = Date.now();
  const url = `${BASE_URL}${endpoint}`;

  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (authMode === 'bearer' && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  let responseText = '';
  let parsedBody = null;
  let parseError = null;

  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    responseText = await response.text();

    try {
      parsedBody = JSON.parse(responseText);
    } catch (error) {
      parseError = error.message;
    }
  } catch (error) {
    return {
      name,
      method,
      endpoint,
      url,
      authMode,
      status: 0,
      ok: false,
      durationMs: Date.now() - startedAt,
      timestampUtc: nowIso(),
      error: error.message,
      responseExcerpt: '',
    };
  }

  return {
    name,
    method,
    endpoint,
    url,
    authMode,
    status: response.status,
    ok: response.ok,
    durationMs: Date.now() - startedAt,
    timestampUtc: nowIso(),
    parsedBody,
    rawBody: responseText,
    responseExcerpt: excerpt(parsedBody ?? responseText),
    parseError,
  };
}

function resolveIdFromResult(result, candidates) {
  if (!result || !result.ok) return null;

  for (const candidatePath of candidates) {
    const parts = candidatePath.split('.');
    let value = result;
    for (const part of parts) {
      if (value == null) break;
      value = value[part];
    }

    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && value.trim()) {
      const asNumber = Number.parseInt(value, 10);
      if (!Number.isNaN(asNumber)) return asNumber;
    }
  }

  return null;
}

async function main() {
  console.log(`[SMOKE] Inicio: ${RUN_AT_UTC}`);
  console.log(`[SMOKE] Base URL: ${BASE_URL}`);

  const auth = await getAuthContext();
  console.log(`[SMOKE] Clerk user utilizado: ${auth.userId}`);

  const results = [];

  const staticTests = [
    {
      name: 'usuarios.sync.post',
      method: 'POST',
      endpoint: '/api/usuarios/sync',
      authMode: 'bearer',
      body: auth.syncPayload,
    },
    {
      name: 'usuarios.sync.get',
      method: 'GET',
      endpoint: '/api/usuarios/sync',
      authMode: 'bearer',
    },
    {
      name: 'usuarios.buscar',
      method: 'GET',
      endpoint: '/api/usuarios/buscar?query=ju',
      authMode: 'bearer',
    },
    {
      name: 'search.index',
      method: 'POST',
      endpoint: '/api/search',
      authMode: 'bearer',
      body: {
        query: 'burger',
        searchType: 'all',
        limit: 5,
        offset: 0,
      },
    },
    {
      name: 'tiendas.by-user',
      method: 'GET',
      endpoint: `/api/tiendas/by-user?clerkUserId=${encodeURIComponent(auth.userId)}`,
      authMode: 'bearer',
    },
    {
      name: 'tiendas.index',
      method: 'GET',
      endpoint: '/api/tiendas?limit=5',
      authMode: 'bearer',
    },
    {
      name: 'products.index',
      method: 'POST',
      endpoint: '/api/products',
      authMode: 'bearer',
      body: {
        limit: 5,
        offset: 0,
      },
    },
    {
      name: 'organizaciones.index',
      method: 'GET',
      endpoint: '/api/organizaciones?limit=5',
      authMode: 'bearer',
    },
    {
      name: 'organizaciones.search',
      method: 'GET',
      endpoint: '/api/organizaciones/search?q=centro&limit=5',
      authMode: 'bearer',
    },
    {
      name: 'plazoletas.get-all',
      method: 'GET',
      endpoint: '/api/plazoletas/get-all',
      authMode: 'bearer',
    },
  ];

  const responseMap = new Map();

  for (const test of staticTests) {
    const result = await callApi({
      ...test,
      token: auth.bearerToken,
    });

    results.push(result);
    responseMap.set(test.name, result);
  }

  const tiendasByUserRaw = responseMap.get('tiendas.by-user');
  const tiendasIndexRaw = responseMap.get('tiendas.index');
  const productsIndexRaw = responseMap.get('products.index');
  const organizacionesIndexRaw = responseMap.get('organizaciones.index');
  const plazoletasRaw = responseMap.get('plazoletas.get-all');

  const tiendaId = resolveIdFromResult(tiendasByUserRaw, [
    'parsedBody.data.0.id',
    'parsedBody.tiendas.0.id',
  ]) || resolveIdFromResult(tiendasIndexRaw, [
    'parsedBody.stores.0.id',
    'parsedBody.tiendas.0.id',
  ]);

  const productId = resolveIdFromResult(productsIndexRaw, [
    'parsedBody.products.0.id',
  ]);

  const organizationId = resolveIdFromResult(organizacionesIndexRaw, [
    'parsedBody.data.0.id',
  ]);

  const plazoletaId = resolveIdFromResult(plazoletasRaw, [
    'parsedBody.data.0.id',
  ]);

  const dynamicTests = [];

  if (tiendaId) {
    dynamicTests.push(
      {
        name: 'tiendas.by-id',
        method: 'GET',
        endpoint: `/api/tiendas/${tiendaId}`,
        authMode: 'bearer',
      },
      {
        name: 'tiendas.product-count',
        method: 'GET',
        endpoint: `/api/tiendas/${tiendaId}/productos/count`,
        authMode: 'bearer',
      },
    );
  }

  if (productId) {
    dynamicTests.push({
      name: 'products.by-id',
      method: 'GET',
      endpoint: `/api/products/${productId}`,
      authMode: 'bearer',
    });
  }

  if (organizationId) {
    dynamicTests.push({
      name: 'organizaciones.by-id',
      method: 'GET',
      endpoint: `/api/organizaciones/${organizationId}`,
      authMode: 'bearer',
    });
  }

  for (const test of dynamicTests) {
    const result = await callApi({
      ...test,
      token: auth.bearerToken,
    });
    results.push(result);
  }

  const artifactDir = path.join(
    repoRoot,
    'artifacts',
    'smoke-endpoints-real-auth',
    RUN_AT_UTC.replaceAll(':', '-').replaceAll('.', '-'),
  );

  await fs.mkdir(artifactDir, { recursive: true });

  const artifact = {
    metadata: {
      runAtUtc: RUN_AT_UTC,
      baseUrl: BASE_URL,
      authMode: 'clerk-session-jwt',
      clerkUserId: auth.userId,
      clerkSessionId: auth.sessionId,
    },
    idsResolved: {
      tiendaId: tiendaId || null,
      productId: productId || null,
      organizationId: organizationId || null,
      plazoletaId: plazoletaId || null,
    },
    results,
  };

  const artifactPath = path.join(artifactDir, 'results.json');
  await fs.writeFile(artifactPath, `${JSON.stringify(artifact, null, 2)}\n`, 'utf8');

  const okCount = results.filter((item) => item.ok).length;
  const failCount = results.length - okCount;

  console.log(`[SMOKE] Resultados OK: ${okCount}`);
  console.log(`[SMOKE] Resultados FAIL: ${failCount}`);
  console.log(`[SMOKE] Evidencia JSON: ${artifactPath}`);

  if (failCount > 0) {
    process.exitCode = 2;
  }
}

main().catch((error) => {
  console.error('[SMOKE] Error fatal:', error.message);
  process.exitCode = 1;
});
