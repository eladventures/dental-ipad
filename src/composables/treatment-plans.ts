import type { MaybeRef } from 'vue';
import { useServiceItems, useServiceCreate, useServiceUpdate, useServiceDelete } from './query';
import { computed, ref } from 'vue';
import { get } from '@vueuse/core';
import { toDateIso8601, fromRawData } from './utils';
import { fromRawPerson } from './person';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useCurrentUser } from '@lfh/sdk/auth';

/**
 * Treatment plan item (procedure)
 */
export interface TreatmentPlanItem {
  id?: string;
  procedure: string;
  tooth?: string;
  cost: number;
  status?: 'pending' | 'completed' | 'cancelled';
  notes?: string;
  service?: {
    id: string;
    name: string;
    price?: number;
  };
}

/**
 * Treatment plan record
 */
export interface TreatmentPlanRecord {
  id: string;
  patient?: {
    id: string;
    name: {
      firstName?: string;
      middleName?: string;
      lastName?: string;
      full?: string;
    };
  };
  status: 'pending' | 'completed' | 'cancelled' | 'in-progress';
  items: TreatmentPlanItem[];
  totalCost: number;
  notes?: string;
  createdAt?: Date;
  createdBy?: any;
  organization?: string;
  encounter?: string;
}

/**
 * Transform raw treatment plan data from API
 */
export function fromRawTreatmentPlan(data: any): TreatmentPlanRecord {
  const obj: any = fromRawData(
    [
      ['id'],
      ['patient'],
      ['status'],
      ['items'],
      ['totalCost'],
      ['notes'],
      ['encounter'],
      ['organization'],
      ['createdAt', undefined, toDateIso8601],
      ['createdBy', undefined, v => fromRawPerson(typeof v === 'string' ? { id: v } : v)],
    ],
    data,
  );

  // Transform items if needed
  if (obj.items && Array.isArray(obj.items)) {
    obj.items = obj.items.map((item: any) => ({
      id: item.id,
      procedure: item.procedure || item.service?.name || '',
      tooth: item.tooth,
      cost: item.cost || item.service?.price || 0,
      status: item.status || 'pending',
      notes: item.notes,
      service: item.service,
    }));
  } else {
    obj.items = [];
  }

  // Calculate total cost if not present
  if (!obj.totalCost && obj.items?.length) {
    obj.totalCost = obj.items.reduce((sum: number, item: TreatmentPlanItem) => sum + (item.cost || 0), 0);
  }

  return obj;
}

/**
 * Fetch treatment plans for a patient
 * Service: treatment-plans
 */
export function useTreatmentPlans(filter?: MaybeRef<{ patient?: string; status?: string }>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawTreatmentPlan(data));

  const activeOrganization = useActiveOrganization();

  const internalFilter = computed(() => {
    const f = get(filter) || {};
    return {
      ...f,
      organization: activeOrganization.value?.id,
      $sort: { createdAt: -1 },
    };
  });

  return useServiceItems('treatment-plans', internalFilter, opts?.search, opts?.pagination, opts);
}

/**
 * Create a new treatment plan
 */
export function useCreateTreatmentPlan() {
  const activeOrganization = useActiveOrganization();
  const currentUser = useCurrentUser();

  const createMutation = useServiceCreate('treatment-plans');

  const create = async (data: {
    patient: string;
    encounter?: string;
    items: TreatmentPlanItem[];
    notes?: string;
    status?: string;
  }) => {
    // Calculate total cost
    const totalCost = data.items.reduce((sum, item) => sum + (item.cost || 0), 0);

    const payload = {
      organization: activeOrganization.value?.id,
      patient: data.patient,
      encounter: data.encounter,
      items: data.items.map(item => ({
        procedure: item.procedure,
        tooth: item.tooth,
        cost: item.cost,
        status: item.status || 'pending',
        notes: item.notes,
        service: item.service?.id,
      })),
      totalCost,
      notes: data.notes,
      status: data.status || 'pending',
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
 * Update an existing treatment plan
 */
export function useUpdateTreatmentPlan() {
  const updateMutation = useServiceUpdate('treatment-plans');

  const update = async (id: string, data: Partial<{
    items: TreatmentPlanItem[];
    notes: string;
    status: string;
  }>) => {
    const payload: any = { ...data };

    // Recalculate total cost if items changed
    if (data.items) {
      payload.totalCost = data.items.reduce((sum, item) => sum + (item.cost || 0), 0);
      payload.items = data.items.map(item => ({
        procedure: item.procedure,
        tooth: item.tooth,
        cost: item.cost,
        status: item.status || 'pending',
        notes: item.notes,
        service: item.service?.id,
      }));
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
 * Delete a treatment plan
 */
export function useDeleteTreatmentPlan() {
  const deleteMutation = useServiceDelete('treatment-plans');

  const remove = async (id: string) => {
    return deleteMutation.mutateAsync(id);
  };

  return {
    remove,
    isLoading: deleteMutation.isPending,
    error: deleteMutation.error,
  };
}

/**
 * Add a procedure to an existing treatment plan
 */
export function useAddProcedureToTreatmentPlan() {
  const { update } = useUpdateTreatmentPlan();

  const addProcedure = async (planId: string, existingItems: TreatmentPlanItem[], newItem: TreatmentPlanItem) => {
    const updatedItems = [
      ...existingItems,
      {
        ...newItem,
        id: `item-${Date.now()}`,
        status: 'pending' as const,
      },
    ];

    return update(planId, { items: updatedItems });
  };

  return {
    addProcedure,
  };
}

/**
 * Update procedure status in a treatment plan
 */
export function useUpdateProcedureStatus() {
  const { update } = useUpdateTreatmentPlan();

  const updateStatus = async (
    planId: string,
    existingItems: TreatmentPlanItem[],
    itemId: string,
    newStatus: 'pending' | 'completed' | 'cancelled'
  ) => {
    const updatedItems = existingItems.map(item => {
      if (item.id === itemId) {
        return { ...item, status: newStatus };
      }
      return item;
    });

    // Check if all items are completed to update plan status
    const allCompleted = updatedItems.every(item => item.status === 'completed');
    const anyInProgress = updatedItems.some(item => item.status === 'completed') && !allCompleted;

    const planStatus = allCompleted ? 'completed' : anyInProgress ? 'in-progress' : 'pending';

    return update(planId, { items: updatedItems, status: planStatus });
  };

  return {
    updateStatus,
  };
}

/**
 * Remove procedure from a treatment plan
 */
export function useRemoveProcedureFromTreatmentPlan() {
  const { update } = useUpdateTreatmentPlan();

  const removeProcedure = async (planId: string, existingItems: TreatmentPlanItem[], itemId: string) => {
    const updatedItems = existingItems.filter(item => item.id !== itemId);
    return update(planId, { items: updatedItems });
  };

  return {
    removeProcedure,
  };
}
