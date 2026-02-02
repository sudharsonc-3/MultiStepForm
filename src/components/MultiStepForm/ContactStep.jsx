import { ModusWcTextInput } from '@trimble-oss/moduswebcomponents-react';

export function ContactStep({ formData, errors, onInputChange }) {
  return (
    <div className="step-content">
      <div className="form-row">
        <div className="form-field">
          <ModusWcTextInput
            label="Email"
            type="email"
            required
            value={formData.email}
            feedback={errors.email}
            onInputChange={onInputChange('email')}
            aria-label="Email address"
          />
        </div>
        <div className="form-field">
          <ModusWcTextInput
            label="Phone Number"
            type="tel"
            required
            value={formData.phone}
            feedback={errors.phone}
            onInputChange={onInputChange('phone')}
            aria-label="Phone number"
          />
        </div>
      </div>
    </div>
  );
}
