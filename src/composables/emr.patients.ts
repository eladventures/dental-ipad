import type { MaybeRef } from 'vue';
import { useServiceItem, useServiceItems, useInvalidateCache } from './query';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { fromRawPerson, toRawPerson } from './person';
import { useSdk } from '@lfh/sdk/core';
import { set as setValue } from 'lodash-es';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { fromRawData } from './utils';

// Note: Empty value handling has been moved to the SDK level
// The SDK's create and patch methods now automatically handle empty values (empty strings, null, undefined):
// - create: removes empty value fields completely from the payload
// - patch: converts empty values to $unset operations for MongoDB field removal

export function fromRawPatient(data: any) {
  const obj = fromRawPerson(data);
  if (data?.account)
    obj.account = fromRawData([['id', 'uid'], ['createdAt'], ['email']], data.account);
  return obj;
}

export function toRawPatient(data: any) {
  const personalDetails: any = toRawPerson(data);
  return {
    personalDetails,
  };
}

export function useArchivePatient() {
  const invalidateCache = useInvalidateCache();
  const sdk = useSdk();
  return async (patient: any) => {
    if (!patient.id) throw new Error('Patient id is required');
    await sdk.patch('medical-patients', patient.id, { archive: true });
    await invalidateCache(['personal-details']);
    await invalidateCache(['medical-patients']);
  };
}

export function useMergePatient() {
  const invalidateCache = useInvalidateCache();
  const sdk = useSdk();
  return async (patient: any, config: any) => {
    if (!patient.id) throw new Error('Patient id is required');
    if (!config?.patients?.length) throw new Error('Config patients is required');
    // calculate update
    const patchResolutionData = toRawPerson(
      config.resolutions?.reduce((acc, { field, value }) => {
        setValue(acc, field, value);
        return acc;
      }, {}),
    );
    console.log('Merging patient', patient, config, patchResolutionData);
    // merge patients
    for (const pxToMerge of config.patients) {
      await sdk.patch('medical-patients', patient.id, { merge: pxToMerge.id });
    }
    if (Object.keys(patchResolutionData || {}).length) {
      await sdk.patch('personal-details', patient.id, patchResolutionData);
    }
    await invalidateCache(['personal-details']);
    await invalidateCache(['medical-patients']);
  };
}

export function usePatient(filter?: MaybeRef<string>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawPatient(data));

  const sdk = useSdk();
  const ds: any = useServiceItem('personal-details', filter, opts);
  const { data } = ds;
  const archiveFn = useArchivePatient();
  const mergeFn = useMergePatient();
  ds.handleArchive = () => archiveFn(data.value);
  ds.handleMerge = async (config: any) => mergeFn(data.value, config);
  ds.generateQrCode = async (item = data.value) => {
    if (!item?.id) return;
    const res = await sdk.get(`medical-patients/${item.id}`, {
      $generateQRCode: true,
    });
    return res?.qrCode;
  };
  ds.addAccount = async creds => {
    if (!data.value?.id) return;
    if (data.value.account?.id) {
      throw new Error('Patient already has an account');
    }
    if (!creds?.email || !creds?.password) return;

    // Build payload with credentials and personal details
    const payload = {
      email: creds.email,
      password: creds.password,
      personalDetails: {
        picURL: data.value.avatar,
        name: data.value.name,
        dateOfBirth: data.value.dateOfBirth,
        bloodType: data.value.bloodType,
        mobileNo: data.value.contact?.phone,
        email: data.value.contact?.email,
      },
    };

    const acc = await sdk.create('accounts', payload);
    await sdk.patch('medical-patients', data.value.id, { account: acc.uid });
    await ds.invalidateCache();
  };
  return ds;
}

export function usePatients(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawPatient(data));
  opts.searchMapper = (search, query) => {
    if (search) {
      query.$search = {
        text: search,
      };
    }
    return query;
  };

  const activeOrganization = useActiveOrganization();
  opts.parseCreate = data => {
    data = toRawPatient(data);
    data.facility ||= activeOrganization.value?.parent || activeOrganization.value?.id;
    return data;
  };
  opts.onCreated = async (data, { invalidateCache }) => {
    await invalidateCache(['personal-details']);
    await invalidateCache(['medical-patients']);
  };

  const sdk = useSdk();
  opts.handleCreate = data => sdk.create('medical-patients', data);

  opts.parseUpdate = data => {
    data = toRawPatient(data);
    delete data.id;
    delete data.createdAt;
    delete data.createdBy;
    delete data.facility;
    if (data.personalDetails) {
      delete data.personalDetails.id;
      delete data.personalDetails.createdAt;
      delete data.personalDetails.createdBy;

      // Note: Empty string handling is now done at the SDK level
      // The SDK's patch method automatically converts empty strings to $unset operations
    }
    return data;
  };
  opts.handleUpdate = (item, data) => sdk.patch('personal-details', item.id, data.personalDetails);
  opts.onUpdated = async (data, { invalidateCache }) => {
    await invalidateCache(['personal-details']);
    await invalidateCache(['medical-patients']);
  };

  opts.onDeleted = async (data, { invalidateCache }) => {
    await invalidateCache(['personal-details']);
    await invalidateCache(['medical-patients']);
  };

  const filterInternal = computed(() => ({
    ...get(filter),
    facility: activeOrganization.value?.parent || activeOrganization.value?.id,
    type: 'medical-patients',
    px_archived: { $exists: false },
    px_removed: { $exists: false },
  }));
  return useServiceItems('personal-details', filterInternal, opts?.search, opts?.pagination, opts);
}
