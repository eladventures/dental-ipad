import { useSdk } from '@lfh/sdk/core';
import { useServiceItem } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';

export * from './emr.records';
export * from './emr.patients';
export * from './emr.encounters';

export function useConfig(opts?: any) {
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
      showOwnRecords: data?.configEMR?.showOwnRecords,
    });
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    data = {
      configEMR: {
        showOwnRecords: data?.showOwnRecords,
      },
    };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}

export function useFormConfig(opts?: any) {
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
      enableAllFormsAvailable: !data?.configEMR?.useAccountOwnedFormTemplates,
    });
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    data = {
      configEMR: {
        useAccountOwnedFormTemplates: !data?.enableAllFormsAvailable,
      },
    };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}

export function usePatientConfig(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;

  const sdk = useSdk();
  const activeOrganization = useActiveOrganization();
  opts.handleGet = async () => {
    const ctrs = await sdk
      .list('counters', {
        organization: activeOrganization.value?.id,
        type: {
          $in: ['online-mode-patient-external-id', 'syncbase-mode-patient-external-id'],
        },
      })
      .then(r => r.data);
    return {
      sequentialPatientIdForOnlineMode: ctrs.some(
        ctr => ctr.type === 'online-mode-patient-external-id',
      ),
      sequentialPatientIdForOfflineMode: ctrs.some(
        ctr => ctr.type === 'syncbase-mode-patient-external-id',
      ),
    };
  };
  opts.select = data =>
    selectFn({
      sequentialPatientIdForOnlineMode: data?.sequentialPatientIdForOnlineMode,
      sequentialPatientIdForOfflineMode: data?.sequentialPatientIdForOfflineMode,
    });

  opts.handleUpdate = async (item, payload) => {
    console.log('handleUpdate', {
      item,
      payload,
    });
    if (
      payload?.sequentialPatientIdForOnlineMode === true &&
      item.sequentialPatientIdForOnlineMode !== payload?.sequentialPatientIdForOnlineMode
    ) {
      await sdk.create('counters', {
        organization: activeOrganization.value?.id,
        type: 'online-mode-patient-external-id',
        name: 'Online Mode Sequential Patient External ID Counter',
        valueFormat: '{value:padding=16.0}',
      });
    }
    if (
      payload?.sequentialPatientIdForOnlineMode === false &&
      item.sequentialPatientIdForOnlineMode !== payload?.sequentialPatientIdForOnlineMode
    ) {
      await sdk.delete('counters', {
        organization: activeOrganization.value?.id,
        type: 'online-mode-patient-external-id',
      });
    }
    if (
      payload?.sequentialPatientIdForOfflineMode === true &&
      item.sequentialPatientIdForOfflineMode !== payload?.sequentialPatientIdForOfflineMode
    ) {
      await sdk.create('counters', {
        organization: activeOrganization.value?.id,
        type: 'syncbase-mode-patient-external-id',
        name: 'Syncbase Mode Sequential Patient External ID Counter',
        valueFormat: 'S{value:padding=16.0}',
      });
    }
    if (
      payload?.sequentialPatientIdForOfflineMode === false &&
      item.sequentialPatientIdForOfflineMode !== payload?.sequentialPatientIdForOfflineMode
    ) {
      await sdk.delete('counters', {
        organization: activeOrganization.value?.id,
        type: 'syncbase-mode-patient-external-id',
      });
    }
  };
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    data = {
      sequentialPatientIdForOnlineMode: !!data?.sequentialPatientIdForOnlineMode,
      sequentialPatientIdForOfflineMode: !!data?.sequentialPatientIdForOfflineMode,
    };
    return data;
  };

  const filter = computed(() => ({
    organization: activeOrganization.value?.id,
  }));
  return useServiceItem('counters', filter, opts);
}
