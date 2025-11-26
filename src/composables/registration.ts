import { useServiceItem } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';
import { fromRawData } from '#/composables/utils';

 
export function useKioskMarquee(opts?: any) {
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
      enabled: !!data?.mf_kioskMarquee?.enabled,
      message: data?.mf_kioskMarquee?.message,
    });
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    data = {
      mf_kioskMarquee: {
        enabled: !!data?.enabled,
        message: data?.message,
      },
    };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}

export function fromRawPrivacyPolicy(data?: any) {
  return fromRawData([['id'], ['language'], ['title'], ['acceptButtonText'], ['text']], data);
}

 
export function usePrivacyPolicies(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data =>
    selectFn({
      policies: data?.mf_kioskMessages?.map(fromRawPrivacyPolicy) || [],
    });

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}

 
export function useKioskFollowupFields(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(data?.mf_kioskFollowUpFields || {});
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    data = {
      mf_kioskFollowUpFields: Object.fromEntries(
        Object.entries(data).map(([key, conf]) => [
          key,
          {
            enabled: !!conf?.enabled,
            required: !!conf?.required,
          },
        ]),
      ),
    };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}

 
export function useKioskNewPatientFields(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(data?.mf_kioskFields || {});
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    data = {
      mf_kioskFields: Object.fromEntries(
        Object.entries(data).map(([key, conf]) => [
          key,
          {
            enabled: !!conf?.enabled,
            required: !!conf?.required,
          },
        ]),
      ),
    };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}

 
export function useKioskHmoWorkflow(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
    },
    opts,
  );
  opts.parseUpdate ||= opts.parseCreate;

  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => {
    const dataorig = data;
    data = {
      enabled: !!dataorig?.configKiosk?.insuranceWorkflow,
    };
    if (dataorig.configInsurer?.insurer) {
      data.insurer = {
        id: dataorig.configInsurer.insurer,
        name: dataorig.configInsurer.insurerName,
      };
    }
    return selectFn(data);
  };
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    data = {
      configKiosk: {
        insuranceWorkflow: !!data?.enabled,
      },
      ...(data?.insurer?.id && {
        configInsurer: {
          insurer: data?.insurer?.id,
          insurerName: data?.insurer?.name,
        },
      }),
    };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}

 
export function usePatientInfoFields(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(data?.mf_patientFields || {});
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    data = {
      mf_patientFields: Object.fromEntries(
        Object.entries(data).map(([key, conf]) => [
          key,
          {
            enabled: !!conf?.enabled,
            required: !!conf?.required,
          },
        ]),
      ),
    };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}
