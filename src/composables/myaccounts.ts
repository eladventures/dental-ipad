import { computed } from 'vue';
import { toDate, toDateTimestamp, toInt } from './utils';
import { useServiceItem } from './query';
import { useCurrentUser } from '@lfh/sdk/auth';
import { pickBy } from 'lodash-es';

export const RECORD_GROUPS_ARRANGEMENT_MAPPING: Record<
  string,
  Array<[string, string] | [string]>
> = {
  'classic/encounter': [
    ['vitals', 'vitals_rec'],
    ['chief-complaint', 'chief-complaint'],
    ['medical-history', 'past_med_hx'],
    ['family-history', 'family_hx'],
    ['allergy', 'allergy'],
    ['birth-history', 'birth_hx'],
    ['social-history', 'social_hx'],
    ['gynecological-history', 'gynecological_hx'],
    ['hospitalization-history', 'hospitalization_hx'],
    ['vaccination', 'vaccination'],
    ['menstrual-history', 'menstrual_hx'],
    ['obstetric-history', 'obstetrics_hx'],
    ['surgical-history', 'surgical_hx'],
    ['dental-history', 'dental_hx'],
    ['hpi', 'hpi'],
    ['ros', 'ros_rec'],
    ['ent-note', 'ent_rec'],
    ['ob-note', 'obgyne_rec'],
    ['physical-exam', 'pe_rec'],
    ['assessment/impression', 'impression_rec'],
    ['assessment/diagnosis', 'diagnosis_rec'],
  ],
  'classic/plan': [
    ['care-plan', 'careplan_rec'],
    ['medication-order', 'prescription_rec'],
    ['lab-test-order', 'lab-test-order'],
    ['discharge-note', 'disposition_rec'],
    ['imaging-test-order', 'imaging-test-order'],
    ['medical-procedure', 'procedure_rec'],
    ['medical-procedure-order', 'procedure_rec_order'],
    ['nutritional-assessment', 'nutritional_assessment_rec'],
    ['nutritional-plan', 'nutritional_plan_rec'],
    ['dental-note/baseline', 'dental_note_baseline'],
    ['dental-note/order', 'dental_note_order'],
    ['dental-note/result', 'dental_note_result'],
  ],
  'classic/attachment': [
    ['attachment', 'attachment_rec'],
    ['health-history', 'medicalform_rec'],
    ['med-certificate', 'medicalform_rec'],
    ['fit-certificate', 'medicalform_rec'],
    ['waiver', 'medicalform_rec'],
    ['claims', 'medicalform_rec'],
    ['general', 'medicalform_rec'],
  ],
  'soap/so': [
    ['vitals'],
    ['chief-complaint'],
    ['medical-history'],
    ['family-history'],
    ['allergy'],
    ['birth-history'],
    ['social-history'],
    ['gynecological-history'],
    ['hospitalization-history'],
    ['vaccination'],
    ['menstrual-history'],
    ['obstetric-history'],
    ['surgical-history'],
    ['dental-history'],
    ['hpi'],
  ],
  'soap/a': [
    ['ros'],
    ['ent-note'],
    ['physical-exam'],
    ['assessment/impression'],
    ['assessment/diagnosis'],
  ],
  'soap/p': [
    ['care-plan'],
    ['medication-order'],
    ['lab-test-order'],
    ['discharge-note'],
    ['imaging-test-order'],
    ['medical-procedure'],
    ['medical-procedure-order'],
    ['nutritional-assessment'],
    ['nutritional-plan'],
    ['dental-note/baseline'],
    ['dental-note/order'],
    ['dental-note/result'],
  ],
};

