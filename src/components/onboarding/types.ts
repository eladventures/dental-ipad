export interface ProfileInfoData {
  avatar?: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  phone?: string;
  email?: string;
}

export interface ProfessionalInfoData {
  licenseNumber?: string;
  specialty?: string[]; // Array since multiple: true
  practicingSince?: string;
  signature?: string;
}

export interface ClinicInfoData {
  name: string;
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
}
