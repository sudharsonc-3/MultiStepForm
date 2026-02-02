export const genderOptions = [
  { label: 'Select Gender', value: '' },
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
  { label: 'Prefer not to say', value: 'not_specified' },
];

export const countryOptions = [
  { label: 'Select Country', value: '' },
  { label: 'United States', value: 'us' },
  { label: 'United Kingdom', value: 'uk' },
  { label: 'Canada', value: 'ca' },
  { label: 'Australia', value: 'au' },
  { label: 'Germany', value: 'de' },
  { label: 'India', value: 'in' },
];

export const stateOptionsByCountry = {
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

export const steps = [
  { id: 'personal', label: 'Personal Information' },
  { id: 'contact', label: 'Contact Information' },
  { id: 'address', label: 'Address' },
  { id: 'documents', label: 'Documents' },
  { id: 'review', label: 'Review & Submit' },
];
