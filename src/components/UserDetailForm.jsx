import { useState, useRef, useEffect } from 'react';
import {
  ModusWcCard,
  ModusWcTextInput,
  ModusWcSelect,
  ModusWcDate,
  ModusWcCheckbox,
  ModusWcButton,
  ModusWcDivider,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';

const genderOptions = [
  { label: 'Select Gender', value: '' },
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
  { label: 'Prefer not to say', value: 'not_specified' },
];

const countryOptions = [
  { label: 'Select Country', value: '' },
  { label: 'United States', value: 'us' },
  { label: 'United Kingdom', value: 'uk' },
  { label: 'Canada', value: 'ca' },
  { label: 'Australia', value: 'au' },
  { label: 'Germany', value: 'de' },
  { label: 'India', value: 'in' },
];

const stateOptionsByCountry = {
  us: [
    { label: 'Select State', value: '' },
    { label: 'California', value: 'ca' },
    { label: 'New York', value: 'ny' },
    { label: 'Texas', value: 'tx' },
    { label: 'Florida', value: 'fl' },
    { label: 'Illinois', value: 'il' },
  ],
  uk: [
    { label: 'Select Region', value: '' },
    { label: 'England', value: 'england' },
    { label: 'Scotland', value: 'scotland' },
    { label: 'Wales', value: 'wales' },
    { label: 'Northern Ireland', value: 'ni' },
  ],
  ca: [
    { label: 'Select Province', value: '' },
    { label: 'Ontario', value: 'on' },
    { label: 'Quebec', value: 'qc' },
    { label: 'British Columbia', value: 'bc' },
    { label: 'Alberta', value: 'ab' },
  ],
  au: [
    { label: 'Select State', value: '' },
    { label: 'New South Wales', value: 'nsw' },
    { label: 'Victoria', value: 'vic' },
    { label: 'Queensland', value: 'qld' },
    { label: 'Western Australia', value: 'wa' },
  ],
  de: [
    { label: 'Select State', value: '' },
    { label: 'Bavaria', value: 'bavaria' },
    { label: 'Berlin', value: 'berlin' },
    { label: 'Hamburg', value: 'hamburg' },
    { label: 'Hesse', value: 'hesse' },
  ],
  in: [
    { label: 'Select State', value: '' },
    { label: 'Maharashtra', value: 'mh' },
    { label: 'Karnataka', value: 'ka' },
    { label: 'Tamil Nadu', value: 'tn' },
    { label: 'Delhi', value: 'dl' },
    { label: 'Gujarat', value: 'gj' },
  ],
};

function UserDetailForm() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    country: '',
    state: '',
    city: '',
    addressLine1: '',
    newsletter: false,
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Refs to set options on select elements
  const genderSelectRef = useRef(null);
  const countrySelectRef = useRef(null);
  const stateSelectRef = useRef(null);

  useEffect(() => {
    // Set options on select elements after mount
    if (genderSelectRef.current) {
      genderSelectRef.current.options = genderOptions;
    }
    if (countrySelectRef.current) {
      countrySelectRef.current.options = countryOptions;
    }
  }, []);

  // Update state options when country changes
  useEffect(() => {
    if (stateSelectRef.current) {
      const stateOptions = formData.country
        ? stateOptionsByCountry[formData.country] || [{ label: 'Select State', value: '' }]
        : [{ label: 'Select State', value: '' }];
      stateSelectRef.current.options = stateOptions;
    }
  }, [formData.country]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = { level: 'error', message: 'First name is required' };
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = { level: 'error', message: 'Last name is required' };
    }

    if (!formData.email.trim()) {
      newErrors.email = { level: 'error', message: 'Email is required' };
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = { level: 'error', message: 'Please enter a valid email address' };
    }

    if (!formData.phone || !/^[\d\s\-+()]+$/.test(formData.phone)) {
      newErrors.phone = { level: 'error', message: 'Please enter a valid phone number' };
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = { level: 'error', message: 'Date of birth is required' };
    }

    if (!formData.gender) {
      newErrors.gender = { level: 'error', message: 'Please select a gender' };
    }

    if (!formData.country) {
      newErrors.country = { level: 'error', message: 'Please select a country' };
    }

    if (!formData.state) {
      newErrors.state = { level: 'error', message: 'Please select a state' };
    }

    if (!formData.city.trim()) {
      newErrors.city = { level: 'error', message: 'City is required' };
    }

    if (!formData.addressLine1.trim()) {
      newErrors.addressLine1 = { level: 'error', message: 'Address is required' };
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => {
      // Reset state when country changes
      if (field === 'country') {
        return { ...prev, [field]: value, state: '' };
      }
      return { ...prev, [field]: value };
    });
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleCheckboxChange = (e) => {
    setFormData((prev) => ({ ...prev, newsletter: e.target.value }));
  };

  const handleSubmit = () => {
    if (validateForm()) {
      setSubmitted(true);
      console.log('Form submitted:', formData);
      // In a real app, you would send this data to your backend
    }
  };

  const handleReset = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
      country: '',
      state: '',
      city: '',
      addressLine1: '',
      newsletter: false,
    });
    setErrors({});
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="user-form-container">
        <ModusWcCard bordered aria-label="Success message">
          <span slot="title">Success!</span>
          <p>Your details have been submitted successfully.</p>
          <div slot="actions" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ModusWcButton
              aria-label="Submit another"
              color="primary"
              onButtonClick={handleReset}
            >
              Submit Another
            </ModusWcButton>
          </div>
        </ModusWcCard>
      </div>
    );
  }

  return (
    <div className="user-form-container">
      <ModusWcCard bordered aria-label="User detail form">
        <span slot="title">User Details</span>
        <span slot="subtitle">Please fill in your information</span>

        <div className="form-content">
          {/* Personal Information Section */}
          <div className="form-section">
            <h4 className="section-title">Personal Information</h4>

            <div className="form-row">
              <div className="form-field">
                <ModusWcTextInput
                  label="First Name"
                  required
                  value={formData.firstName}
                  feedback={errors.firstName}
                  onInputChange={handleInputChange('firstName')}
                  aria-label="First name"
                />
              </div>
              <div className="form-field">
                <ModusWcTextInput
                  label="Last Name"
                  required
                  value={formData.lastName}
                  feedback={errors.lastName}
                  onInputChange={handleInputChange('lastName')}
                  aria-label="Last name"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <ModusWcDate
                  size='md'
                  label="Date of Birth"
                  required
                  value={formData.dateOfBirth}
                  feedback={errors.dateOfBirth}
                  max={new Date().toISOString().split('T')[0]}
                  onInputChange={handleInputChange('dateOfBirth')}
                  aria-label="Date of birth"
                />
              </div>
              </div>
            <div className="form-row">

              <div className="form-field">
                <ModusWcSelect
                  ref={genderSelectRef}
                  label="Gender"
                  required
                  value={formData.gender}
                  feedback={errors.gender}
                  onInputChange={handleInputChange('gender')}
                  aria-label="Gender"
                />
              </div>
            </div>
          </div>

          <ModusWcDivider />

          {/* Contact Information Section */}
          <div className="form-section">
            <h4 className="section-title">Contact Information</h4>
            <div className="form-row">
              <div className="form-field">
                <ModusWcTextInput
                  label="Email"
                  type="email"
                  required
                  value={formData.email}
                  feedback={errors.email}
                  onInputChange={handleInputChange('email')}
                  aria-label="Email address"
                />
              </div>
              <div className="form-field">
                <ModusWcTextInput
                  label="Phone Number"
                  type="tel"
                  value={formData.phone}
                  feedback={errors.phone}
                  required
                  onInputChange={handleInputChange('phone')}
                  aria-label="Phone number"
                />
              </div>
            </div>
          </div>

          <ModusWcDivider />

          {/* Address Section */}
          <div className="form-section">
            <h4 className="section-title">Address</h4>
            <div className="form-row">
              <div className="form-field">
                <ModusWcSelect
                  ref={countrySelectRef}
                  label="Country"
                  required
                  value={formData.country}
                  feedback={errors.country}
                  onInputChange={handleInputChange('country')}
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
                  onInputChange={handleInputChange('state')}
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
                  onInputChange={handleInputChange('city')}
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
                  onInputChange={handleInputChange('addressLine1')}
                  aria-label="Address line 1"
                  placeholder="Street address, P.O. box, company name"
                />
              </div>
            </div>
          </div>

          <ModusWcDivider />

          {/* Preferences Section */}
          <div className="form-col" style={{marginLeft:"auto",marginRight:"auto"}}>
            <h4 className="section-title">Preferences</h4>
            <div style={{marginLeft:"-2vw"}}>

              <ModusWcCheckbox
                label="Subscribe to newsletter"
                
                value={formData.newsletter}
                onInputChange={handleCheckboxChange}
                aria-label="Subscribe to newsletter"
                />
                </div>
          </div>
        </div>

        <div slot="actions" className="form-actions">
          <ModusWcButton
            aria-label="Cancel"
            color="danger"
            variant="filled"
            onButtonClick={handleReset}
          >
            Cancel
          </ModusWcButton>
          <ModusWcButton
            aria-label="Submit form"
            color="primary"
            onButtonClick={handleSubmit}
          >
            Submit
          </ModusWcButton>
        </div>
      </ModusWcCard>
    </div>
  );
}

export default UserDetailForm;
