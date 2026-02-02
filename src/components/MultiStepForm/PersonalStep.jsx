import { ModusWcTextInput, ModusWcDate, ModusWcSelect } from '@trimble-oss/moduswebcomponents-react';

export function PersonalStep({ formData, errors, onInputChange, genderSelectRef }) {
  return (
    <div className="step-content">
      <div className="form-row">
        <div className="form-field">
          <ModusWcTextInput
            label="First Name"
            required
            value={formData.firstName}
            feedback={errors.firstName}
            onInputChange={onInputChange('firstName')}
            aria-label="First name"
          />
        </div>
        <div className="form-field">
          <ModusWcTextInput
            label="Last Name"
            required
            value={formData.lastName}
            feedback={errors.lastName}
            onInputChange={onInputChange('lastName')}
            aria-label="Last name"
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-field">
          <ModusWcDate
            size="md"
            label="Date of Birth"
            required
            value={formData.dateOfBirth}
            feedback={errors.dateOfBirth}
            max={new Date().toISOString().split('T')[0]}
            onInputChange={onInputChange('dateOfBirth')}
            aria-label="Date of birth"
          />
        </div>
        <div className="form-field">
          <ModusWcSelect
            ref={genderSelectRef}
            label="Gender"
            required
            value={formData.gender}
            feedback={errors.gender}
            onInputChange={onInputChange('gender')}
            aria-label="Gender"
          />
        </div>
      </div>
    </div>
  );
}
