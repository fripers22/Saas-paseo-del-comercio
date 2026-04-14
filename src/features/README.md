# Arquitectura de Features - TAREA-02

## Estructura Objetivo

Cada feature tiene capas separadas por responsabilidad:

```
src/features/<nombre>/
├── domain/              → Entidades puras, CERO Supabase
├── application/         → Orquestación, use-cases
│   └── use-cases/
├── infrastructure/      → Acceso a datos (Supabase, APIs)
│   └── repositories/
├── view/                → Componentes React (SOLO UI, NO lógica)
└── viewmodel/           → Hooks coordinadores (view ↔ application)
```

## Restricciones Arquitectónicas

### ✅ PERMITIDO

- ✅ Domain → Application (entidades en Use Cases)
- ✅ Application → Infrastructure (delegación a repositorio)
- ✅ Infrastructure → Supabase (ÚNICA capa con acceso)
- ✅ View → Viewmodel (componentes usan hooks)
- ✅ Viewmodel → Application (hooks llaman use-cases)
- ✅ Import de utilidades compartidas desde `lib/` o `@/shared/utils`

### 🚫 PROHIBIDO

- 🚫 View → Supabase directo (NO `.from()` en componentes)
- 🚫 View → Application (NO access directo a use-cases)
- 🚫 View/Viewmodel → `@/shared/data` (NO imports de legacy)
- 🚫 Domain → Supabase (NO dependencias externas)
- 🚫 Domain → Infrastructure (NO imports de repositorios)
- 🚫 Componente React > 150 líneas (dividir por responsabilidad)

## Features Completados (TAREA-02)

| Feature | Domain | Application | Infrastructure | View | Viewmodel | Status |
|---------|--------|-------------|-----------------|------|-----------|--------|
| store | ✅ | ✅ | ✅ | ✅ | ✅ | 100% |
| products | ✅ | ✅ | ✅ | ✅ | ✅ | 100% |
| dashboard | ✅ | ✅ | ✅ | ✅ | ✅ | 100% |
| category | ✅ | ✅ | ✅ | ✅ | ✅ | 100% |
| auth | ✅ | ✅ | ✅ | ✅ | ✅ | 100% |
| catalog | ✅ | ✅ | ✅ | ✅ | ✅ | 100% |

## Migraciones Requeridas (En Progreso)

- [ ] Limpiar `src/shared/data` imports en views
- [ ] Mover assets de componentes legacy a features owning
- [ ] Crear eslint rules contra imports prohibidos

---

**Last Updated**: 14 Apr 2026 - TAREA-02 Sprint 1
