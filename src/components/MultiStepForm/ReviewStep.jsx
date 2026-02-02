import {
  ModusWcTypography,
  ModusWcDivider,
  ModusWcCheckbox,
} from '@trimble-oss/moduswebcomponents-react';
import { getOptionLabel, formatFileSize } from './utils';
import { genderOptions, countryOptions, stateOptionsByCountry } from './constants';

export function ReviewStep({ formData, onCheckboxChange }) {
  return (
    <div className="step-content review-step">
      <div className="review-section">
        <ModusWcTypography
          hierarchy="h5"
          size="sm"
          weight="semibold"
          label="Personal Information"
        />
        <ModusWcDivider />
        <div className="review-grid">
          <div className="review-item">
            <span className="review-label">Name:</span>
            <span className="review-value">
              {formData.firstName} {formData.lastName}
            </span>
          </div>
          <div className="review-item">
            <span className="review-label">Date of Birth:</span>
            <span className="review-value">{formData.dateOfBirth}</span>
          </div>
          <div className="review-item">
            <span className="review-label">Gender:</span>
            <span className="review-value">
              {getOptionLabel(genderOptions, formData.gender)}
            </span>
          </div>
        </div>
      </div>

      <div className="review-section">
        <ModusWcTypography
          hierarchy="h5"
          size="sm"
          weight="semibold"
          label="Contact Information"
        />
        <ModusWcDivider />
        <div className="review-grid">
          <div className="review-item">
            <span className="review-label">Email:</span>
            <span className="review-value">{formData.email}</span>
          </div>
          <div className="review-item">
            <span className="review-label">Phone:</span>
            <span className="review-value">{formData.phone}</span>
          </div>
        </div>
      </div>

      <div className="review-section">
        <ModusWcTypography
          hierarchy="h5"
          size="sm"
          weight="semibold"
          label="Address"
        />
        <ModusWcDivider />
        <div className="review-grid">
          <div className="review-item">
            <span className="review-label">Country:</span>
            <span className="review-value">
              {getOptionLabel(countryOptions, formData.country)}
            </span>
          </div>
          <div className="review-item">
            <span className="review-label">State/Province:</span>
            <span className="review-value">
              {formData.country && stateOptionsByCountry[formData.country]
                ? getOptionLabel(stateOptionsByCountry[formData.country], formData.state)
                : formData.state}
            </span>
          </div>
          <div className="review-item">
            <span className="review-label">City:</span>
            <span className="review-value">{formData.city}</span>
          </div>
          <div className="review-item full-width">
            <span className="review-label">Address:</span>
            <span className="review-value">{formData.addressLine1}</span>
          </div>
        </div>
      </div>

      <div className="review-section">
        <ModusWcTypography
          hierarchy="h5"
          size="sm"
          weight="semibold"
          label="Documents"
        />
        <ModusWcDivider />
        <div className="review-grid">
          <div className="review-item full-width">
            <span className="review-label">Uploaded Files:</span>
            {formData.uploadedFiles.length > 0 ? (
              <div className="review-files">
                {formData.uploadedFiles.map((file, index) => (
                  <span key={index} className="review-file-tag">
                    {file.name} ({formatFileSize(file.size)})
                  </span>
                ))}
              </div>
            ) : (
              <span className="review-value">No files uploaded</span>
            )}
          </div>
        </div>
      </div>

      <div className="review-section preferences-section">
        <ModusWcTypography
          hierarchy="h5"
          size="sm"
          weight="semibold"
          label="Preferences"
        />
        <ModusWcDivider />
        <ModusWcCheckbox
          label="Subscribe to newsletter"
          value={formData.newsletter}
          onInputChange={onCheckboxChange}
          aria-label="Subscribe to newsletter"
        />
      </div>
    </div>
  );
}
