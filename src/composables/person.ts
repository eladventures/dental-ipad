import { toDateIso8601, fromRawData } from './utils';

export function fromRawPerson(data: any) {
  const obj: any = fromRawData(
    [
      // dest, src = dest, formatter = v => v
      ['id'],
      ['avatar', 'picURL'],
      ['name.firstName'],
      ['name.lastName'],
      ['name.middleName'],
      ['name.suffix'],
      ['name.academicSuffix'],
      ['name.professionalSuffix'],
      ['sex'],
      ['dateOfBirth', undefined, toDateIso8601],
      ['bloodType'],
      ['maritalStatus'],
      ['contact.email', 'email'],
      ['contact.phone', 'mobileNo'],
      ['address.street1'],
      ['address.street2'],
      ['address.village'],
      ['address.city'],
      ['address.province'],
      ['address.state'],
      ['address.postalCode', 'address.zipCode'],
      ['address.country'],
      ['emergencyContact.name', 'emergencyContactName'],
      ['emergencyContact.relationship', 'emergencyContactRelationship'],
      ['emergencyContact.phone', 'emergencyContactMobileNo'],
      ['family.father.name', 'fathersName'],
      ['family.father.phone', 'fathersMobileNo'],
      ['family.father.religion', 'fathersReligion'],
      ['family.father.nationality', 'fathersNationality'],
      ['family.mother.name', 'mothersName'],
      ['family.mother.phone', 'mothersMobileNo'],
      ['family.mother.religion', 'mothersReligion'],
      ['family.mother.nationality', 'mothersNationality'],
      ['work.company', 'company'],
      ['work.position', 'companyPosition'],
      ['tags'],
      ['doctorPractice.since', 'doc_practicingSince', toDateIso8601],
      ['doctorPractice.signature', 'doc_eSignatureURL'],
      ['doctorPractice.professions', 'doc_professions'],
      ['doctorPractice.specialties', 'doc_specialties'],
      ['doctorPractice.PRCLicense.number', 'doc_PRCLicenseNo', String],
      ['doctorPractice.PRCLicense.validUntil', 'doc_PRCLicenseExp', toDateIso8601],
      ['doctorPractice.PTR.number', 'doc_PTRNumber', String],
      ['doctorPractice.S2.number', 'doc_S2Number', String],
      ['OSCASeniorCitizenId'],
      ['PWDId'],
    ],
    data,
  );
  
  // Ensure name object exists with at least firstName
  if (!obj.name || !obj.name.firstName) {
    obj.name = obj.name || {};
    obj.name.firstName = obj.name.firstName || 'Anonymous User';
  }
  obj.insurances = data.insuranceCards?.map(ins =>
    fromRawData(
      [
        [
          'organization',
          'insurance',
          (v, obj) => ({
            id: v,
            type: obj.insuranceType,
            subtype: obj.insuranceSubtype,
            name: obj.insuranceName,
          }),
        ],
        ['type', 'insuranceType'],
        ['subtype', 'insuranceSubtype'],
        ['id', 'insurance'],
        ['name', 'insuranceName'],
        ['expiresAt', undefined, toDateIso8601],
        ['validAt', undefined, toDateIso8601],
        ['status'],
        ['number', undefined, String],
      ],
      ins,
    ),
  );
  obj.companies = data.companies?.map(comp =>
    fromRawData(
      [
        [
          'organization',
          'company',
          (v, obj) => ({
            id: v,
            name: obj.name,
          }),
        ],
        ['id', 'company'],
        ['name'],
        ['number', 'companyId', String],
      ],
      comp,
    ),
  );
  return obj;
}

export function toRawPerson(data: any) {
  const obj = fromRawData(
    [
      // dest, src = dest, formatter = v => v
      ['id'],
      ['picURL', 'avatar'],
      ['name.firstName'],
      ['name.lastName'],
      ['name.middleName'],
      ['name.suffix'],
      ['name.academicSuffix'],
      ['name.professionalSuffix'],
      ['sex'],
      ['dateOfBirth', undefined, toDateIso8601],
      ['bloodType'],
      ['maritalStatus'],
      ['OSCASeniorCitizenId'],
      ['PWDId'],
      ['email', 'contact.email'],
      ['mobileNo', 'contact.phone'],
      ['address.street1'],
      ['address.street2'],
      ['address.village'],
      ['address.city'],
      ['address.province'],
      ['address.state'],
      ['address.zipCode', 'address.postalCode'],
      ['address.country'],
      ['emergencyContactName', 'emergencyContact.name'],
      ['emergencyContactRelationship', 'emergencyContact.relationship'],
      ['emergencyContactMobileNo', 'emergencyContact.phone'],
      ['fathersName', 'family.father.name'],
      ['mothersName', 'family.mother.name'],
      ['fathersMobileNo', 'family.father.phone'],
      ['mothersMobileNo', 'family.mother.phone'],
      ['fathersReligion', 'family.father.religion'],
      ['mothersReligion', 'family.mother.religion'],
      ['fathersNationality', 'family.father.nationality'],
      ['mothersNationality', 'family.mother.nationality'],
      ['company', 'work.company'],
      ['companyPosition', 'work.position'],
      ['tags'],
      [
        'companies',
        undefined,
        v =>
          v?.map(comp =>
            fromRawData(
              [
                ['company', 'organization.id'],
                ['name', 'organization.name'],
                ['companyId', 'number'],
              ],
              comp,
            ),
          ),
      ],
      [
        'insuranceCards',
        'insurances',
        v =>
          v?.map(ins =>
            fromRawData(
              [
                ['insurance', 'organization.id'],
                ['insuranceType', 'organization.type'],
                ['insuranceName', 'organization.name'],
                ['status'],
                ['expiresAt', undefined, toDateIso8601],
                ['validAt', undefined, toDateIso8601],
                ['number', undefined, String],
              ],
              ins,
            ),
          ),
      ],
    ],
    data,
  );
  [...(data.membershipsGovernment || []), ...(data.membershipsHmo || [])].forEach(m => {
    obj.insuranceCards ||= [];
    obj.insuranceCards.push(
      fromRawData(
        [
          ['insurance', 'organization.id'],
          ['insuranceType', 'organization.type'],
          ['insuranceName', 'organization.name'],
          ['status'],
          ['expiresAt', undefined, toDateIso8601],
          ['validAt', undefined, toDateIso8601],
          ['number', undefined, String],
        ],
        m,
      ),
    );
  });
  return obj;
}
