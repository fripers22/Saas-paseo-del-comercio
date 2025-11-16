import React from 'react';
import '../styles/ProgressBar.css';

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  onStepClick?: (step: number) => void;
  stepLabels?: string[];
  completedSteps?: number[];
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  currentStep,
  totalSteps = 4,
  onStepClick,
  stepLabels = ['Bienvenida', 'Crear Tienda', 'Agregar Producto', 'Completado'],
  completedSteps = []
}) => {
  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);
  const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;

  const handleStepClick = (step: number) => {
    if (onStepClick && (completedSteps.includes(step) || step === currentStep)) {
      onStepClick(step);
    }
  };

  const getStepStatus = (step: number) => {
    if (completedSteps.includes(step)) return 'completed';
    if (step === currentStep) return 'active';
    return 'pending';
  };

  const isClickable = (step: number) => {
    return completedSteps.includes(step) || step === currentStep;
  };

  return (
    <div className="progress-bar-container">
      {/* Barra de progreso de fondo */}
      <div className="progress-track">
        <div 
          className="progress-fill"
          style={{ width: `${progressPercentage}%` }}
        >
          <div className="progress-shimmer"></div>
        </div>
      </div>

      {/* Steps */}
      <div className="progress-steps">
        {steps.map((step, index) => {
          const status = getStepStatus(step);
          const clickable = isClickable(step);
          
          return (
            <div key={step} className="progress-step-wrapper">
              <button
                onClick={() => handleStepClick(step)}
                disabled={!clickable}
                className={`progress-step ${status} ${clickable ? 'clickable' : ''}`}
                aria-label={`Paso ${step}: ${stepLabels[index]}`}
              >
                <div className="step-circle">
                  {status === 'completed' ? (
                    <svg className="step-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <polyline points="20 6 9 17 4 12" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : status === 'active' ? (
                    <div className="step-pulse">
                      <span className="step-number">{step}</span>
                    </div>
                  ) : (
                    <span className="step-number">{step}</span>
                  )}
                </div>
                
                <span className="step-label">{stepLabels[index]}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Indicador de porcentaje */}
      <div className="progress-percentage">
        <div className="percentage-badge">
          <span className="percentage-value">{Math.round(progressPercentage)}%</span>
          <span className="percentage-text">Completado</span>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;
