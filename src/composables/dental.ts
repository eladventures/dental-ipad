import type { MaybeRef } from 'vue';
import { useServiceItems, useServiceCreate, useServiceUpdate } from './query';
import { computed, ref } from 'vue';
import { get } from '@vueuse/core';
import { toDateIso8601, fromRawData } from './utils';
import { fromRawPerson } from './person';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useCurrentUser } from '@lfh/sdk/auth';
import type { DentalNoteRecord, ToothData, SurfaceData } from '#/components/dental/types';

export function fromRawDentalStatus(data: any) {
  // return data;
  const obj: any = fromRawData(
    [
      // dest, src = dest, formatter = v => v
      ['id'],
      ['type'],
      ['createdAt', undefined, toDateIso8601],
      ['createdBy', undefined, v => fromRawPerson(typeof v === 'string' ? { id: v } : v)],
      ['stages'],
      ['group'],
      ['statusType'],
      ['abbreviation'],
      ['colorCoding'],
      ['category'],
      ['suggestedRemarks'],
      ['suggestedForNextStage'],
    ],
    data,
  );
  if (obj?.suggestedForNextStage?.length) {
    obj.suggestedForNextStage = data.$populated?.suggestedForNextStage?.map(fromRawDentalStatus);
  }
  return obj;
}

export function useDentalStatus(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawDentalStatus(data));
  opts.searchMapper = (search, query) => {
    if (!search) return query;
    return {
      ...query,
      category: {
        $regex: `^${search}`,
        $options: 'i',
      },
    };
  };
  const activeOrganization = useActiveOrganization();
  const currentUser = useCurrentUser();
  
  const internalFilter = computed(() => {
    const f = {
      ...get(filter),
      type: 'dental-status',
      $sort: { createdAt: -1 },
    };
    
    if (!opts?.fixtures) {
      // For non-fixtures, use organization ID directly
      f.organization = activeOrganization.value?.id;
    } else {
      // For fixtures, use the $or pattern like in the working query
      // This avoids the malformed 'organization' parameter without a value
      const orConditions = [];
      
      // Add account condition if user is logged in
      if (get(currentUser)?.uid) {
        orConditions.push({ account: get(currentUser).uid });
      }
      
      // Add organization condition if available
      if (get(activeOrganization)?.id) {
        orConditions.push({ organization: get(activeOrganization).id });
      }
      
      // Only add $or if we have conditions
      if (orConditions.length > 0) {
        f.$or = orConditions;
      }
    }
    
    f.$populate ||= {};
    f.$populate.suggestedForNextStage = {
      service: 'fixtures',
      localKey: 'suggestedForNextStage',
    };
    return f;
  });
  return useServiceItems('fixtures', internalFilter, opts?.search, opts?.pagination, opts);
}

/**
 * Transform raw dental note data from API
 */
export function fromRawDentalNote(data: any): DentalNoteRecord {
  return fromRawData(
    [
      ['id'],
      ['teeth'],
      ['status', undefined, fromRawDentalStatus],
      ['surfaces'],
      ['icd10'],
      ['notes'],
      ['diagnosisCode'],
      ['diagnosisText'],
      ['diagnosis'],
      ['service'],
      ['type'],
      ['subtype'],
      ['createdAt', undefined, toDateIso8601],
      ['createdBy', undefined, v => fromRawPerson(typeof v === 'string' ? { id: v } : v)],
    ],
    data,
  );
}

/**
 * Fetch dental notes for a patient
 * Service: medical-records with type: 'dental-note'
 */
export function useDentalNotes(filter?: MaybeRef<{ patient?: string; encounter?: string }>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawDentalNote(data));

  const activeOrganization = useActiveOrganization();

  const internalFilter = computed(() => {
    const f = get(filter) || {};
    return {
      ...f,
      type: 'dental-note',
      organization: activeOrganization.value?.id,
      $sort: { createdAt: -1 },
    };
  });

  return useServiceItems('medical-records', internalFilter, opts?.search, opts?.pagination, opts);
}

/**
 * Create a new dental note
 */
export function useCreateDentalNote() {
  const activeOrganization = useActiveOrganization();
  const currentUser = useCurrentUser();

  const createMutation = useServiceCreate('medical-records');

  const create = async (data: {
    patient: string;
    encounter?: string;
    teeth: string[];
    surfaces?: SurfaceData[];
    status?: any;
    notes?: string;
    service?: { id: string; name: string };
    diagnosis?: string;
  }) => {
    const payload = {
      type: 'dental-note',
      organization: activeOrganization.value?.id,
      patient: data.patient,
      encounter: data.encounter,
      teeth: data.teeth,
      surfaces: data.surfaces,
      status: data.status,
      notes: data.notes,
      service: data.service?.id,
      diagnosis: data.diagnosis,
      createdBy: currentUser.value?.uid,
    };

    return createMutation.mutateAsync(payload);
  };

  return {
    create,
    isLoading: createMutation.isPending,
    error: createMutation.error,
  };
}

/**
 * Update an existing dental note
 */
export function useUpdateDentalNote() {
  const updateMutation = useServiceUpdate('medical-records');

  const update = async (id: string, data: Partial<{
    teeth: string[];
    surfaces: SurfaceData[];
    status: any;
    notes: string;
    service: { id: string; name: string };
    diagnosis: string;
  }>) => {
    const payload: any = { ...data };
    if (data.service) {
      payload.service = data.service.id;
    }

    return updateMutation.mutateAsync({ id, data: payload });
  };

  return {
    update,
    isLoading: updateMutation.isPending,
    error: updateMutation.error,
  };
}

/**
 * Convert ToothData to dental note format for saving
 */
export function toothDataToDentalNote(toothData: ToothData, patientId: string, encounterId?: string) {
  // Find surfaces with data
  const surfacesWithData = toothData.surfaces.filter(
    s => s.icdas || s.cast || s.status
  );

  // Determine the overall status from the surfaces
  const status = surfacesWithData.length > 0 && surfacesWithData[0].status
    ? { statusType: surfacesWithData[0].status }
    : undefined;

  return {
    patient: patientId,
    encounter: encounterId,
    teeth: [toothData.tooth],
    surfaces: surfacesWithData,
    status,
    notes: toothData.notes,
    service: toothData.procedure ? { id: toothData.procedure, name: toothData.procedure } : undefined,
    diagnosis: toothData.diagnosis,
  };
}
