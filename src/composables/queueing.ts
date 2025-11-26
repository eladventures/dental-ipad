import type { MaybeRef } from 'vue';
import type { Queue } from '@lfh/ui/components/queueing/queue';
import type { QueueItem } from '@lfh/ui/components/queueing/item';
import { toast } from '@lfh/ui/components/data/toast';
import { useServiceItem, useServiceItems } from './query';
import { computed, nextTick, ref, toRaw } from 'vue';
import { get, useIntervalFn } from '@vueuse/core';
import { toDateIso8601, fromRawData, toFieldConfigOptions } from './utils';
import { usePatients } from '#/composables/emr.patients';
import { fromRawPerson } from './person';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useSdk } from '@lfh/sdk/core';
import { useRouter } from 'vue-router';
import { useQueries, keepPreviousData } from '@tanstack/vue-query';
import { useHmos, useGovernments, usePartnerCompanies } from '#/composables/organizations';
import { useEncounter } from '#/composables/emr';

export function fromRawQueue(data: any) {
  return fromRawData(
    [
      ['id'],
      ['type'],
      ['name'],
      ['normalTime'],
      [
        'providers',
        'writers',
        v =>
          v?.map(p => {
            const obj = fromRawPerson(p);
            obj.clockIn = p.clockIn;
            return obj;
          }),
      ],
    ],
    data,
  );
}

export function useQueue(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const sdk = useSdk();
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawQueue(data));
  const internalFilter = computed(() => ({
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
  }));
  const ds: any = useServiceItem('queues', internalFilter, opts);
  const { data: queue } = ds;
  ds.handleEnqueue = async (data?: any) => {
    if (!queue.value?.id) return;
    const obj = {
      ...data,
      queue: queue.value?.id,
    };
    if (obj?.subject) {
      const subj = { ...obj.subject };
      obj.subject = subj.id;
      obj.meta ||= {};
      const objraw = fromRawPerson(subj);
      if (objraw?.picURL) obj.meta.patientPicURL = objraw.picURL;
      if (objraw?.name) obj.meta.patientName = objraw.name;
      if (objraw?.email) obj.meta.patientEmail = objraw.email;
      if (objraw?.mobileNo) obj.meta.patientMobileNo = objraw.mobileNo;
      if (objraw?.sex) obj.meta.patientSex = objraw.sex;
      if (objraw?.bloodType) obj.meta.patientBloodType = objraw.bloodType;
      if (objraw?.address) obj.meta.patientAddress = objraw.address;
      if (objraw?.dateOfBirth) obj.meta.patientDateOfBirth = objraw.dateOfBirth;
    }
    const res = await sdk.create('queue-items', obj);
    await ds.invalidateCache(['queue-items']);
    return res;
  };
  return ds;
}

export function useQueues(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawQueue(data));
  const activeOrganization = useActiveOrganization();
  const internalFilter = computed(() => {
    const q: any = {
      organization: activeOrganization.value?.id,
      $sort: { createdAt: -1 },
      $expand:
        [opts?.includeWritersAttendance ? 'writers.member.attendance' : null]
          .filter(Boolean)
          .join(',') || undefined,
      ...get(filter),
    };
    return q;
  });
  opts.searchMapper = (search, query) => {
    if (search) {
      query.name = {
        $regex: `^${search}`,
        $options: 'i',
      };
    }
    return query;
  };
  return useServiceItems('queues', internalFilter, opts?.pagination, opts?.search, opts);
}

