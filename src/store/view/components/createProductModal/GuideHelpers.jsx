import { fieldGuides, fieldGuideTitles } from './guideConfig';

export function renderInfoButton(showGuides, activeHint, toggleHint, fieldKey, ariaLabel) {
  if (!showGuides || !fieldGuides[fieldKey]) return null;

  return (
    <button
      type="button"
      className={`info-badge ${activeHint === fieldKey ? 'active' : ''}`}
      aria-label={ariaLabel}
      aria-expanded={activeHint === fieldKey}
      onClick={() => toggleHint(fieldKey)}
    >
      ?
    </button>
  );
}

export function GuidePanel({ showGuides, activeHint, onClose, isMobile }) {
  if (!showGuides || !activeHint || !fieldGuides[activeHint]) return null;

  const guide = fieldGuides[activeHint];
  const panelTitle = fieldGuideTitles[activeHint] || 'Información del campo';

  // Mobile: bottom sheet with backdrop
  if (isMobile) {
    return (
      <div className="guide-float-backdrop" onClick={onClose}>
        <aside className="guide-float-panel mobile-sheet" onClick={(e) => e.stopPropagation()}>
          <div className="guide-float-header">
            <div className="guide-float-title-group">
              <span className="guide-float-badge">📖 Guía</span>
              <h4 className="guide-float-title">{panelTitle}</h4>
            </div>
            <button type="button" className="guide-float-close" aria-label="Cerrar guía" onClick={onClose}>
              ✕
            </button>
          </div>
          <p className="guide-float-text">{guide.text}</p>
          {guide.example && (
            <div className="guide-float-example">
              <span>💡 Ejemplo</span>
              <p>{guide.example}</p>
            </div>
          )}
        </aside>
      </div>
    );
  }

  // Desktop: centered floating panel
  return (
    <div className="guide-float-backdrop" onClick={onClose}>
      <aside className="guide-float-panel desktop-float" onClick={(e) => e.stopPropagation()}>
        <div className="guide-float-header">
          <div className="guide-float-title-group">
            <span className="guide-float-badge">📖 Guía</span>
            <h4 className="guide-float-title">{panelTitle}</h4>
          </div>
          <button type="button" className="guide-float-close" aria-label="Cerrar guía" onClick={onClose}>
            ✕
          </button>
        </div>
        <p className="guide-float-text">{guide.text}</p>
        {guide.example && (
          <div className="guide-float-example">
            <span>💡 Ejemplo</span>
            <p>{guide.example}</p>
          </div>
        )}
      </aside>
    </div>
  );
}
