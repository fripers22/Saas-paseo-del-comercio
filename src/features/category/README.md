# Feature: category

## Proposito
Renderiza la vista de plazoleta por categoria y expone contratos de viewmodel para consumo desde pages y componentes de UI.

## Estado actual
Este feature esta en migracion incremental a Clean Architecture + MVVM.
Actualmente mantiene un adapter transicional hacia modulos legacy en `src/shared/data/**` a traves de `application/use-cases/category-legacy-data.use-case.js`.

## Responsabilidades por capa
- `domain/`: entidades y reglas de categoria (sin dependencias externas).
- `application/use-cases/`: orquestacion de operaciones de categoria.
- `infrastructure/`: repositorios y acceso a datos (pendiente de consolidacion completa).
- `view/`: componentes y pagina de categoria.
- `viewmodel/`: hooks y contratos consumidos por la vista.

## Contratos publicos actuales
- `viewmodel/useCategoryViewModel.js`: estado y handlers para `CategoryPage`.
- `viewmodel/category-data.contract.js`: contrato de datos de categoria para la vista.

## Limites (que NO pertenece aqui)
- No hacer queries directas a Supabase en `view/` o `viewmodel/`.
- No importar `src/shared/data/**` desde `view/components` ni `view/pages`.
- No agregar logica de negocio en paginas de Next.js.

## Deuda tecnica pendiente
- Reemplazar adapter legacy por repositorio propio en `infrastructure/repositories`.
- Definir entidades/value objects de categoria en `domain/`.
- Reducir tamano de `useCategoryViewModel` para cumplir limite recomendado por archivo.