export function fromRawQueueItem(data: any) {
  const obj: any = fromRawData(
    [
      ['id'],
      ['type'],
      ['queue', undefined, v => fromRawQueue(typeof v === 'string' ? { id: v } : v)],
      ['trail'],
      ['group'],
      ['tags'],
      ['status', undefined, v => (v === 'deferred' ? 'postponed' : v)],
      ['subject', undefined, fromRawPerson],
      ['createdAt', undefined, toDateIso8601],
      ['startedAt', undefined, toDateIso8601],
      ['finishedAt', undefined, toDateIso8601],
      ['servicesToPerform'],
      ['number'],
      ['order'],
      ['weight'],
      ['meta'],
      ['metadata'],
    ],
    data,
  );
  if (!data?.subject && data?.meta) {
    obj.subject = fromRawData(
      [
        ['avatar', 'patientPicURL'],
        ['name', 'patientName'],
        ['contact.email', 'patientEmail'],
        ['contact.phone', 'patientMobileNo'],
        ['sex', 'patientSex'],
        ['bloodType', 'patientBloodType'],
        ['address.street1', 'patientAddress.street1'],
        ['address.street2', 'patientAddress.street2'],
        ['address.village', 'patientAddress.village'],
        ['address.city', 'patientAddress.city'],
        ['address.province', 'patientAddress.province'],
        ['address.state', 'patientAddress.state'],
        ['address.postalCode', 'patientAddress.zipCode'],
        ['address.country', 'patientAddress.country'],
        ['dateOfBirth', 'patientDateOfBirth', toDateIso8601],
      ],
      data.meta,
    );
  }
  return obj;
}

export function useQueueItem(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawQueueItem(data));
  const internalFilter = computed(() => ({
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
    $expand: 'subject',
  }));
  return useServiceItem('queue-items', internalFilter, opts);
}

export function useQueueItems(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawQueueItem(data));
  const internalFilter = computed(() => ({
    $sort: { createdAt: -1 },
    ...get(filter),
    $expand: 'subject,queue',
  }));
  return useServiceItems('queue-items', internalFilter, opts?.pagination, opts?.search, opts);
}

