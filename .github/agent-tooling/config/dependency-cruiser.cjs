/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  options: {
    doNotFollow: {
      path: "node_modules"
    },
    includeOnly: "^(src|pages|backend)",
    tsPreCompilationDeps: false,
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default"]
    },
    reporterOptions: {
      dot: {
        collapsePattern: "node_modules/[^/]+"
      }
    }
  },
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      from: {},
      to: { circular: true }
    },
    {
      name: "no-view-to-infrastructure",
      comment: "La capa view no debe importar infrastructure ni backend",
      severity: "error",
      from: { path: "^src/features/[^/]+/view/" },
      to: { path: "^src/features/[^/]+/infrastructure/|^backend/|^src/shared/data/" }
    },
    {
      name: "no-viewmodel-to-infrastructure",
      comment: "La capa viewmodel no debe importar infrastructure ni backend",
      severity: "error",
      from: { path: "^src/features/[^/]+/viewmodel/" },
      to: { path: "^src/features/[^/]+/infrastructure/|^backend/|^src/shared/data/" }
    },
    {
      name: "no-domain-to-external-layers",
      comment: "domain debe permanecer puro",
      severity: "error",
      from: { path: "^src/features/[^/]+/domain/" },
      to: { path: "^src/features/[^/]+/(application|infrastructure|view|viewmodel)/|^pages/|^backend/" }
    },
    {
      name: "no-api-to-supabase-client-direct",
      comment: "API routes no deben depender directo de backend/supabase config",
      severity: "warn",
      from: { path: "^pages/api/" },
      to: { path: "^backend/supabase/config/" }
    }
  ]
};
