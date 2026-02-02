import { ModusWcButton } from '@trimble-oss/moduswebcomponents-react';

export function NavigationButtons({
  currentStep,
  stepsLength,
  onPrevious,
  onNext,
  onSubmit,
}) {
  return (
    <div className="navigation-buttons">
      <ModusWcButton
        variant="outlined"
        color="secondary"
        onButtonClick={onPrevious}
        disabled={currentStep === 0}
        aria-label="Previous step"
      >
        Previous
      </ModusWcButton>
      {currentStep < stepsLength - 1 ? (
        <ModusWcButton
          key="nav-next"
          color="primary"
          onButtonClick={onNext}
          aria-label="Next step"
        >
          Next
        </ModusWcButton>
      ) : (
        <ModusWcButton
          key="nav-submit"
          color="primary"
          onButtonClick={onSubmit}
          aria-label="Submit form"
        >
          Submit
        </ModusWcButton>
      )}
    </div>
  );
}
