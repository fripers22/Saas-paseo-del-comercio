import { fieldGuides, fieldGuideTitles } from './guideConfig';

export function renderInfoButton(showGuides, activeHint, toggleHint, fieldKey, ariaLabel) {
  if (!showGuides || !fieldGuides[fieldKey]) return null;

  return (
    <button
      type="button"
      className="info-badge"
      aria-label={ariaLabel}
      aria-expanded={activeHint === fieldKey}
      onClick={() => toggleHint(fieldKey)}
    >
      <span>?</span>
    </button>
  );
}

export function GuidePanel({ showGuides, activeHint, onClose }) {
  if (!showGuides || !activeHint || !fieldGuides[activeHint]) return null;

  const guide = fieldGuides[activeHint];
  const panelTitle = fieldGuideTitles[activeHint] || 'Información del campo';

  return (
    <aside className="info-panel" onClick={(event) => event.stopPropagation()}>
      <div className="info-panel-header">
        <div>
          <span className="info-panel-label">Guía interactiva</span>
          <h4>{panelTitle}</h4>
        </div>
        <button type="button" className="info-panel-close" aria-label="Cerrar ayuda" onClick={onClose}>
          ✕
        </button>
      </div>
      <p className="info-panel-text">{guide.text}</p>
      {guide.example && (
        <div className="info-panel-example">
          <span>Ejemplo</span>
          <p>{guide.example}</p>
        </div>
      )}
    </aside>
  );
}
