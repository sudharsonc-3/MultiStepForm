import { ModusWcCard, ModusWcTypography, ModusWcButton } from '@trimble-oss/moduswebcomponents-react';

export function SuccessView({ onReset }) {
  return (
    <div className="multi-step-form-container">
      <ModusWcCard bordered aria-label="Success message">
        <div className="success-content">
          <ModusWcTypography
            hierarchy="h3"
            size="lg"
            weight="semibold"
            label="Success!"
          />
          <p>Your details have been submitted successfully.</p>
          <ModusWcButton
            aria-label="Submit another"
            color="primary"
            onButtonClick={onReset}
          >
            Submit Another
          </ModusWcButton>
        </div>
      </ModusWcCard>
    </div>
  );
}
