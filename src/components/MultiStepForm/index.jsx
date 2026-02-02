import { useState, useRef, useEffect } from 'react';
import { ModusWcCard, ModusWcModal, ModusWcButton } from '@trimble-oss/moduswebcomponents-react';

import { steps, genderOptions, countryOptions, stateOptionsByCountry } from './constants';
import { PersonalStep } from './PersonalStep';
import { ContactStep } from './ContactStep';
import { AddressStep } from './AddressStep';
import { DocumentsStep } from './DocumentsStep';
import { ReviewStep } from './ReviewStep';
import { ProgressSection } from './ProgressSection';
import { NavigationButtons } from './NavigationButtons';
import { SuccessView } from './SuccessView';

import './MultiStepForm.css';

const initialFormData = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  email: '',
  phone: '',
  country: '',
  state: '',
  city: '',
  addressLine1: '',
  newsletter: false,
  uploadedFiles: [],
};

export function MultiStepForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const progressRef = useRef(null);
  const genderSelectRef = useRef(null);
  const countrySelectRef = useRef(null);
  const stateSelectRef = useRef(null);
  const submitModalRef = useRef(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const progress = ((currentStep + 1) / steps.length) * 100;

  useEffect(() => {
    if (progressRef.current) {
      progressRef.current.value = progress;
    }
  }, [progress]);

  useEffect(() => {
    if (genderSelectRef.current) {
      genderSelectRef.current.options = genderOptions;
    }
    if (countrySelectRef.current) {
      countrySelectRef.current.options = countryOptions;
    }
  }, [currentStep]);

  useEffect(() => {
    if (stateSelectRef.current) {
      const stateOptions = formData.country
        ? stateOptionsByCountry[formData.country] || [{ label: 'Select State', value: '' }]
        : [{ label: 'Select State', value: '' }];
      stateSelectRef.current.options = stateOptions;
    }
  }, [formData.country, currentStep]);

  useEffect(() => {
    if (!showSubmitModal || !submitModalRef.current) return;
    const modalEl = submitModalRef.current;
    const dialog = modalEl.querySelector?.('dialog') ?? modalEl.shadowRoot?.querySelector?.('dialog');
    if (dialog) dialog.showModal();
  }, [showSubmitModal]);

  const handleInputChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => {
      if (field === 'country') {
        return { ...prev, [field]: value, state: '' };
      }
      return { ...prev, [field]: value };
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleCheckboxChange = (e) => {
    setFormData((prev) => ({ ...prev, newsletter: e.target.value }));
  };

  const handleFileSelect = (e) => {
    const fileList = e.detail;
    if (fileList && fileList.length > 0) {
      const filesArray = Array.from(fileList).map((file) => ({
        name: file.name,
        size: file.size,
        type: file.type,
        file: file,
      }));
      setFormData((prev) => ({
        ...prev,
        uploadedFiles: [...prev.uploadedFiles, ...filesArray],
      }));
    }
  };

  const handleRemoveFile = (index) => {
    setFormData((prev) => ({
      ...prev,
      uploadedFiles: prev.uploadedFiles.filter((_, i) => i !== index),
    }));
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 0) {
      if (!formData.firstName.trim()) {
        newErrors.firstName = { level: 'error', message: 'First name is required' };
      }
      if (!formData.lastName.trim()) {
        newErrors.lastName = { level: 'error', message: 'Last name is required' };
      }
      if (!formData.dateOfBirth) {
        newErrors.dateOfBirth = { level: 'error', message: 'Date of birth is required' };
      }
      if (!formData.gender) {
        newErrors.gender = { level: 'error', message: 'Please select a gender' };
      }
    }

    if (step === 1) {
      if (!formData.email.trim()) {
        newErrors.email = { level: 'error', message: 'Email is required' };
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = { level: 'error', message: 'Please enter a valid email address' };
      }
      if (!formData.phone || !/^[\d\s\-+()]+$/.test(formData.phone)) {
        newErrors.phone = { level: 'error', message: 'Please enter a valid phone number' };
      }
    }

    if (step === 2) {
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
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    setSubmitted(true);
    console.log('Form submitted:', formData);
  };

  const openSubmitModal = () => {
    setShowSubmitModal(true);
  };

  const closeSubmitModal = () => {
    const modalEl = submitModalRef.current;
    const dialog = modalEl?.querySelector?.('dialog') ?? modalEl?.shadowRoot?.querySelector?.('dialog');
    if (dialog) dialog.close();
    setShowSubmitModal(false);
  };

  const handleConfirmSubmit = () => {
    handleSubmit();
    closeSubmitModal();
  };

  const handleReset = () => {
    setFormData(initialFormData);
    setErrors({});
    setSubmitted(false);
    setCurrentStep(0);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <PersonalStep
            formData={formData}
            errors={errors}
            onInputChange={handleInputChange}
            genderSelectRef={genderSelectRef}
          />
        );
      case 1:
        return (
          <ContactStep
            formData={formData}
            errors={errors}
            onInputChange={handleInputChange}
          />
        );
      case 2:
        return (
          <AddressStep
            formData={formData}
            errors={errors}
            onInputChange={handleInputChange}
            countrySelectRef={countrySelectRef}
            stateSelectRef={stateSelectRef}
          />
        );
      case 3:
        return (
          <DocumentsStep
            formData={formData}
            onFileSelect={handleFileSelect}
            onRemoveFile={handleRemoveFile}
          />
        );
      default:
        return (
          <ReviewStep
            formData={formData}
            onCheckboxChange={handleCheckboxChange}
          />
        );
    }
  };

  if (submitted) {
    return <SuccessView onReset={handleReset} />;
  }

  return  (
    <div className="multi-step-form-container" style={{height:'90vh'}}>
      <ModusWcCard bordered>
        <div className="multi-step-form">
          <ProgressSection
            currentStep={currentStep}
            steps={steps}
            progress={progress}
            progressRef={progressRef}
          />

          <div className="step-container">{renderStepContent()}</div>

          <NavigationButtons
            currentStep={currentStep}
            stepsLength={steps.length}
            onPrevious={handlePrevious}
            onNext={handleNext}
            onSubmit={openSubmitModal}
          />
        </div>
      </ModusWcCard>

      <ModusWcModal
        ref={submitModalRef}
        modalId="submit-confirm-modal"
        aria-label="Confirm submission"
        backdrop="static"
        showClose={true}
      >
        <span slot="header">Confirm submission</span>
        <span slot="content">
          Are you sure you want to submit the form? You cannot change your answers after submitting.
        </span>
        <div slot="footer" className="submit-modal-footer">
          <ModusWcButton
            variant="outlined"
            color="secondary"
            onButtonClick={closeSubmitModal}
            aria-label="Cancel"
          >
            Cancel
          </ModusWcButton>
          <ModusWcButton
            color="primary"
            onButtonClick={handleConfirmSubmit}
            aria-label="Confirm submit"
          >
            Confirm
          </ModusWcButton>
        </div>
      </ModusWcModal>
    </div>
  );
}

export default MultiStepForm;
