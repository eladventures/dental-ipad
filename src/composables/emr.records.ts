import type { MaybeRef } from 'vue';
import { useServiceItems, useServiceItem } from './query';
import { useSdk } from '@lfh/sdk/core';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useCurrentUser } from '@lfh/sdk/auth';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { toDateIso8601, fromRawData, toInt } from './utils';
import { fromRawPerson } from './person';
import { fromRawFormTemplate } from './forms';
import { fromRawService } from './services';
import { omit, omitBy, pick } from 'lodash-es';
import { fromRawOrganization } from './organizations';
import { fromRawPatient } from './emr.patients';
import { fromRawEncounter } from './emr.encounters';

function omitNullishAndEmpty(data: any) {
  return omitBy(data, v => v == null || v === '');
}

export function fromRawRecord(data: any) {
  if (!data) return data;
  const obj = {
    ...omit(data, '$populated', 'creatorRoles', 'createdByDetails'),
    type: [data.type, data.subtype].filter(Boolean).join('/') || undefined,
    ...fromRawData(
      [
        ['id'],
        ['status'],
        ['createdAt', undefined, toDateIso8601],
        ['createdBy', undefined, fromRawPerson],
        ['facility', '$populated.facility', fromRawOrganization],
        ['patient', undefined, fromRawPatient],
        ['encounter', undefined, fromRawEncounter],
        ['provider', undefined, fromRawPerson],
        ['examinedBy', undefined, fromRawPerson],
        ['finalizedBy', undefined, fromRawPerson],
        ['reviewedBy', undefined, fromRawPerson],
        ['classifiedBy', undefined, fromRawPerson],
        ['doneBy', undefined, fromRawPerson],
        ['processedBy', undefined, fromRawPerson],
        [
          'consents',
          undefined,
          v =>
            v?.map(c => fromRawData([['template', undefined, fromRawFormTemplate], ['data']], c)),
        ],
      ],
      data,
    ),
  };
  obj.privacyStatus = data?.permissions?.length ? 'private' : 'public';
  switch (obj.type) {
    case 'ape-report': {
      obj.template = fromRawFormTemplate(data.template);
      const rawOrders = data.orders || data?.$populated?.orders || [];
      obj.orders = rawOrders; // Diagnostic functionality removed
      break;
    }
    case 'claims':
    case 'fit-certificate':
    case 'med-certificate':
    case 'general':
    case 'waiver': {
      obj.template = fromRawFormTemplate(data.template);
      break;
    }
    case 'health-history': {
      obj.questionnaire = fromRawFormTemplate(data.template);
      obj.data = Object.fromEntries(data.values?.map(v => [v.id, v.answer ?? v.answers]) || []);
      break;
    }
    case 'allergy': {
      obj.startedAt = toDateIso8601(data.startedAt);
      obj.allergen = {
        name: data.name,
        description: data.description,
      };
      delete obj.name;
      delete obj.description;
      break;
    }
    case 'birth-history': {
      obj.deliveredAt = toDateIso8601(data.deliveredAt);
      break;
    }
    case 'diary-entry': {
      obj.date = toDateIso8601(data.date);
      break;
    }
    case 'gynecological-history': {
      obj.prevCervicSmearsDate = toDateIso8601(data.prevCervicSmearsDate);
      break;
    }
    case 'hospitalization-history': {
      obj.hospitalizedAt = toDateIso8601(data.hospitalizedAt);
      break;
    }
    case 'medical-note': {
      obj.startAt = toDateIso8601(data.startAt);
      obj.endAt = toDateIso8601(data.endAt);
      break;
    }
    case 'menstrual-history': {
      obj.LMP = toDateIso8601(data.LMP);
      obj.interval = toInt(data.interval);
      obj.menarche = toInt(data.menarche);
      break;
    }
    case 'obstetric-history': {
      obj.LMPDate = toDateIso8601(data.LMPDate);
      obj.PMPDate = toDateIso8601(data.PMPDate);
      break;
    }
    case 'pregnancy': {
      obj.expectedDueAt = toDateIso8601(data.expectedDueAt);
      obj.actualDueAt = toDateIso8601(data.actualDueAt);
      break;
    }
    case 'social-history': {
      obj.drugLastUsedAt = toDateIso8601(data.drugLastUsedAt);
      break;
    }
    case 'surgical-history': {
      obj.performedAt = toDateIso8601(data.performedAt);
      break;
    }
    case 'travel-history': {
      obj.startOfVisit = toDateIso8601(data.startOfVisit);
      obj.endOfVisit = toDateIso8601(data.endOfVisit);
      break;
    }
    case 'vaccination': {
      obj.administeredAt = toDateIso8601(data.administeredAt);
      obj.expiresAt = toDateIso8601(data.expiresAt);
      break;
    }
    case 'assessment/diagnosis': {
      obj.icd = {
        code: data.diagnosisCode || data.icd10,
        text: data.diagnosisText || data.diagnosis,
      };
      break;
    }
    case 'lab-test-order':
    case 'imaging-test-order': {
      if (data.diagnosisCode || data.diagnosisText) {
        obj.icd = {
          code: data.diagnosisCode,
          text: data.diagnosisText,
        };
      }
      obj.tests = obj.tests || []; // Diagnostic functionality removed
      break;
    }
    case 'lab-test-result':
    case 'imaging-test-result': {
      // get the order.tests from the results
      obj.results ||= [];
      obj.order = fromRawRecord(data.order);
      break;
    }
    case 'attachment': {
      obj.files =
        data.attachments
          ?.filter(f => f.type !== 'link')
          ?.map(f => ({
            base64: f.url,
            type: f.type,
            filename: f.filename,
          })) || [];
      obj.links =
        data.attachments
          ?.filter(f => f.type === 'link')
          ?.map(f => ({
            label: f.filename,
            url: f.url,
          })) || [];
      delete obj.attachments;
      delete obj.attachmentUrls;
      break;
    }
    case 'medical-procedure-order': {
      obj.doneAt = toDateIso8601(data.doneAt);
      obj.status = obj.doneAt ? 'done' : 'pending';
      obj.subtype = obj.serviceSubtype;
      if (data.diagnosisCode || data.diagnosisText) {
        obj.icd = {
          code: data.diagnosisCode,
          text: data.diagnosisText,
        };
      }
      obj.procedure = fromRawService({
        ...data.service,
        id: data.service?.id,
        name: data.serviceName || data.name,
        type: data.serviceType,
        subtype: data.serviceSubtype,
      });
      // report
      obj.report = fromRawRecord(data.report);
      if (obj.subtype === 'treadmill') {
        obj.profile = fromRawRecord(data.profile);
        obj.waiver = fromRawRecord(data.waiver);
      }
      obj.tests = [obj.procedure].map(ref => ({ ...ref, ref }));
      break;
    }
    case 'treadmill-stress-test-report': {
      obj.type = 'treadmill-report';
      break;
    }
    case 'treadmill-stress-test-patient-profile': {
      obj.type = 'treadmill-profile';
      break;
    }
    case 'medical-procedure': {
      if (data.diagnosisCode || data.diagnosisText) {
        obj.icd = {
          code: data.diagnosisCode,
          text: data.diagnosisText,
        };
      }
      obj.procedure = {
        id: data.ref,
        name: data.name,
      };
      if (data?.providers?.[0]?.id) {
        obj.provider = fromRawPerson(data?.providers?.[0]);
      }
      break;
    }
    case 'audiometry-report': {
      obj.type = 'audiometry';
      obj.ent = fromRawPerson(data.ent);
      if (data.audiogramKeyAirLeftEar) {
        obj.leftEar ||= {};
        obj.leftEar.type = data?.audiogramKeyAirLeftEar;
      }
      if (data.airLeftEar?.length) {
        obj.leftEar ||= {};
        obj.leftEar.values = Object.fromEntries(
          data.airLeftEar.map((v: any) => [v.frequency, v.hearingLevel]),
        );
      }
      if (data.audiogramKeyAirRightEar) {
        obj.rightEar ||= {};
        obj.rightEar.type = data.audiogramKeyAirRightEar;
      }
      if (data.airRightEar?.length) {
        obj.rightEar ||= {};
        obj.rightEar.values = Object.fromEntries(
          data.airRightEar.map((v: any) => [v.frequency, v.hearingLevel]),
        );
      }
      break;
    }
    case 'medical-note/spirometry': {
      obj.type = 'spirometry';
      obj.attachments =
        data.attachments?.map((f: any) => ({
          type: f.type,
          url: f.base64,
          filename: f.filename,
          base64: f.url,
        })) || [];
      break;
    }
  }
  return obj;
}

