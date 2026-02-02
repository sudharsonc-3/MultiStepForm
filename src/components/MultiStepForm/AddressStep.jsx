import { ModusWcTextInput, ModusWcSelect } from '@trimble-oss/moduswebcomponents-react';

export function AddressStep({
  formData,
  errors,
  onInputChange,
  countrySelectRef,
  stateSelectRef,
}) {
  return (
    <div className="step-content">
      <div className="form-row">
        <div className="form-field">
          <ModusWcSelect
            ref={countrySelectRef}
            label="Country"
            required
            value={formData.country}
            feedback={errors.country}
            onInputChange={onInputChange('country')}
            aria-label="Country"
            bordered={true}
          />
        </div>
        <div className="form-field">
          <ModusWcSelect
            ref={stateSelectRef}
            label="State/Province"
            required
            value={formData.state}
            feedback={errors.state}
            onInputChange={onInputChange('state')}
            aria-label="State or Province"
            bordered={true}
            disabled={!formData.country}
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-field">
          <ModusWcTextInput
            label="City"
            required
            value={formData.city}
            feedback={errors.city}
            onInputChange={onInputChange('city')}
            aria-label="City"
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-field full-width">
          <ModusWcTextInput
            label="Address Line 1"
            required
            value={formData.addressLine1}
            feedback={errors.addressLine1}
            onInputChange={onInputChange('addressLine1')}
            aria-label="Address line 1"
            placeholder="Street address, P.O. box, company name"
          />
        </div>
      </div>
    </div>
  );
}
