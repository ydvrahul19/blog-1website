// Country list, dial codes and states, ported from MilestoneHire.
export const COUNTRIES = [
  { code: 'US', name: 'United States', dial: '+1' }, { code: 'CA', name: 'Canada', dial: '+1' },
  { code: 'AU', name: 'Australia', dial: '+61' }, { code: 'IN', name: 'India', dial: '+91' },
  { code: 'GB', name: 'United Kingdom', dial: '+44' }, { code: 'AE', name: 'United Arab Emirates', dial: '+971' },
  { code: 'SG', name: 'Singapore', dial: '+65' }, { code: 'DE', name: 'Germany', dial: '+49' },
  { code: 'FR', name: 'France', dial: '+33' }, { code: 'NZ', name: 'New Zealand', dial: '+64' },
  { code: 'IE', name: 'Ireland', dial: '+353' }, { code: 'NL', name: 'Netherlands', dial: '+31' },
  { code: 'PH', name: 'Philippines', dial: '+63' }, { code: 'PK', name: 'Pakistan', dial: '+92' },
  { code: 'BD', name: 'Bangladesh', dial: '+880' }, { code: 'LK', name: 'Sri Lanka', dial: '+94' },
  { code: 'NP', name: 'Nepal', dial: '+977' }, { code: 'ZA', name: 'South Africa', dial: '+27' },
  { code: 'NG', name: 'Nigeria', dial: '+234' }, { code: 'OTHER', name: 'Other', dial: '' },
];
const L = (s) => s.split('|');
// States for the main markets; other countries get a free-text field.
export const STATES = {
  US: L('Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming'),
  CA: L('Alberta|British Columbia|Manitoba|New Brunswick|Newfoundland and Labrador|Northwest Territories|Nova Scotia|Nunavut|Ontario|Prince Edward Island|Quebec|Saskatchewan|Yukon'),
  AU: L('Australian Capital Territory|New South Wales|Northern Territory|Queensland|South Australia|Tasmania|Victoria|Western Australia'),
  IN: L('Andhra Pradesh|Arunachal Pradesh|Assam|Bihar|Chhattisgarh|Delhi|Goa|Gujarat|Haryana|Himachal Pradesh|Jharkhand|Karnataka|Kerala|Madhya Pradesh|Maharashtra|Manipur|Meghalaya|Mizoram|Nagaland|Odisha|Punjab|Rajasthan|Sikkim|Tamil Nadu|Telangana|Tripura|Uttar Pradesh|Uttarakhand|West Bengal|Other (Union Territory)'),
};

// Phone SMS code is needed only for these countries (ISO codes).
export const PHONE_VERIFY_COUNTRIES = ['US', 'CA', 'AU']
export const needsPhoneVerification = (country) => PHONE_VERIFY_COUNTRIES.includes(country)
export const SOURCES = ['Google', 'Instagram', 'Friend', 'LinkedIn', 'Other']
