import { ModusWcProgress, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react';

export function ProgressSection({ currentStep, steps, progress, progressRef }) {
  return (
    <div className="progress-section">
      <div className="progress-header">
        <span>
          Step {currentStep + 1} of {steps.length}
        </span>
        <span>{Math.round(progress)}%</span>
      </div>
      <ModusWcProgress ref={progressRef} value={progress} max={100} />
      <ModusWcTypography
        hierarchy="h4"
        size="md"
        weight="semibold"
        label={steps[currentStep].label}
      />
    </div>
  );
}