export function useQueueWorkspace(queueId?: MaybeRef<string>, opts?: any) {
  opts = Object.assign(
    {
      pollingInterval: 1000,
    },
    opts,
  );

  // current config
  const { data: queueConfig } = useConfig();
  const requireDeferReason = computed(() => queueConfig.value?.requireDeferReason);
  const requireCancelReason = computed(() => queueConfig.value?.requireCancelReason);

  // current queue
  const { data: queue } = useQueue(queueId, {
    enabled: q => q?.id,
  });

  // queue options
  const queuesOpts = toFieldConfigOptions(useQueues(opts?.queuesFilter));
  const router = useRouter();
  const onChangeQueue = (queue: Queue) =>
    router.push({
      params: { id: queue.id },
    });

  // active queue item
  const selectedQueueItemId = ref();
  const {
    data: qItem,
    invalidateCache: handleRefetchQueueItem,
    handleUpdate: qItemUpdate,
  } = useQueueItem(
    computed(() => selectedQueueItemId.value),
    {
      enabled: q => q?.id,
    },
  );
  const qItemUpdateTrail = async items => {
    if (!qItem.value?.id) return;
    const updatedItem = await qItemUpdate({
      metadata: {
        trailToCreate: items,
      },
    });
    await handleRefetchQueueItem();
  };
  const activeOrganization = useActiveOrganization();
  const qItemSubject = computed(() => (!selectedQueueItemId.value ? null : qItem.value?.subject));
  const { data: qItemSubjectActiveEncounter, handleCreate: handleCreateActiveEncounter } =
    useEncounter(
      computed(() => ({
        patient: qItemSubject.value?.id,
        facility: activeOrganization.value?.id,
        $active: true,
      })),
      {
        enabled: q => q?.patient && q?.facility,
      },
    );
  const { data: cashierPoolQueue } = useQueue(
    computed(() => ({
      type: 'cashier-pool',
      organization: activeOrganization.value?.id,
      $limit: 1,
      $sort: { createdAt: 1 },
    })),
  );
  const onQueueTrailCreate = async (data: any) => {
    if (!qItemSubject.value?.id) {
      toast.error('No patient selected');
      return;
    }

    // ensure encounter
    if (!qItemSubjectActiveEncounter.value?.id) {
      await handleCreateActiveEncounter({
        type: 'outpatient',
        patient: qItemSubject.value,
        preceding: data.encounter?.preceding,
        medicalRecords: data.encounter?.records,
      });
      await nextTick();
    }

    // build item trail
    let items: any[] = [];

    // handle pending payment (add cashier to the trail)
    if (data.pendingPayment && cashierPoolQueue.value) {
      items.push({
        queue: toRaw(cashierPoolQueue.value),
        weight: -1,
      });
    }

    // handle per item
    const getItemType = item => {
      const type = item?.tags?.[0];
      if (type) return type;
      const typecombined = [item?.metadata?.service?.type, item?.metadata?.service?.subtype]
        .filter(Boolean)
        .join('/');
      switch (typecombined) {
        case 'clinical-consultation':
          return 'consultation';
        case 'clinical-procedure':
          return 'procedure';
        case 'diagnostic/lab':
          return 'lab';
        case 'diagnostic/imaging':
          return 'imaging';
      }
      return 'consultation';
    };
    const rawItems = qItem.value?.metadata?.trailToCreate || [];
    const billingItems = [];
    items.push(
      ...rawItems.flatMap(item => {
        const type = getItemType(item);

        // For packages. Since a package is already a service, we need to create it as is and not based
        // in the tests just like we do for standalone lab and imaging tests.
        if (item.serviceToCreate) {
          const service = {
            type: 'service',
            ref: item.serviceToCreate.id, // id of the selected service
            invoice: qItemSubjectActiveEncounter.value?.id,
            coverages: item.serviceToCreate.coverages?.map(cov => ({
              id: cov.id,
              approvalCode: cov.approvalCode || undefined,
              percentage: cov.percentage || undefined,
              amount: cov.amount || undefined,
            })),
          }
          billingItems.push(service);
        }

        console.warn('Creating queue trail with item:', item);
        console.warn('Creating queue trail with type:', type);

        switch (type) {
          case 'consultation': {
            const data: any = {
              queue: item.queue,
              weight: item.weight,
              autoCreatedResources: [],
              servicesToPerform: [],
              tags: item.tags,
            };

            // attach medical records
            if (item.chiefComplaint) {
              data.autoCreatedResources.push({
                resourceType: 'medical-record',
                resource: {
                  type: 'chief-complaint',
                  text: item.chiefComplaint,
                  provider: item.doctor?.id,
                },
                addFields: [
                  { field: 'patient', variable: 'subject' },
                  { field: 'facility', variable: 'organization' },
                  { field: 'encounter', variable: 'active_encounter' },
                ],
              });
            }

            // attach billing
            if (item.service?.id) {
              billingItems.push({
                type: 'service',
                ref: item.service.id,
                invoice: qItemSubjectActiveEncounter.value?.id,
                coverages: item.service.coverages?.map(cov => ({
                  id: cov.id,
                  approvalCode: cov.approvalCode || undefined,
                  percentage: cov.percentage || undefined,
                  amount: cov.amount || undefined,
                })),
              });
              data.servicesToPerform.push({
                service: item.service.id,
                provider: item.doctor?.id,
              });
            }

            return data;
          }
          case 'procedure': {
            const data: any = {
              queue: item.queue,
              weight: item.weight,
              autoCreatedResources: [],
              servicesToPerform: [],
              tags: item.tags,
            };

            // attach medical records
            if (item.orders?.length) {
              data.autoCreatedResources.push(
                ...item.orders
                  .filter(order => !order.id)
                  .flatMap(order => order.tests.map(t => ({ ...t, order })))
                  .map(test => ({
                    resourceType: 'medical-record',
                    resource: {
                      type: 'medical-procedure-order',
                      reason: test.order?.reason || undefined,
                      diagnosisCode: test.icd10?.code || undefined,
                      diagnosisText: test.icd10?.text || undefined,
                      name: test.ref?.name || undefined,
                      service: test.ref?.id || undefined,
                      serviceName: test.ref?.name || undefined,
                      serviceType: test.ref?.type || undefined,
                      serviceSubtype: test.ref?.subtype || undefined,
                      consents: test.ref?.consentForms
                        ?.map(cf => ({
                          template: cf,
                          data:
                            qItem.value?.metadata?.consents?.find(c => c.form === cf.id)?.data ||
                            undefined,
                        }))
                        .filter(c => c?.template),
                    },
                    addFields: [
                      { field: 'patient', variable: 'subject' },
                      { field: 'facility', variable: 'organization' },
                      { field: 'encounter', variable: 'active_encounter' },
                    ],
                  })),
              );
            }

            // attach billing
            if (item.orders?.length) {
              billingItems.push(
                ...item.orders
                  .flatMap(order => order.tests.map(t => ({ ...t, order })))
                  .filter(test => test.ref?.id)
                  .map(test => ({
                    type: 'service',
                    ref: test.ref.id,
                    invoice: qItemSubjectActiveEncounter.value?.id,
                    coverages:
                      test.ref.coverages?.map(cov => ({
                        id: cov.id,
                        approvalCode: cov.approvalCode || undefined,
                        percentage: cov.percentage || undefined,
                        amount: cov.amount || undefined,
                      })) || undefined,
                  })),
              );
              data.servicesToPerform.push(
                ...item.orders
                  .flatMap(order => order.tests.map(t => ({ ...t, order })))
                  .filter(test => test.ref?.id)
                  .map(test => ({
                    service: test.ref.id,
                    provider: item.doctor?.id,
                  })),
              );
            }

            return data;
          }
          case 'lab':
          case 'imaging': {
            const data: any = {
              queue: item.queue,
              weight: item.weight,
              autoCreatedResources: [],
              servicesToPerform: [],
              tags: item.tags,
            };

            // attach billing
            if (item.orders?.length) {
              billingItems.push(
                ...item.orders
                  .flatMap(order => order.tests.map(t => ({ ...t, order })))
                  .filter(test => test.ref?.id)
                  .map(test => ({
                    type: 'service',
                    ref: test.ref.id, // the service id that is connected to the test
                    invoice: qItemSubjectActiveEncounter.value?.id,
                    coverages: test.ref.coverages?.map(cov => ({
                      id: cov.id,
                      approvalCode: cov.approvalCode || undefined,
                      percentage: cov.percentage || undefined,
                      amount: cov.amount || undefined,
                    })),
                  })),
              );
              data.servicesToPerform.push(
                ...item.orders
                  .flatMap(order => order.tests.map(t => ({ ...t, order })))
                  .filter(test => test.ref?.id)
                  .map(test => ({
                    service: test.ref.id,
                    provider: item.doctor?.id,
                  })),
              );
              data.meta ||= {};
              data.meta.testOrders = item.orders.map(i => ({
                type: type === 'lab' ? 'laboratory' : 'radiology',
                patient: qItemSubject.value?.id,
                facility: activeOrganization.value?.id,
                encounter: qItemSubjectActiveEncounter.value?.id,
                order: i.order || undefined,
                diagnosisCode: i.icd10?.code || undefined,
                diagnosisText: i.icd10?.text || undefined,
                requestingPhysician: i.requestingPhysician || undefined,
                reason: i.reason || undefined,
                remarks: i.remarks || undefined,
                tests: i.tests?.map(t => ({
                  test: t.id,
                  tags: t.ref?.tags,
                  // invoiceItem: undefined,
                  service: t.ref?.id,
                  consents: t.ref?.consentForms
                    ?.map(cf => ({
                      template: cf,
                      data:
                        qItem.value?.metadata?.consents?.find(c => c.form === cf.id)?.data ||
                        undefined,
                    }))
                    .filter(c => c?.template),
                })),
              }));
              data.meta.testOrdersCreateMedicalRecords = true;
            }

            return data;
          }
          case 'pme': {
            const data: any = {
              queue: item.queue,
              weight: item.weight,
              autoCreatedResources: [],
              servicesToPerform: [],
              tags: item.tags,
            };

            console.warn('Creating queue trail with orders:', item.orders);

            // attach billing
            if (item.orders?.length) {
              billingItems.push(
                ...item.orders
                  .flatMap(order => order.tests.map(t => ({ ...t, order })))
                  .filter(test => test.ref?.id)
                  .map(test => ({
                    type: 'service',
                    ref: test.ref.id, // the service id that is connected to the test
                    invoice: qItemSubjectActiveEncounter.value?.id,
                    coverages: test.ref.coverages?.map(cov => ({
                      id: cov.id,
                      approvalCode: cov.approvalCode || undefined,
                      percentage: cov.percentage || undefined,
                      amount: cov.amount || undefined,
                    })),
                  })),
              );
              data.servicesToPerform.push(
                ...item.orders
                  .flatMap(order => order.tests.map(t => ({ ...t, order })))
                  .filter(test => test.ref?.id)
                  .map(test => ({
                    service: test.ref.id,
                    provider: item.doctor?.id,
                  })),
              );
              data.meta ||= {};
              data.meta.testOrders = item.orders.map(i => ({
                type: i.type,
                patient: qItemSubject.value?.id,
                facility: activeOrganization.value?.id,
                encounter: qItemSubjectActiveEncounter.value?.id,
                order: i.order || undefined,
                diagnosisCode: i.icd10?.code || undefined,
                diagnosisText: i.icd10?.text || undefined,
                requestingPhysician: i.requestingPhysician || undefined,
                reason: i.reason || undefined,
                remarks: i.remarks || undefined,
                tests: i.tests?.map(t => ({
                  test: t.id,
                  tags: t.ref?.tags,
                  // invoiceItem: undefined,
                  service: t.ref?.id,
                  consents: t.ref?.consentForms
                    ?.map(cf => ({
                      template: cf,
                      data:
                        qItem.value?.metadata?.consents?.find(c => c.form === cf.id)?.data ||
                        undefined,
                    }))
                    .filter(c => c?.template),
                })),
              }));
              data.meta.testOrdersCreateMedicalRecords = true;
            }

            return data;
          }
          // case 'nurse-therapist':
          default: {
            const data: any = {
              tags: item.tags,
              queue: item.queue,
              weight: item.weight,
              autoCreatedResources: [],
              servicesToPerform: [],
            };
            return data;
          }
        }
      }),
    );

    // associate patient and encounter
    items = items
      .filter(i => i?.queue?.id)
      .map(i => ({
        ...i,
        weight: i.weight ?? 1,
        trail: qItem.value.trail,
        queue: i.queue.id,
        subject: toRaw(qItemSubject.value)?.id,
        subjectType: 'medical-patient',
        group: toRaw(qItemSubjectActiveEncounter.value)?.id,
      }));

    // create queue trail
    if (!items.length) {
      throw new Error('No items to queue. Please ensure all services have assigned queues');
    }

    // sort by weight
    items.sort((a, b) => a.weight - b.weight);

    // attach billing items (if exists) to first queue item
    if (billingItems.length) {
      items[0].weight = -1;
      items[0].autoCreatedResources ||= [];
      items[0].autoCreatedResources.push(...billingItems.map(data => ({
        resourceType: 'billing-item',
        resource: data,
        addFields: [
          { field: 'invoice', variable: 'active_encounter_invoice' },
        ],
      })));
    }

    console.log('Creating queue trail with items:', rawItems);
    console.log('Creating queue trail with quotation billing items:', billingItems);
    console.log('Creating queue trail with items.raw:', items);
    await handleCreateActiveQueueItem(items);

    // finish current queue item
    await onQueueItemFinish(qItem.value);
  };

  // queue items
  const {
    data: qItemsActivePaginated,
    handleCreate: handleCreateActiveQueueItem,
    handleUpdate: handleUpdateActiveQueueItem,
    handleDelete: handleDeleteActiveQueueItem,
    invalidateCache: handleRefetchActiveQueueItem,
  } = useQueueItems(
    computed(() => ({
      queue: get(queue)?.id,
      status: 'active',
      $sort: { order: 1 },
    })),
    {
      staleTime: 1000,
      enabled: q => q?.queue,
    },
  );
  const {
    data: qItemsPostponedPaginated,
    handleUpdate: handleUpdatePostponedQueueItem,
    handleDelete: handleDeletePostponedQueueItem,
    invalidateCache: handleRefetchPostponedQueueItem,
  } = useQueueItems(
    computed(() => ({
      queue: get(queue)?.id,
      status: 'deferred',
    })),
    {
      staleTime: 1000,
      enabled: q => q?.queue,
    },
  );

  // refetch queue items
  // TODO: rely on websocket instead
  if (opts.pollingInterval) {
    useIntervalFn(() => {
      handleRefetchActiveQueueItem();
      handleRefetchPostponedQueueItem();
    }, 1000);
  }

  // Loading states to prevent double-click issues
  const loadingStates = ref(new Set<string>());
  const isActionLoading = (itemId: string, action: string) => {
    return loadingStates.value.has(`${itemId}-${action}`);
  };
  const setActionLoading = (itemId: string, action: string, loading: boolean) => {
    const key = `${itemId}-${action}`;
    if (loading) {
      loadingStates.value.add(key);
    } else {
      loadingStates.value.delete(key);
    }
  };

  const onQueueItemServe = async (item: QueueItem, reason?: string) => {
    if (!item?.id) return;
    if (isActionLoading(item.id, 'serve')) return;

    try {
      setActionLoading(item.id, 'serve', true);
      if (item.status !== 'started') {
        await handleUpdateActiveQueueItem(item, { start: true });
      }
      selectedQueueItemId.value = item.id;
      toast.success('Patient is now being served');
    } catch (error) {
      console.error('Failed to serve queue item', error);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to serve patient: ${message}`);
    } finally {
      setActionLoading(item.id, 'serve', false);
    }
  };

  const onQueueItemCancel = async (item: QueueItem, reason?: string) => {
    if (!item?.id) return;
    if (isActionLoading(item.id, 'cancel')) return;

    try {
      setActionLoading(item.id, 'cancel', true);
      if (item?.id === selectedQueueItemId.value) selectedQueueItemId.value = null;

      if (item.status === 'deferred') {
        await handleDeletePostponedQueueItem(item);
      } else {
        await handleDeleteActiveQueueItem(item);
      }
      toast.success('Patient queue cancelled successfully');
    } catch (error) {
      console.error('Failed to cancel queue item', error);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to cancel patient: ${message}`);
    } finally {
      setActionLoading(item.id, 'cancel', false);
    }
  };

  const onQueueItemPostpone = async (item: QueueItem, reason?: string) => {
    if (!item?.id) return;
    if (isActionLoading(item.id, 'postpone')) return;

    try {
      setActionLoading(item.id, 'postpone', true);
      if (item?.id === selectedQueueItemId.value) selectedQueueItemId.value = null;

      await handleUpdateActiveQueueItem(item, {
        defer: reason || true
      });
      await handleRefetchPostponedQueueItem();
      toast.success('Patient postponed successfully');
    } catch (error) {
      console.error('Failed to postpone queue item', error);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to postpone patient: ${message}`);
    } finally {
      setActionLoading(item.id, 'postpone', false);
    }
  };

  const onQueueItemRequeue = async (item: QueueItem) => {
    if (!item?.id) return;
    if (isActionLoading(item.id, 'requeue')) return;

    try {
      setActionLoading(item.id, 'requeue', true);
      await handleUpdatePostponedQueueItem(item, { requeue: true });
      await handleRefetchActiveQueueItem();
      toast.success('Patient requeued successfully');
    } catch (error) {
      console.error('Failed to requeue queue item', error);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to requeue patient: ${message}`);
    } finally {
      setActionLoading(item.id, 'requeue', false);
    }
  };

  const onQueueItemMoveUp = async (item: QueueItem, prev: QueueItem) => {
    if (!prev?.id || !item?.id) return;
    if (isActionLoading(item.id, 'moveUp')) return;

    try {
      setActionLoading(item.id, 'moveUp', true);
      await handleUpdateActiveQueueItem(item, { moveTo: { refItem: prev.id, direction: 'above' } });
      toast.success('Patient moved up in queue');
    } catch (error) {
      console.error('Failed to move queue item up', error);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to move patient up: ${message}`);
    } finally {
      setActionLoading(item.id, 'moveUp', false);
    }
  };

  const onQueueItemMoveDown = async (item: QueueItem, next: QueueItem) => {
    if (!next?.id || !item?.id) return;
    if (isActionLoading(item.id, 'moveDown')) return;

    try {
      setActionLoading(item.id, 'moveDown', true);
      await handleUpdateActiveQueueItem(item, { moveTo: { refItem: next.id, direction: 'below' } });
      toast.success('Patient moved down in queue');
    } catch (error) {
      console.error('Failed to move queue item down', error);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to move patient down: ${message}`);
    } finally {
      setActionLoading(item.id, 'moveDown', false);
    }
  };
  const onQueueItemFinish = async (item: QueueItem) => {
    if (!item?.id) return;
    if (isActionLoading(item.id, 'finish')) return;

    try {
      setActionLoading(item.id, 'finish', true);
      if (item.status !== 'finished') {
        await handleUpdateActiveQueueItem(item, { finish: true });
      }
      if (item.id === selectedQueueItemId.value) {
        selectedQueueItemId.value = undefined;
      }
      toast.success('Patient finished successfully');
    } catch (error) {
      console.error('Failed to finish queue item', error);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to finish patient: ${message}`);
    } finally {
      setActionLoading(item.id, 'finish', false);
    }
  };

  const subjectsOpts = toFieldConfigOptions(
    usePatients(
      {},
      {
        pagination: {
          pageSize: 20,
        },
      },
    ),
  );
  const onSubjectSelect = async (subject: any, qitem?: QueueItem) => {
    try {
      // update queue item's subject
      if (qitem?.id && !qitem?.subject?.id) {
        await handleUpdateActiveQueueItem(qitem, { subject: subject.id });
        await handleRefetchQueueItem();
        return;
      }

      // create new queue item
      await handleCreateActiveQueueItem({
        queue: get(queue)?.id,
        subject: subject.id,
      });
    } catch (error) {
      console.error('Failed to create queue item', error);
      // already queued, select the item
      const qitem = (error as any)?.res?.data?.qitem;
      if (qitem?.queue === get(queue)?.id) {
        selectedQueueItemId.value = qitem.id;
        return;
      }
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to queue subject. ${message}`);
    }
  };
  const governmentoptions = toFieldConfigOptions(useGovernments());
  const hmosoptions = toFieldConfigOptions(useHmos());
  const companyoptions = toFieldConfigOptions(usePartnerCompanies());
  const subjectProfileFormProps = {
    hmos: hmosoptions,
    governments: governmentoptions,
    companies: companyoptions,
  };
  const { handleCreate } = usePatients({}, { enabled: () => false });
  const onSubjectCreate = async (data: any, qitem?: QueueItem) => {
    try {
      const subject = await handleCreate(data);
      toast.success('Created patient');
      await onSubjectSelect(subject, qitem);
    } catch (error) {
      console.error('Failed to create patient', error);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to create patient. ${message}`);
    }
  };

  return {
    queueConfig,
    requireDeferReason,
    requireCancelReason,
    queue,
    queuesOpts,
    onChangeQueue,
    qItem,
    qItemSubject,
    qItemSubjectActiveEncounter,
    qItemsActivePaginated,
    qItemsPostponedPaginated,
    qItemUpdate,
    qItemUpdateTrail,
    onQueueTrailCreate,
    onQueueItemServe,
    onQueueItemCancel,
    onQueueItemPostpone,
    onQueueItemRequeue,
    onQueueItemMoveUp,
    onQueueItemMoveDown,
    onQueueItemFinish,
    subjectsOpts,
    onSubjectSelect,
    onSubjectCreate,
    subjectProfileFormProps,
    // Loading state utilities
    isActionLoading,
  };
}

export function useQueueBoard(queueIds: MaybeRef<string[]>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      pollingInterval: 500,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawQueue(data));
  const sdk = useSdk();
  opts.enabled = q => !!q.id?.$in?.length;
  const filter = computed(() => ({
    id: { $in: get(queueIds) },
  }));
  const { data: queuesPaginated } = useServiceItems(
    'queues',
    filter,
    opts?.pagination,
    opts?.search,
    opts,
  );
  // return queuesPaginated;

  const qitemsRes = useQueries({
    queries: computed(
      () =>
        queuesPaginated.value?.data?.map(queue => {
          const query = {
            queue: queue.id,
            status: 'active',
            $sort: { order: 1 },
            $expand: 'subject',
          };
          return {
            placeholderData: keepPreviousData,
            staleTime: opts.pollingInterval,
            queryKey: ['queue-items', query],
            select: data => ({ ...data, items: data.items?.data?.map?.(fromRawQueueItem) }),
            queryFn: async () => ({
              queue,
              items: await sdk.list('queue-items', query),
            }),
          };
        }) || [],
    ),
  });
  const queues = computed(() =>
    get(qitemsRes)?.map(qitem => {
      const obj: any = {};
      obj.refetch = qitem.refetch;
      // gives information about the queryFn: Is it running or not?
      // 'fetching' (even in background), 'paused', 'idle' (not doing anything)
      obj.fetchStatus = qitem.fetchStatus;
      // gives information about the data: Do we have any or not?
      // 'pending', 'error', 'success'
      obj.status = qitem.status;
      obj.error = qitem.error; // the error (if status is 'error')
      obj.data = {
        queue: qitem.data?.queue,
        items: qitem.data?.items || [],
      };
      return obj;
    }),
  );
  if (opts?.pollingInterval) {
    useIntervalFn(() => {
      queues.value.forEach(q => q.refetch());
    }, opts?.pollingInterval);
  }

  const retobj: any = {};
  retobj.data = computed(() => queues.value.map(q => q.data));

  return retobj;
}

export function useConfig(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parse: v => v,
    },
    opts,
  );
  const { select: selectFn, parse: parseFn } = opts;
  opts.select = data =>
    selectFn({
      id: data?.id,
      requireDeferReason: !!data?.configQueueing?.requireDeferReason,
      requireCancelReason: !!data?.configQueueing?.requireCancelReason,
      endOfEncounterServiceTypes: data?.configQueueing?.endOfEncounterServiceTypes || [],
      queueItemDisplayFormat: data?.configQueueing?.queueItemDisplayFormat,
    });
  opts.parse = data => {
    data = parseFn(data);
    const configQueueing: any = {
      requireDeferReason: data?.requireDeferReason ?? undefined,
      requireCancelReason: data?.requireCancelReason ?? undefined,
      endOfEncounterServiceTypes: data?.endOfEncounterServiceTypes ?? undefined,
      queueItemDisplayFormat: data?.queueItemDisplayFormat ?? undefined,
    };
    data = { configQueueing };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const filter = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', filter, opts);
}
