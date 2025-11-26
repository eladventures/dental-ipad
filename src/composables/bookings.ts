import type { MaybeRef } from 'vue';
import { useServiceItem, useServiceItems } from './query';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { toDateIso8601, fromRawData } from './utils';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useSdk, formatDate  } from '@lfh/sdk/core';
import { fromRawPerson } from './person';

export function usePaymentProvider(opts?: any) {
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
      provider: data?.provider,
      status: data?.status,
      label: data?.label,
    });
  opts.parse = data => {
    data = parseFn(data);
    data = {
      organization: activeOrganization.value?.id,
      provider: data?.provider,
      config: {
        [data?.provider]: {
          apiKey: data?.secret,
        },
      },
    };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const filter = computed(() => ({
    organization: activeOrganization.value?.id,
    $limit: 1,
  }));
  return useServiceItem('billing/providers', filter, opts);
}

export function usePublishingEntry(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data =>
    selectFn({
      id: data?.id,
    });

  const sdk = useSdk();
  opts.handleCreate = async () => {
    const entry = await sdk.create('publishing/entries', {
      organization: activeOrganization.value?.id,
      type: 'organization',
    });
    return sdk.create(`publishing/entries/${entry.id}:publish`);
  };

  const activeOrganization = useActiveOrganization();
  const filter = computed(() => ({
    type: 'organization',
    $or: [
      { 'organization.id': activeOrganization.value?.id },
      { 'organization.websiteId': activeOrganization.value?.id },
    ],
    $limit: 1,
  }));
  return useServiceItem('publishing/entries', filter, opts);
}

export function fromRawCalendar(data: any) {
  return fromRawData(
    [
      // dest, src = dest, formatter = v => v
      ['id'],
      ['createdAt', undefined, toDateIso8601],
      ['label'],
    ],
    data,
  );
}

export function useCalendar(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawCalendar(data));
  const activeOrganization = useActiveOrganization();
  const internalFilter = computed(() => ({
    organization: activeOrganization.value?.id,
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
  }));
  return useServiceItem('booking/calendars', internalFilter, opts);
}

export function fromRawSchedule(data: any) {
  const obj: any = fromRawData(
    [['id'], ['createdAt', undefined, toDateIso8601], ['label'], ['timezone']],
    data,
  );
  
  // Initialize all days with default structure
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const availabilitiesMap = new Map();
  
  // Set default structure for all days
  days.forEach(day => {
    availabilitiesMap.set(day, {
      active: false,
      times: [{ startTime: '', endTime: '' }],
    });
  });
  
  // Process actual availabilities from API
  if (data?.availabilities?.length) {
    data.availabilities.forEach(av =>
      av.days.forEach(day => {
        const dayData = availabilitiesMap.get(day);
        dayData.active = true;
        // Clear default empty slot if we have real data
        if (dayData.times.length === 1 && !dayData.times[0].startTime && !dayData.times[0].endTime) {
          dayData.times = [];
        }
        // Convert time and add to times array
        // Handle different date formats - extract just the time part
        const extractTime = (dateStr: string) => {
          if (!dateStr) return '';
          // Try to extract HH:mm from the date string
          const match = dateStr.match(/T(\d{2}:\d{2})/);
          if (match) return match[1];
          // Fallback to formatDate if it's a valid date
          try {
            return formatDate(dateStr, 'HH:mm');
          } catch {
            return '';
          }
        };
        const startTime = extractTime(av.startTime);
        const endTime = extractTime(av.endTime);
        dayData.times.push({ startTime, endTime });
      }),
    );
    
    // Ensure active days have at least one slot
    availabilitiesMap.forEach((dayData, day) => {
      if (dayData.active && dayData.times.length === 0) {
        dayData.times.push({ startTime: '', endTime: '' });
      }
    });
  }
  
  obj.availabilities = Object.fromEntries(availabilitiesMap);
  return obj;
}

export function toRawSchedule(data: any) {
  const obj: any = fromRawData(
    [['id'], ['label'], ['timezone'], ['availabilities', undefined, () => []]],
    data,
  );
  if (data?.availabilities) {
    const availabilities = [];
    Object.entries(data.availabilities).forEach(([day, dayData]: [string, any]) => {
      // Only process active days with valid times
      if (dayData.active && dayData.times && dayData.times.length > 0) {
        dayData.times.forEach(timeSlot => {
          // Only add time slots that have both start and end times
          if (timeSlot.startTime && timeSlot.endTime) {
            availabilities.push({
              // Use UTC time to avoid timezone issues
              startTime: `0000-01-01T${timeSlot.startTime}:00.000Z`,
              endTime: `0000-01-01T${timeSlot.endTime}:00.000Z`,
              days: [day],
            });
          }
        });
      }
    });
    obj.availabilities = availabilities;
  }
  return obj;
}

export function useSchedules(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      invalidateRootService: true,
      select: v => v,
      parseCreate: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const activeOrganization = useActiveOrganization();
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawSchedule(data));
  opts.parseCreate = data => {
    data = toRawSchedule(parseCreateFn(data));
    data.calendar = {
      unique: true,
      organization: activeOrganization.value?.id,
    };
    return data;
  };
  opts.parseUpdate = (data, item) => {
    // Ensure we're working with the data parameter, not the item
    const dataToProcess = data || {};
    const parsedData = parseUpdateFn ? parseUpdateFn(dataToProcess) : dataToProcess;
    const result = toRawSchedule(parsedData);
    return result;
  };
  const internalFilter = computed(() => ({
    organization: activeOrganization.value?.id,
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
  }));
  return useServiceItems('booking/schedules', internalFilter, opts?.search, opts?.pagination, opts);
}

export function fromRawEventType(data: any) {
  return fromRawData(
    [
      ['id'],
      ['createdAt', undefined, toDateIso8601],
      ['schedule', 'schedule.id'],
      ['metadata.appointmentType'],
      ['metadata.doctor', undefined, fromRawPerson],
      ['questions'],
      ['requiresConfirmation'],
      ['requiresPayment'],
      ['visibility'],
    ],
    data,
  );
}

export function toRawEventType(data: any) {
  const obj: any = fromRawData(
    [
      ['id'],
      ['createdAt', undefined, toDateIso8601],
      ['title'],
      ['description'],
      ['schedule', 'schedule.id'],
      ['metadata.appointmentType'],
      ['metadata.doctor', 'metadata.doctor.id'],
      ['questions'],
      ['requiresConfirmation'],
      ['requiresPayment'],
      ['visibility'],
    ],
    data,
  );
  if (typeof data.eventPriceModel === 'number' && data.eventPriceModel > 0) {
    obj.invoiceTemplate = {
      items: [
        {
          unitAmount: data.eventPriceModel,
        },
      ],
      currency: 'php',
      tags: ['booking'],
    };
  }
  return obj;
}

export function useEventTypes(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      invalidateRootService: true,
      select: v => v,
      parseCreate: v => v,
    },
    opts,
  );
  opts.parseUpdate ||= opts.parseCreate;
  const activeOrganization = useActiveOrganization();
  const { select: selectFn, parseCreate: parseCreateFn } = opts;
  opts.select = data => selectFn(fromRawEventType(data));
  opts.parseCreate = data => {
    data = toRawEventType(parseCreateFn(data));
    data.calendar = {
      unique: true,
      organization: activeOrganization.value?.id,
    };
    return data;
  };
  const internalFilter = computed(() => ({
    organization: activeOrganization.value?.id,
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
  }));
  return useServiceItems(
    'booking/event-types',
    internalFilter,
    opts?.search,
    opts?.pagination,
    opts,
  );
}
