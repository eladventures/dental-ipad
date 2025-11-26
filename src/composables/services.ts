import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { toDateIso8601, fromRawData } from '#/composables/utils';
import { fromRawPerson } from '#/composables/person';
import { fromRawProduct } from '#/composables/inventory.products';
import { groupBy } from 'lodash-es';
import { useSdk } from '@lfh/sdk/core';
import { fromRawQueue } from '#/composables/queueing';
import { fromRawFormTemplate } from './forms';

export function fromRawService(data: any) {
  const fromRawInternalCoverage = (cov: any) => {
    const obj: any = {
      id: cov.id,
      contract: { id: cov.contract, name: cov.name },
      type: cov.type,
    };
    if (cov.type === 'override') {
      obj.rateType = 'amount';
      obj.rate = cov.amount;
    } else if (cov.type === 'deduction') {
      obj.rateType = typeof cov.percentage === 'number' ? 'percentage' : 'amount';
      obj.rate = obj.rateType === 'percentage' ? cov.percentage : cov.amount;
    }
    return obj;
  };

  const obj: any = fromRawData(
    [
      ['id'],
      ['createdAt', undefined, toDateIso8601],
      ['createdBy', undefined, fromRawPerson],
      ['type'],
      ['subtype'],
      ['name'],
      ['description'],
      ['ref'],
      ['price.unitPrice', 'price'],
      ['isPublic'],
      ['externalId'],
      ['suggestedDx.code', 'suggestedDiagnosisCode'],
      ['suggestedDx.text', 'suggestedDiagnosisText'],
      ['category'],
      ['normalTime'],
      ['performNTimes'],
      ['specialization.code', 'specialization.id'],
      ['specialization.name', 'specialization.name'],
      ['specialization.description', 'specialization.description'],
      ['tax', 'taxRate.rate'],
      ['taxCode', 'taxRate.code'],
      ['examType', 'formTemplates', v => v?.[0]],
      ['formTemplates'],
      ['consentForms', undefined, v => v?.map(t => fromRawFormTemplate(t))],
      [
        'queueing',
        undefined,
        v =>
          v?.map((queue, ind) => {
            const obj = fromRawData(
              [
                ['type', 'queueTypes', v => v?.[0]],
                ['queue', undefined, v => v && fromRawQueue(v)],
                ['queues', undefined, qv => qv?.map(q => q && fromRawQueue(q)).filter(Boolean)],
              ],
              queue,
            );
            obj.id = `queue-00${ind}`;
            if (obj.type === 'lab' && queue?.meta?.testPackage) {
              const pkg =
                typeof queue.meta.testPackage === 'string'
                  ? { id: queue.meta.testPackage }
                  : queue.meta.testPackage;
              obj.templateLab = {
                id: pkg.id,
                type: pkg.type,
                name: pkg.name,
                tests: queue.meta.testPackage.tests || [],
              };
            }
            if (obj.type === 'imaging' && queue?.meta?.testPackage) {
              const pkg =
                typeof queue.meta.testPackage === 'string'
                  ? { id: queue.meta.testPackage }
                  : queue.meta.testPackage;
              obj.templateImaging = {
                id: pkg.id,
                type: pkg.type,
                name: pkg.name,
                tests: queue.meta.testPackage.tests || [],
              };
            }
            return obj;
          }),
      ],
      [
        'coverages',
        undefined,
        v =>
          v?.map(cov =>
            fromRawData(
              [
                ['id'],
                ['contract'],
                ['insured'],
                ['insurer'],
                ['insurerType'],
                ['insurerSubtype'],
                ['paymentMethod'],
                ['type'],
                ['name'],
                ['amount'],
                ['percentage'],
                ['ref'],
                ['refType'],
              ],
              cov,
            ),
          ),
      ],
      [
        'items',
        undefined,
        v => v?.map(item => fromRawData([['product', 'sku', fromRawProduct], ['quantity']], item)),
      ],
      [
        'commissions',
        undefined,
        v => {
          const commissionsByProvider = groupBy(v || [], v => v.provider?.id);
          return Object.entries(commissionsByProvider).map(([providerId, commissions]) => {
            const provider = fromRawPerson(commissions[0].provider);
            const privateCommission = commissions.find(c => c.type === 'private');
            const governmentCommission = commissions.find(
              c => c.type === 'insured' && c.subtype === 'government',
            );
            const hmoCommission = commissions.find(
              c => c.type === 'insured' && c.subtype === 'hmo',
            );
            const companyCommission = commissions.find(c => c.type === 'company');
            if (!privateCommission && !governmentCommission && !hmoCommission && !companyCommission)
              return;
            const obj = { member: provider };
            if (privateCommission) {
              obj.privateRateType =
                typeof privateCommission.percentage === 'number' ? 'percentage' : 'amount';
              obj.privateRate =
                obj.privateRateType === 'percentage'
                  ? privateCommission.percentage
                  : privateCommission.amount;
            }
            if (governmentCommission) {
              obj.governmentRateType =
                typeof governmentCommission.percentage === 'number' ? 'percentage' : 'amount';
              obj.governmentRate =
                obj.governmentRateType === 'percentage'
                  ? governmentCommission.percentage
                  : governmentCommission.amount;
            }
            if (hmoCommission) {
              obj.hmoRateType =
                typeof hmoCommission.percentage === 'number' ? 'percentage' : 'amount';
              obj.hmoRate =
                obj.hmoRateType === 'percentage' ? hmoCommission.percentage : hmoCommission.amount;
            }
            if (companyCommission) {
              obj.companyRateType =
                typeof companyCommission.percentage === 'number' ? 'percentage' : 'amount';
              obj.companyRate =
                obj.companyRateType === 'percentage'
                  ? companyCommission.percentage
                  : companyCommission.amount;
            }
            return obj;
          });
        },
      ],
      [
        'coveragesGovernment',
        'coverages',
        v =>
          v
            ?.filter(i => i.insurerType === 'insurance' && i.insurerSubtype === 'government')
            .map(fromRawInternalCoverage),
      ],
      [
        'coveragesHmo',
        'coverages',
        v =>
          v
            ?.filter(i => i.insurerType === 'insurance' && i.insurerSubtype === 'hmo')
            .map(fromRawInternalCoverage),
      ],
      [
        'coveragesCompany',
        'coverages',
        v => v?.filter(i => i.insurerType === 'corporate-partner').map(fromRawInternalCoverage),
      ],
    ],
    data,
  );
  if (obj.type === 'diagnostic') obj.type = [obj.type, obj.subtype].join('/');
  return obj;
}