function parseData(data: any, item?: any) {
  if (!data) return data;
  data = { ...data };
  data.consent = data.consent?.map((c: any) => ({
    template: c.template?.id,
    data: c.data,
  }));
  switch (data.type || item?.type) {
    case 'ape-report': {
      data.template = data.template?.id;
      data.report = data.template?.template;
      // Handle signatories - support both ID strings and objects (following web/cms pattern)
      data.examinedBy = data.examinedBy?.id || data.examinedBy;
      data.processedBy = data.processedBy?.id || data.processedBy;
      data.reviewedBy = data.reviewedBy?.id || data.reviewedBy;
      data.values = Object.entries(data.data || {}).map(([id, answer]) => ({ id, answer }));
      delete data.data;
      break;
    }
    case 'claims':
    case 'fit-certificate':
    case 'med-certificate':
    case 'general':
    case 'waiver': {
      data.template = data.template?.id;
      break;
    }
    case 'health-history': {
      data.template = data.questionnaire?.id;
      delete data.questionnaire;
      data.values = Object.entries(data.data).map(([id, answer]) => ({
        id,
        ...(Array.isArray(answer) ? { answers: answer } : { answer }),
      }));
      delete data.data;
      break;
    }
    case 'allergy': {
      data.name = data.allergen?.name;
      data.description = data.allergen?.description;
      delete data.allergen;
      break;
    }
    case 'menstrual-history': {
      data.interval = String(data.interval ?? '') || undefined;
      data.menarche = String(data.menarche ?? '') || undefined;
      break;
    }
    case 'assessment/diagnosis': {
      data.diagnosisCode = data.icd?.code || undefined;
      data.diagnosisText = data.icd?.text || undefined;
      // NOTE: backwards compat
      data.icd10 = data.icd?.code || undefined;
      data.diagnosis = data.icd?.text || undefined;
      delete data.icd;
      break;
    }
    case 'lab-test-order':
    case 'imaging-test-order': {
      data.tests = data.tests?.map((test: any) => ({
        id: test?.id,
        name: test?.name,
        specimenType: test?.specimenType,
        urgency: test?.urgency,
      }));
      data.diagnosisCode = data.icd?.code || undefined;
      data.diagnosisText = data.icd?.text || undefined;
      delete data.icd;
      break;
    }
    case 'attachment': {
      data.attachments = [
        ...(data.files?.map((f: any) => ({
          type: f.type,
          url: f.base64,
          filename: f.filename,
        })) || []),
        ...(data.links?.map((f: any) => ({
          type: 'link',
          url: f.url,
          filename: f.label,
        })) || []),
      ];
      delete data.files;
      delete data.links;
      break;
    }
    case 'medical-procedure-order': {
      data.service = data.procedure?.id || undefined;
      data.serviceName = data.procedure?.name || undefined;
      data.serviceType = data.procedure?.type || undefined;
      data.serviceSubtype = data.procedure?.subtype || undefined;
      delete data.procedure;
      data.diagnosisCode = data.icd?.code || undefined;
      data.diagnosisText = data.icd?.text || undefined;
      delete data.icd;
      break;
    }
    case 'medical-procedure': {
      data.ref = data.procedure?.id || undefined;
      data.name = data.procedure?.name || undefined;
      delete data.procedure;
      data.diagnosisCode = data.icd?.code || undefined;
      data.diagnosisText = data.icd?.text || undefined;
      delete data.icd;
      data.providers = [data.provider?.id].filter(Boolean);
      delete data.provider;
      break;
    }
    case 'dental-note/result':
    case 'dental-note/order':
    case 'dental-note/baseline': {
      data.service = data.service?.id;
      if (data.surfaces?.length) {
        data.surfaces = data.surfaces.map(omitNullishAndEmpty);
      }
      break;
    }
    case 'medication-order': {
      data.note = data.note || undefined;
      data.items =
        data.items
          ?.map(item => {
            item.formulationClassification = item.formulation?.classification || undefined;
            item.formulation = item.formulation?.formulation || undefined;
            if (item.dispense != null) item.dispense = String(item.dispense) || undefined;
            return pick(item, [
              'id',
              'genericName',
              'brandName',
              'strength',
              'strengthUnit',
              'dosage',
              'dosageSig',
              'dosageAmount',
              'dosageUnit',
              'dosageForm',
              'dosageString',
              'amount',
              'route',
              'formulation',
              'formulationClassification',
              'formulationForm',
              'frequency',
              'frequencyReminderInterval',
              'sig',
              'dispense',
              'dispenseUnit',
              'refills',
              'isDangerous',
              'drugGrouping',
              'drugType',
              'duration',
              'durationUnit',
              'note',
              'startedAt',
              'endedAt',
              'reasonForPrescription',
              'discontinuedAt',
              'discontinueReason',
              'beforeFood',
              'afterFood',
              'morning',
              'afternoon',
              'night',
            ]);
          })
          .map(omitNullishAndEmpty) || undefined;
      if (data.diagnosis?.code) {
        data.diagnosis = { code: data.diagnosis?.code, text: data.diagnosis?.text };
      }

      // for copy-to-encounter
      delete data.id;
      delete data.facility;
      if (data.encounter) delete data.patient;
      delete data.createdAt;
      delete data.createdBy;
      break;
    }
    case 'nutritional-plan': {
      const fields = ['breakfast', 'snackAM', 'lunch', 'snackPM', 'dinner', 'snackBeforeBed'];
      for (const field of fields) {
        if (!data[field]) {
          data[field] = {};
        }
        // Only attempt to convert valid time values
        if (data[field].time) {
          try {
            // First check if it's already an ISO string or valid date object
            const dateObj = new Date(data[field].time);
            if (!isNaN(dateObj.getTime())) {
              data[field].time = dateObj.toISOString();
            }
          } catch (error) {
            console.warn(`Failed to convert time for ${field}:`, error);
            // Keep the original value if conversion fails
          }
        }
      }
      break;
    }
    case 'physical-therapy':
    case 'ambulatory-bp-monitoring': {
      data.type = 'general';
      data.template = data.template?.id;
      break;
    }
    case 'spirometry': {
      data.type = 'medical-note/spirometry';
      data.attachments = data.attachments?.map(f =>
        omitNullishAndEmpty({
          filename: f.filename || undefined,
          url: f.url || f.base64 || undefined,
          type: f.type || undefined,
        }),
      );
      break;
    }
    case 'audiometry': {
      data.type = 'audiometry-report';
      data.ent = data.ent?.id || undefined;
      data.audiogramKeyAirLeftEar = data.leftEar?.type || undefined;
      for (const [frequency, value] of Object.entries(data.leftEar?.values || {})) {
        if (value == null) continue;
        data.airLeftEar ||= [];
        data.airLeftEar.push({
          frequency: parseFloat(frequency),
          hearingLevel: value,
        });
      }
      delete data.leftEar;
      data.audiogramKeyAirRightEar = data.rightEar?.type || undefined;
      for (const [frequency, value] of Object.entries(data.rightEar?.values || {})) {
        if (value == null) continue;
        data.airRightEar ||= [];
        data.airRightEar.push({
          frequency: parseFloat(frequency),
          hearingLevel: value,
        });
      }
      delete data.rightEar;
      break;
    }
    case 'treadmill': {
      if (data.report && Object.keys(data.report).length) {
        data.report = parseData({
          ...data.report,
          facility: data.facility,
          order: data.order,
          encounter: data.encounter,
          patient: data.patient,
          type: 'treadmill-report',
        });
      }
      if (data.profile && Object.keys(data.profile).length) {
        data.profile = parseData({
          ...data.profile,
          facility: data.facility,
          order: data.order,
          encounter: data.encounter,
          patient: data.patient,
          type: 'treadmill-profile',
        });
      }
      if (data.waiver && Object.keys(data.waiver).length) {
        data.waiver = parseData({
          ...data.waiver,
          facility: data.facility,
          order: data.order,
          encounter: data.encounter,
          patient: data.patient,
          type: 'waiver',
        });
      }
      break;
    }
    case 'treadmill-report': {
      data.type = 'treadmill-stress-test-report';
      break;
    }
    case 'treadmill-profile': {
      data.type = 'treadmill-stress-test-patient-profile';
      break;
    }
  }
  data = omit(data, 'id', 'creatorRoles', 'createdByDetails');
  return omitNullishAndEmpty(data);
}

