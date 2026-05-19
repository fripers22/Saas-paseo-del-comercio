/** @type {import('next').NextConfig} */
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const r2PublicHost = (() => {
  try {
    return new URL(process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || "").hostname;
  } catch {
    return "";
  }
})();

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL || "https://paseodelcomercio.com";
const canonicalHost = (() => {
  try {
    return new URL(appUrl).hostname;
  } catch {
    return "";
  }
})();

const alternateHost = (() => {
  if (!canonicalHost || canonicalHost === "localhost") {
    return "";
  }

  if (canonicalHost.startsWith("www.")) {
    return canonicalHost.replace(/^www\./, "");
  }

  return `www.${canonicalHost}`;
})();

const cspConnectSources = [
  "'self'",
  "https://*.clerk.accounts.dev",
  "https://clerk.com",
  "https://clerk-telemetry.com",
  "https://challenges.cloudflare.com",
  "https://*.supabase.co",
  "wss://*.supabase.co",
  "https://images.paseodelcomercio.com",
  "https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev",
  ...(r2PublicHost ? [`https://${r2PublicHost}`] : []),
  "https://checkout.epayco.co",
  "https://api.clerk.com",
  "https://nominatim.openstreetmap.org",
  "https://static.cloudflareinsights.com",
];

const getContentSecurityPolicy = () => {
  const isDev = process.env.NODE_ENV !== "production";
  const scriptSrcDirective = isDev
    ? "'self' 'unsafe-inline' 'unsafe-eval' https://*.clerk.accounts.dev https://clerk.com https://challenges.cloudflare.com"
    : "'self' 'unsafe-inline' https://*.clerk.accounts.dev https://clerk.com https://challenges.cloudflare.com";

  return [
    "default-src 'self'",
    `script-src ${scriptSrcDirective}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: https:",
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src ${cspConnectSources.join(" ")}`,
    "frame-src 'self' https://checkout.epayco.co https://*.clerk.accounts.dev https://challenges.cloudflare.com https://maps.google.com https://www.google.com https://www.openstreetmap.org",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
};

const nextConfig = {
  output: "standalone",
  reactStrictMode: true,

  experimental: {
    // Forzar uso de Webpack
    webpackBuildWorker: true,
    // Otras configuraciones
    optimizeCss: false,
    // Habilita MCP integrado de Next.js para herramientas compatibles
    mcpServer: true,
    // Turbopack está activo por defecto en Next.js 16, lo deshabilitamos
  },

  // Configuración de imágenes optimizadas
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // Permitir imágenes desde proxy y dominios externos
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.paseodelcomercio.com",
        port: "",
        pathname: "/**",
      },
      ...(r2PublicHost
        ? [
            {
              protocol: "https",
              hostname: r2PublicHost,
              port: "",
              pathname: "/**",
            },
          ]
        : []),
      {
        protocol: "http",
        hostname: "localhost",
        port: "",
        pathname: "/api/images/**",
      },
      {
        protocol: "https",
        hostname: process.env.VERCEL_PROJECT_PRODUCTION_URL || "localhost",
        port: "",
        pathname: "/api/images/**",
      },
    ],
  },

  // Configuración de compilación
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? {
            exclude: ["error", "warn"],
          }
        : false,
  },

  // Configuración de performance
  poweredByHeader: false,

  async redirects() {
    if (!canonicalHost || !alternateHost) {
      return [];
    }

    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: alternateHost,
          },
        ],
        destination: `https://${canonicalHost}/:path*`,
        permanent: true,
      },
    ];
  },

  // Headers de seguridad
  async headers() {
    return [
      {
        // Videos de introduccion: cache larga en disco del navegador.
        // Las URLs incluyen ?v=N (ver introConfig.js INTRO_ASSETS_VERSION).
        // Cuando se cambia el video, se sube N y el navegador descarga el nuevo.
        // Con URL versionada, immutable es seguro: URLs distintas = archivos distintos.
        source: "/assets/intro/videos/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Posters e imagenes de fallback de la intro: cache moderada.
        source: "/assets/intro/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        // Fondos del home: cache larga (URLs versionadas con ?v=1)
        source: "/assets/ImagesBackgroundHome/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: getContentSecurityPolicy(),
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

// Mapear aliases de jsconfig.json en webpack para que funcionen en producción
nextConfig.webpack = (config, { isServer }) => {
  config.resolve.alias = {
    ...config.resolve.alias,
    "@": path.resolve(__dirname, "./src"),
    "@/features": path.resolve(__dirname, "./src/features"),
    "@/shared": path.resolve(__dirname, "./src/shared"),
    "@/lib": path.resolve(__dirname, "./lib"),
    "@/backend": path.resolve(__dirname, "./backend"),
    "@/components": path.resolve(__dirname, "./components"),
    "@/pages": path.resolve(__dirname, "./pages"),
    "@/styles": path.resolve(__dirname, "./styles"),
    "@/public": path.resolve(__dirname, "./public"),
  };
  return config;
};

export default nextConfig;