export function toRawService(data: any, item?: any) {
  if (!data) return data;
  const isValidCommissionRate = val => typeof val === 'number' && val >= 0;
  const toValidCommissionRate = (rate, type) => {
    type ||= 'percentage';
    if (type === 'percentage') return { percentage: rate };
    return { amount: rate };
  };
  const toRawInternalCoverage = (cov: any) => {
    const obj: any = {
      id: cov.id,
      contract: cov.contract?.id,
      name: cov.contract?.name,
      type: cov.type,
    };
    if (cov.type === 'override') {
      obj.amount = cov.rate;
    } else if (cov.type === 'deduction') {
      const rateType = cov.rateType || 'percentage';
      obj.percentage = rateType === 'percentage' ? cov.rate : undefined;
      obj.amount = rateType === 'amount' ? cov.rate : undefined;
    }
    return obj;
  };
  const obj: any = fromRawData(
    [
      ['type'],
      ['subtype'],
      ['name'],
      ['description'],
      [
        'price',
        undefined,
        (val, obj) => (typeof obj?.price === 'number' ? obj.price : obj.price?.unitPrice),
      ],
      ['facility'],
      ['externalId'],
      ['isPublic'],
      ['suggestedDiagnosisCode', 'suggestedDx.code'],
      ['suggestedDiagnosisText', 'suggestedDx.text'],
      ['category'],
      ['normalTime'],
      ['performNTimes'],
      ['specialization.code', 'specialization.id'],
      ['specialization.name', 'specialization.name'],
      ['specialization.description', 'specialization.description'],
      ['tax', 'taxRate.rate'],
      ['taxCode', 'taxRate.code'],
      ['consentForms', undefined, v => v?.map(t => t.id)],
      [
        'items',
        undefined,
        v => v?.map(item => fromRawData([['sku', 'product.id'], ['quantity']], item)),
      ],
      [
        'commissions',
        undefined,
        v =>
          v?.flatMap(commission =>
            [
              isValidCommissionRate(commission.privateRate) && {
                provider: commission.member?.id,
                providerType: 'doctor',
                type: 'private',
                ...toValidCommissionRate(commission.privateRate, commission.privateRateType),
              },
              isValidCommissionRate(commission.governmentRate) && {
                provider: commission.member?.id,
                providerType: 'doctor',
                type: 'insured',
                subtype: 'government',
                ...toValidCommissionRate(commission.governmentRate, commission.governmentRateType),
              },
              isValidCommissionRate(commission.hmoRate) && {
                provider: commission.member?.id,
                providerType: 'doctor',
                type: 'insured',
                subtype: 'hmo',
                ...toValidCommissionRate(commission.hmoRate, commission.hmoRateType),
              },
              isValidCommissionRate(commission.companyRate) && {
                provider: commission.member?.id,
                providerType: 'doctor',
                type: 'company',
                ...toValidCommissionRate(commission.companyRate, commission.companyRateType),
              },
            ].filter(Boolean),
          ),
      ],
      [
        'queueing',
        undefined,
        v =>
          v?.map(queue => {
            const obj = fromRawData(
              [
                ['queueTypes', 'type', v => [v].filter(Boolean)],
                ['queue', 'queue.id'],
                ['queues', undefined, v => v?.map(q => q?.id).filter(Boolean)],
              ],
              queue,
            );
            if (queue.type === 'lab' && queue.templateLab) {
              obj.meta ||= {};
              obj.meta.testPackage = queue.templateLab.id;
            }
            if (queue.type === 'imaging' && queue.templateImaging) {
              obj.meta ||= {};
              obj.meta.testPackage = queue.templateImaging.id;
            }
            return obj;
          }),
      ], // TODO: more complex mapping needed
    ],
    data,
  );
  const [type, subtype] = data.type.split('/');
  obj.type = type;
  obj.subtype ||= subtype;
  if ((item?.type === 'pe' || obj.type === 'pe') && data.examType) obj.tags = [data.examType];
  if (data.formTemplate?.id) obj.formTemplates = [data.formTemplate.id];
  if (data.coveragesGovernment || data.coveragesHmo || data.coveragesCompany) {
    obj.coverages = [
      ...(data.coveragesGovernment?.map(toRawInternalCoverage) || []),
      ...(data.coveragesHmo?.map(toRawInternalCoverage) || []),
      ...(data.coveragesCompany?.map(toRawInternalCoverage) || []),
    ].map(r => ({ ...r, refType: 'services', ref: item?.id }));
  }
  return obj;
}

