import { computed, ref } from 'vue';
import { useServiceItem, useServiceItems } from './query';
import { useActiveOrganization, useActiveOrganizationMembership } from '@lfh/sdk/organizations';
import { useSdk } from '@lfh/sdk/core';
import { get } from '@vueuse/core';
import { useAuthConfirmation } from './auth';
import { toast } from '@lfh/ui/components/data/toast';
import { prompt, confirm as confirmDialog } from '@lfh/ui/components/data/alert';

// Permission definitions
const OPEN_CLINIC_PRIVILEGES = {
  attendanceOpen: true,
};

const CLOSE_CLINIC_PRIVILEGES = {
  attendanceClose: true,
  mf_encountersUpdate: true,
  queue_remove: true,
};

export function useClinicAttendance(opts?: any) {
  const sdk = useSdk();
  const activeOrganization = useActiveOrganization();
  const activeMembership = useActiveOrganizationMembership();
  const { confirm } = useAuthConfirmation();

  // Loading states
  const isLoading = ref(false);
  const isChecking = ref(false);

  // Get operation mode
  const operationMode = computed(() => 
    import.meta.env.VITE_MODE ?? 'online'
  );

  // Query for current clinic status
  const query = computed(() => ({
    type: 'opening',
    organization: get(activeOrganization)?.id,
    endAt: { $exists: false },
    $or: [{ tags: get(operationMode) }, { tags: null }],
    $limit: 1,
  }));

  // Use service item to get current clock status
  const { data: currentClock, handleRefetch: checkStatus, loading: isLoadingClinicStatus } = useServiceItem(
    'clocks',
    query,
    {
      ...opts,
      immediate: true,
      enabled: () => !!get(activeOrganization)?.id,
    }
  );

  // Computed properties
  // Default to true to hide banner until we know the actual status
  const isClinicOpen = computed(() => {
    // If still loading, assume clinic is open to hide banner
    if (get(isLoadingClinicStatus)) return true;
    // Once loaded, return actual status
    return !!get(currentClock);
  });

  // Permission checking
  const canOpenClinic = computed(() => {
    const membership = get(activeMembership);
    if (!membership) return false;
    
    // Check if user has admin role
    const hasAdminRole = membership.roles?.some(role => 
      role.id === 'admin' || role.label === 'Admin'
    );
    if (hasAdminRole) return true;
    return false;
  });

  const canCloseClinic = computed(() => {
    const membership = get(activeMembership);
    if (!membership) return false;
    
    // Check if user has admin role
    const hasAdminRole = membership.roles?.some(role => 
      role.id === 'admin' || role.label === 'Admin'
    );
    if (hasAdminRole) return true;

    return false;
  });

  // Open clinic function
  const openClinic = async () => {
    const orgId = get(activeOrganization)?.id;
    if (!orgId) {
      toast.error('No active organization selected');
      return false;
    }

    if (!get(canOpenClinic)) {
      toast.error("You don't have permission to open the clinic");
      return false;
    }

    // Check if already open
    if (get(isClinicOpen)) {
      toast.error('Clinic is already open');
      return false;
    }

    // Authenticate user
    const authenticated = await confirm('Please authenticate to open the clinic');
    if (!authenticated) return false;

    isLoading.value = true;
    try {
      // Create opening clock record
      await sdk.create('clocks', {
        type: 'opening',
        organization: orgId,
        tags: [get(operationMode)],
      });

      // Refresh status
      await checkStatus();

      toast.success('Clinic is now open');
      return true;
    } catch (error: any) {
      console.error('Failed to open clinic:', error);
      toast.error(error.message || 'Failed to open clinic. Please try again.');
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  // Close clinic function
  const closeClinic = async () => {
    const orgId = get(activeOrganization)?.id;
    if (!orgId) {
      toast.error('No active organization selected');
      return false;
    }

    if (!get(canCloseClinic)) {
      toast.error("You don't have permission to close the clinic");
      return false;
    }

    const clockRecord = get(currentClock);
    if (!clockRecord) {
      toast.error('Clinic is not open');
      return false;
    }

    // Authenticate user
    const authenticated = await confirm('Please authenticate to close the clinic');
    if (!authenticated) return false;

    isLoading.value = true;
    try {
      // Check for pending encounters
      const pendingEncounters = await sdk.list('medical-encounters', {
        facility: orgId,
        finishedAt: null,
        $limit: 0, // Only need count
      });

      // If pending encounters exist, show confirmation
      if (pendingEncounters.total > 0) {
        const confirmed = await confirmDialog({
          title: 'Pending Encounters',
          message: 'There are still pending encounters in the clinic. These encounters must be ended before closing the clinic. Active and Postponed queue items\' history will also be deleted. Would you like to continue?',
          okLabel: 'End Encounters & Close',
          cancelLabel: 'Cancel',
        });

        if (!confirmed) {
          isLoading.value = false;
          return false;
        }
      }

      // Perform cleanup operations in order

      // Step 1: Force end encounters if needed
      if (pendingEncounters.total > 0) {
        // Get all pending encounters
        const encountersResult = await sdk.list('medical-encounters', {
            facility: orgId,
            finishedAt: null,
        });
        
        // Update each encounter individually
        await Promise.all(encountersResult.data.map(encounter => 
          sdk.patch('medical-encounters', encounter.id, {
            finish: true,
            finalizeInvoice: true,
            force: true,
            save: true,
          })
        ));
      }

      // Step 2: Finish queue items
      const queueItemsResult = await sdk.list('queue-items', {
        organization: orgId,
        finishedAt: { $exists: false },
      });
      
      await Promise.all(queueItemsResult.data.map(item =>
        sdk.patch('queue-items', item.id, {
          finish: true,
        })
      ));

      // Step 3: Reset queue counters
      const countersResult = await sdk.list('counters', {
        type: { $in: ['queue-number', 'organization-queue-number'] },
        organization: orgId,
      });
      
      await Promise.all(countersResult.data.map(counter =>
        sdk.patch('counters', counter.id, {
          value: 0,
        })
      ));

      // Step 4: End clock record
      await sdk.patch('clocks', clockRecord.id, {
        end: true,
      });

      // Refresh status
      await checkStatus();

      toast.success('Clinic is now closed');
      return true;
    } catch (error: any) {
      console.error('Failed to close clinic:', error);
      toast.error(error.message || 'There was an error. Please try again later.');
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  // Query for attendance history
  const attendanceHistoryQuery = computed(() => ({
    type: 'opening',
    organization: get(activeOrganization)?.id,
    $sort: { startAt: -1 },
    $populate: {
      startedBy: {
        service: 'personal-details',
        localKey: 'startedBy',
      },
      endedBy: {
        service: 'personal-details',
        localKey: 'endedBy',
      },
    },
    $or: [{ tags: get(operationMode) }, { tags: null }],
  }));

  const {
    data: attendanceHistoryRaw,
    handleRefetch: refreshHistory,
    loading: isLoadingHistory,
  } = useServiceItems('clocks', attendanceHistoryQuery, null, null, {
    immediate: true,
    enabled: () => !!get(activeOrganization)?.id,
  });

  // Sanitize attendance history data to include populated fields
  const attendanceHistory = computed(() => {
    if (!attendanceHistoryRaw.value?.data) return { data: [], total: 0 };
    
    const sanitizedData = attendanceHistoryRaw.value.data.map((item: any) => {
      const populated = item.$populated || {};
      return {
        id: item.id,
        startAt: item.startAt,
        endAt: item.endAt,
        startedBy: populated.startedBy || null,
        endedBy: populated.endedBy || null,
        organization: item.organization,
        type: item.type,
      };
    });
    
    return {
      data: sanitizedData,
      total: attendanceHistoryRaw.value.total,
    };
  });

  return {
    // State
    isClinicOpen,
    currentClock,
    isLoading,
    isChecking,
    
    // Permissions
    canOpenClinic,
    canCloseClinic,
    
    // Actions
    openClinic,
    closeClinic,
    checkStatus,
    
    // History
    attendanceHistory,
    refreshHistory,
    isLoadingHistory,
  };
}