function parseCreate(data: any) {
  if (!data) return data;
  data = parseData(data);
  // breakdown type/subtype
  const [type, subtype] = data.type?.split('/') || [];
  data.type = type;
  data.subtype = subtype || undefined;
  return data;
}

export const toRawRecord = parseCreate;

function parseUpdate(data: any, item?: any) {
  if (!data) return data;
  data = parseData(data, item);
  switch (data.type || item?.type) {
    case 'ape-report': {
      break;
    }
    case 'physical-therapy':
    case 'ambulatory-bp-monitoring':
    case 'claims':
    case 'fit-certificate':
    case 'med-certificate':
    case 'general':
    case 'waiver': {
      delete data.template;
      break;
    }
    case 'health-history': {
      delete data.questionnaire;
      break;
    }
  }
  delete data.id;
  delete data.facility;
  delete data.patient;
  delete data.createdAt;
  delete data.createdBy;
  delete data.type;
  delete data.subtype;
  return data;
}

export function useRecord(filter?: MaybeRef<string>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawRecord(data));
  return useServiceItem('medical-records', filter, opts);
}

export function useRecords(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const sdk = useSdk();
  const activeOrganization = useActiveOrganization();
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;

  opts.select = data => selectFn(fromRawRecord(data));

  const currentUser = useCurrentUser();
  opts.parseCreate = data => {
    data = parseCreateFn(data);
    data = parseCreate({
      permissions: data.privacyStatus === 'private' ? [{ uid: currentUser.value?.uid }] : [],
      ...omit(data, 'privacyStatus'),
    });
    data.facility ||= activeOrganization.value?.id;
    return data;
  };
  opts.handleCreate = async data => {
    switch (data.type) {
      case 'treadmill': {
        // handle treadmill by splitting the data into multiple records
        const dataarr = [];
        if (data.report && Object.keys(data.report).length) dataarr.push(data.report);
        if (data.profile && Object.keys(data.profile).length) dataarr.push(data.profile);
        if (data.waiver && Object.keys(data.waiver).length) dataarr.push(data.waiver);
        return sdk.create('medical-records', dataarr);
      }
    }
    const created = await sdk.create('medical-records', data);
    switch (data.type) {
      case 'dental-note': {
        // handle next stages
        if (data.status?.suggestedForNextStage?.length) {
          await Promise.allSettled(
            data.status.suggestedForNextStage.map(async nextStage => {
              const nextData = {
                ...data,
                subtype: nextStage.stages?.[0] || data.subtype,
                status: nextStage,
              };
              await sdk.create('medical-records', nextData);
            }),
          );
        }
        // create billing item
        if (data.metadata?.createBillingItem) {
          const encounter = await sdk.get('medical-encounters', created.encounter);
          const invoice = encounter.invoice;
          await sdk.create('billing-items', {
            type: 'service',
            ref: created.service,
            invoice,
          });
        }
        break;
      }
    }
    return created;
  };

  opts.parseUpdate = (data, item) => {
    data = parseUpdateFn(data, item);
    data.permissions = data.privacyStatus === 'private' ? [{ uid: currentUser.value?.uid }] : [];
    delete data.privacyStatus;
    return parseUpdate(data, item);
  };

  const internalFilter = computed(() => {
    const f: any = {
      ...get(filter),
      $sort: { createdAt: -1 },
      $populate: {
        facility: {
          service: 'organizations',
          method: 'findOne',
          localKey: 'facility',
          foreignKey: 'id',
        },
      },
      $expand: [
        // base
        'patient',
        'encounter',
        'consents',
        // for form-template answers
        'template',
        // for lab/imaging test results
        'order',
        // for lab/imaging test orders
        'tests.measures',
        'tests.ref.coverages',
        // for dental
        'service.coverages',
        // for procedures
        'reports',
        // misc
        'actors', // all actors inc: ent, createdBy, etc
        'providers',
      ]
        .filter(Boolean)
        .join(','),
    };
    return f;
  });
  return useServiceItems('medical-records', internalFilter, opts?.search, opts?.pagination, opts);
}
