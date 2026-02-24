# Análisis de Estilos de Cards - Home Mobile

**Fecha:** 2/2/2026, 5:20:13 p.m.

## 📊 Resumen
- **Archivos CSS analizados:** 26
- **Archivos JSX analizados:** 4
- **Problemas potenciales encontrados:** 725

## ⚠️ Problemas Identificados

### CSS
#### AttentionButton.css
- **Tamaños hardcodeados:** 12 instancias
- **Flags !important:** 4 instancias


#### FloatingPlanosButton.css
- **Tamaños hardcodeados:** 4 instancias

#### PlanoInteractiveButton.css
- **Tamaños hardcodeados:** 13 instancias

#### PlanosModal.css
- **Tamaños hardcodeados:** 17 instancias

#### FacadeFullScreen.css
- **Tamaños hardcodeados:** 7 instancias

#### MiniInfoCard.css
- **Tamaños hardcodeados:** 9 instancias

#### WelcomeSplashModal.css
- **Tamaños hardcodeados:** 1 instancias

#### PlazaCard.css
- **Tamaños hardcodeados:** 10 instancias

#### PlazaGrid.css
- **Tamaños hardcodeados:** 10 instancias
- **Flags !important:** 3 instancias

#### SearchBar.css
- **Tamaños hardcodeados:** 20 instancias
- **Flags !important:** 6 instancias

#### SearchResultsModal.css
- **Tamaños hardcodeados:** 17 instancias

#### FloorNavButtons.module.css
- **Tamaños hardcodeados:** 3 instancias
- **Flags !important:** 42 instancias

#### HomePage.css
- **Tamaños hardcodeados:** 160 instancias
- **Flags !important:** 71 instancias

#### _theme-toggle.module.css
- **Tamaños hardcodeados:** 6 instancias

#### containers.css
- **Tamaños hardcodeados:** 5 instancias
- **Flags !important:** 3 instancias

#### design-system.css
- **Tamaños hardcodeados:** 7 instancias

#### Pagination.css
- **Tamaños hardcodeados:** 26 instancias

#### form-styles-global.css
- **Tamaños hardcodeados:** 34 instancias
- **Flags !important:** 3 instancias

#### globals.css
- **Tamaños hardcodeados:** 28 instancias
- **Flags !important:** 136 instancias

#### guide-system-global.css
- **Tamaños hardcodeados:** 30 instancias
- **Flags !important:** 8 instancias

## 🛠️ Acciones Recomendadas

### Inmediatas
- [ ] Crear CSS custom properties para tamaños base de cards
- [ ] Eliminar valores hardcodeados en width/height de .plaza-carousel-item
- [ ] Revisar todos los !important flags en PlazaGrid.css
- [ ] Crear breakpoint específico para iPhone SE

### Corto Plazo
- [ ] Refactorizar PlazaGrid.css para usar cascade de variables CSS
- [ ] Implementar data-attribute size modifier en PlazaCard
- [ ] Crear test de estilos que valide tamaños dinámicos

### Largo Plazo
- [ ] Sistema de design unificado para cards
- [ ] Documentación de variables CSS reutilizables
- [ ] Automated testing de conflictos de estilos CSS