export function useServices(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      invalidateRootService: true,
      select: v => v,
      parseCreate: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => {
    const service = selectFn(fromRawService(data))
    return service;
  };
  const activeOrganization = useActiveOrganization();
  opts.searchMapper = (search, query) => ({
    ...query,
    name: {
      $regex: `^${search}`,
      $options: 'i',
    },
  });
  opts.parseCreate = (data: any) => {
    data = toRawService(parseCreateFn(data));
    data.facility = data.facility || activeOrganization.value?.id;
    return data;
  };
  const sdk = useSdk();
  opts.parseUpdate = (data, item) => {
    data = toRawService(parseUpdateFn(data, item), item);
    delete data.facility;
    delete data.type;
    delete data.subtype;
    return data;
  };
  opts.handleUpdate = async (item, data) => {
    const existingCoveragesMap = new Map(item.coverages?.map(c => [c.id, c]) || []);
    const newCoveragesMap = new Map(data.coverages?.map(c => [c.id, c]) || []);

    const coveragesToCreate =
      data.coverages?.filter(cov => !existingCoveragesMap.has(cov.id)) || [];
    const coveragesToDelete = item.coverages?.filter(cov => !newCoveragesMap.has(cov.id)) || [];
    console.log('handleUpdate', {
      item,
      data,
      coveragesToCreate,
      coveragesToDelete,
    });
    if (coveragesToCreate.length) {
      await sdk.create('insurance-coverages', coveragesToCreate);
    }
    if (coveragesToDelete.length) {
      const res = await Promise.allSettled(
        coveragesToDelete.map(cov => sdk.delete('insurance-coverages', cov.id)),
      );
      const errors = res.filter(r => r.status === 'rejected').map(r => r.reason);
      if (errors.length) throw errors[0];
    }

    delete data.coverages;
    return sdk.patch('services', item.id, data);
  };
  const internalFilter = computed(() => {
    const f: any = {
      facility: activeOrganization.value?.id,
      ...get(filter),
      $expand: [
        ...(get(filter)?.$expand?.split(',') || []),
        opts?.includeCoverages && 'coverages',
        'items',
        'commissions.provider',
        'queueing.queue',
        'queueing.queues',
        'queueing.meta.testPackage',
        'queueing.meta.testPackage.tests',
        'formTemplates',
        'consentForms',
      ]
        .filter(Boolean)
        .join(','),
    };
    return f;
  });
  return useServiceItems('services', internalFilter, opts?.search, opts?.pagination, opts);
}