export function useMyAccounts(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data =>
    selectFn({
      id: data?.id,
      avatar: data?.picURL,
      name: {
        firstName: data?.name?.firstName,
        middleName: data?.name?.middleName,
        lastName: data?.name?.lastName,
        suffix: data?.name?.suffix,
        academicSuffix: data?.name?.academicSuffix,
        professionalSuffix: data?.name?.professionalSuffix,
      },
      sex: data?.sex,
      dateOfBirth: toDate(data?.dateOfBirth),
      email: data?.email,
      phone: data?.mobileNo,
      address: {
        street1: data?.address?.street1,
        street2: data?.address?.street2,
        village: data?.address?.village,
        city: data?.address?.city,
        province: data?.address?.province,
        state: data?.address?.state,
        postalCode: data?.address?.zipCode,
        country: data?.address?.country,
      },
      // doctor practice details
      doctorPractice: {
        since: toDate(data?.doc_practicingSince),
        signature: data?.doc_eSignatureURL,
        professions: data?.doc_professions || [],
        specialties: data?.doc_specialties || [],
        PRCLicense: {
          number: String(data?.doc_PRCLicenseNo || ''),
          validUntil: toDate(data?.doc_PRCLicenseExp),
        },
        PTR: {
          number: String(data?.doc_PTRNumber || ''),
        },
        S2: {
          number: String(data?.doc_S2Number || ''),
        },
      },
    });
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    const payload = {
      picURL: data?.avatar,
      name: pickBy({
        firstName: data?.name?.firstName,
        middleName: data?.name?.middleName,
        lastName: data?.name?.lastName,
        suffix: data?.name?.suffix,
        academicSuffix: data?.name?.academicSuffix,
        professionalSuffix: data?.name?.professionalSuffix,
      }),
      sex: data?.sex,
      dateOfBirth: toDateTimestamp(data?.dateOfBirth) || undefined,
      email: data?.email,
      mobileNo: data?.phone,
      address: pickBy({
        street1: data?.address?.street1,
        street2: data?.address?.street2,
        village: data?.address?.village,
        city: data?.address?.city,
        province: data?.address?.province,
        state: data?.address?.state,
        zipCode: data?.address?.postalCode,
        country: data?.address?.country,
      }),
      doc_practicingSince: toDateTimestamp(data?.doctorPractice?.since) || undefined,
      doc_eSignatureURL: data?.doctorPractice?.signature,
      doc_PRCLicenseNo: toInt(data?.doctorPractice?.PRCLicense?.number) || undefined,
      doc_PRCLicenseExp: toDateTimestamp(data?.doctorPractice?.PRCLicense?.validUntil) || undefined,
      doc_PTRNumber: data?.doctorPractice?.PTR?.number,
      doc_S2Number: data?.doctorPractice?.S2?.number,
      doc_professions: data?.doctorPractice?.professions,
      doc_specialties: data?.doctorPractice?.specialties,
    };
    if (!Object.keys(payload.name).length) delete payload.name;
    if (!Object.keys(payload.address).length) delete payload.address;
    return payload;
  };

  const currentUser = useCurrentUser();
  const currentUserId = computed(() => currentUser.value?.uid);
  return useServiceItem('personal-details', currentUserId, opts);
}

export function useMyAccountConfig(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parse: v => v,
    },
    opts,
  );
  const { select: selectFn, parse: parseFn } = opts;
  opts.select = data => {
    const obj: any = {
      id: data?.id,
      prescription: {
        layout: data?.emr?.prescriptionLayout,
      },
    };
    obj.recordGroupsArrangement = {} as Record<string, string[]>;
    // classic
    for (const [groupId, mapping] of Object.entries(RECORD_GROUPS_ARRANGEMENT_MAPPING)) {
      obj.recordGroupsArrangement[groupId] = mapping
        .map(([recType]) => {
          const arrKey = [groupId, recType].join('/');
          // get config
          const conf: any = JSON.parse(JSON.stringify(data?.emr?.[arrKey] || { visible: true }));
          // handle visibility
          return { key: recType, fullkey: arrKey, order: conf.order, visible: conf.visible };
        })
        .sort((a, b) => a!.order - b!.order);
    }
    // modern
    return selectFn(obj);
  };
  opts.parse = data => {
    data = parseFn(data);
    const obj: any = {};
    if (data?.prescription?.layout) {
      obj.emr ||= {};
      obj.emr.prescriptionLayout = data?.prescription?.layout;
    }
    if (data?.recordGroupsArrangement) {
      obj.emr ||= {};
      Object.assign(obj.emr, data?.recordGroupsArrangement);
    }
    return obj;
  };

  const currentUser = useCurrentUser();
  const currentUserId = computed(() => currentUser.value?.uid);
  return useServiceItem('account-configurations', currentUserId, opts);
}
