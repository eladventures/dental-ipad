/**
 * Prepares service data for copying to a different facility.
 * This function is specifically designed for creating new services (copy operation),
 * not for updating existing ones.
 *
 * @param serviceData - The original service data (from fromRawService)
 * @param targetFacilityId - The ID of the target facility
 * @returns Cleaned service data ready for creation
 */
export function prepareServiceForCopy(
  serviceData: any,
  targetFacilityId: string,
): any {
  console.info('prepareServiceForCopy - Input serviceData:', {
    consentForms: serviceData.consentForms,
    items: serviceData.items,
    queueing: serviceData.queueing
  });

  // Extract consent form IDs
  const consentForms = serviceData.consentForms
    ?.map((form: any) => {
      console.info('Mapping consent form:', form, 'has id?', form?.id);
      return form?.id;
    })
    .filter(Boolean) || [];

  console.info('Extracted consentForms:', consentForms);

  // Transform queueing data
  const queueing = serviceData.queueing
    ?.map((q: any) => {
      console.info('Mapping queue item:', q);
      const queueData: any = {};

      // Map queueTypes - the data has 'type' property as a string
      // We need to convert it to 'queueTypes' array for CREATE operation
      if (q.type) {
        queueData.queueTypes = Array.isArray(q.type) ? q.type : [q.type];
        console.info('Mapped queueTypes from type:', q.type, '->', queueData.queueTypes);
      }

      // Map queue ID (single queue)
      if (q.queue?.id) {
        queueData.queue = q.queue.id;
      }

      // Map queues IDs (multiple queues)
      if (q.queues && q.queues.length > 0) {
        queueData.queues = q.queues
          .map((queue: any) => queue?.id)
          .filter(Boolean);
      }

      // Map meta data (for lab/imaging packages)
      // Check both templateLab and templateImaging properties
      if (q.templateLab?.id) {
        queueData.meta = {
          testPackage: q.templateLab.id
        };
        console.info('Mapped templateLab:', q.templateLab.id);
      } else if (q.templateImaging?.id) {
        queueData.meta = {
          testPackage: q.templateImaging.id
        };
        console.info('Mapped templateImaging:', q.templateImaging.id);
      } else if (q.meta?.testPackage?.id) {
        queueData.meta = {
          testPackage: q.meta.testPackage.id
        };
        console.info('Mapped meta.testPackage:', q.meta.testPackage.id);
      }

      console.info('Final queueData:', queueData);
      return queueData;
    })
    .filter((q: any) => Object.keys(q).length > 0) || [];  // Keep non-empty queue objects

  console.info('Final queueing array:', queueing);

  // Transform commissions
  const commissions = serviceData.commissions?.flatMap((commission: any) => {
    const results = [];

    if (commission.privateRate != null && commission.privateRate >= 0) {
      results.push({
        provider: commission.member?.id,
        providerType: 'doctor',
        type: 'private',
        ...(commission.privateRateType === 'percentage'
          ? { percentage: commission.privateRate }
          : { amount: commission.privateRate })
      });
    }

    if (commission.governmentRate != null && commission.governmentRate >= 0) {
      results.push({
        provider: commission.member?.id,
        providerType: 'doctor',
        type: 'insured',
        subtype: 'government',
        ...(commission.governmentRateType === 'percentage'
          ? { percentage: commission.governmentRate }
          : { amount: commission.governmentRate })
      });
    }

    if (commission.hmoRate != null && commission.hmoRate >= 0) {
      results.push({
        provider: commission.member?.id,
        providerType: 'doctor',
        type: 'insured',
        subtype: 'hmo',
        ...(commission.hmoRateType === 'percentage'
          ? { percentage: commission.hmoRate }
          : { amount: commission.hmoRate })
      });
    }

    if (commission.companyRate != null && commission.companyRate >= 0) {
      results.push({
        provider: commission.member?.id,
        providerType: 'doctor',
        type: 'company',
        ...(commission.companyRateType === 'percentage'
          ? { percentage: commission.companyRate }
          : { amount: commission.companyRate })
      });
    }

    return results;
  }).filter(Boolean) || [];

  // Transform items - the data has 'product' property, not 'sku'
  const items = serviceData.items?.map((item: any) => {
    console.info('Mapping item:', item, 'product.id:', item.product?.id);
    return {
      sku: item.product?.id,
      quantity: item.quantity
    };
  }).filter((item: any) => item.sku) || [];

  console.info('Final items array:', items);

  // Build the prepared data
  const prepared: any = {
    type: serviceData.type?.split('/')[0],
    subtype: serviceData.type?.split('/')[1] || serviceData.subtype,
    name: serviceData.name,
    description: serviceData.description,
    price: typeof serviceData.price === 'number' ? serviceData.price : serviceData.price?.unitPrice,
    facility: targetFacilityId,
    externalId: serviceData.externalId,
    isPublic: serviceData.isPublic,
    category: serviceData.category,
    normalTime: serviceData.normalTime,
    performNTimes: serviceData.performNTimes,
    consentForms,
    items,
    commissions,
    queueing
  };

  // Add optional fields
  if (serviceData.suggestedDiagnosisCode) {
    prepared.suggestedDx = {
      code: serviceData.suggestedDiagnosisCode,
      text: serviceData.suggestedDiagnosisText
    };
  }

  if (serviceData.specialization?.id) {
    prepared.specialization = {
      id: serviceData.specialization.id,
      name: serviceData.specialization.name,
      description: serviceData.specialization.description
    };
  }

  if (serviceData.taxRate?.rate != null) {
    prepared.tax = serviceData.taxRate.rate;
    prepared.taxCode = serviceData.taxRate.code;
  }

  // Add tags for PE services
  if (prepared.type === 'pe' && serviceData.examType) {
    prepared.tags = [serviceData.examType];
  }

  // Add form templates
  if (serviceData.formTemplate?.id) {
    prepared.formTemplates = [serviceData.formTemplate.id];
  }

  console.info('Prepared service data for copying:', prepared);

  return prepared;
}
