import type { MaybeRef } from 'vue';
import { computed, ref, toRaw } from 'vue';
import { useSdk } from '@lfh/sdk/core';
import { useQueryClient, useQuery, keepPreviousData, useMutation } from '@tanstack/vue-query';
import { get } from '@vueuse/core';
import { toast } from '@lfh/ui/components/data/toast';

export interface FieldConfig<T> {
  name: string;
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'date' | 'datetime' | 'time';
  // for type == 'object'
  properties?: Record<string, FieldConfig<T>>;
  // for type == 'array'
  items?: FieldConfig<T>;
  select?: (v: any, obj: any) => any;
  parse?: (v: any, obj: any) => any;
}

export function useInvalidateCache() {
  const qc = useQueryClient();
  return (queryKey?: any) => {
    if (!queryKey) return;
    return qc.invalidateQueries({ queryKey });
  };
}

export function useServiceItem<T>(service: string, filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      staleTime: 1000 * 60 * 5,
      itemId: 'id',
      enabled: v => !!v,
      project: v => v,
      select: v => v,
      parse: v => v,
    },
    opts,
  );
  opts.parseCreate ||= opts.parse;
  opts.handleCreate ||= payload => sdk.create(service, payload);
  opts.parseUpdate ||= opts.parseCreate;
  opts.handleUpdate ||= (item, payload) => {
    const id = item?.[opts.itemId];
    if (!id) return null;
    return sdk.patch(service, id, payload);
  };
  opts.handleDelete ||= item => {
    const id = get(item)?.[opts.itemId];
    if (!id) return null;
    return sdk.delete(service, id);
  };
  opts.handleGet ||= query => {
    if (!query) return null;
    let servicePath = service;
    let params = query;
    if (query.id) {
      servicePath = `${service}/${query.id}`;
      const { id, ...rest } = query;
      params = rest;
    }
    return sdk.get(servicePath, params);
  };
  opts.toastCreate ??= opts.toastActions;
  opts.toastCreateSuccess ??= opts.toastCreate;
  opts.toastCreateError ??= opts.toastCreate;
  if (opts.toastCreateSuccess === true) opts.toastCreateSuccess = 'Created successfully';
  if (opts.toastCreateError === true) opts.toastCreateError = 'Failed to create';
  opts.toastUpdate ??= opts.toastActions;
  opts.toastUpdateSuccess ??= opts.toastUpdate;
  opts.toastUpdateError ??= opts.toastUpdate;
  if (opts.toastUpdateSuccess === true) opts.toastUpdateSuccess = 'Updated successfully';
  if (opts.toastUpdateError === true) opts.toastUpdateError = 'Failed to update';
  opts.toastDelete ??= opts.toastActions;
  opts.toastDeleteSuccess ??= opts.toastDelete;
  opts.toastDeleteError ??= opts.toastDelete;
  if (opts.toastDeleteSuccess === true) opts.toastDeleteSuccess = 'Deleted successfully';
  if (opts.toastDeleteError === true) opts.toastDeleteError = 'Failed to delete';

  const qc = useQueryClient();
  const sdk = opts.sdk || useSdk();
  const enabled = computed(() => !!opts.enabled(get(filter)));
  const qkey = [service, filter];

  // query
  const {
    refetch,
    // gives information about the queryFn: Is it running or not?
    // 'fetching' (even in background), 'paused', 'idle' (not doing anything)
    fetchStatus,
    // gives information about the data: Do we have any or not?
    // 'pending', 'error', 'success'
    status,
    // will only be true if the query is currently fetching for the first time.
    // derived from: fetchStatus == 'fetching' && status == 'pending'
    isLoading: loading,
    error, // the error (if status is 'error')
    data, // the data (if status is 'success' | 'pending')
  } = useQuery({
    // query key
    queryKey: qkey,
    // 5mins TTL
    staleTime: opts.staleTime,
    // fetch only if there is a current user
    enabled,
    // project data
    select: opts.project,
    // fetch data
    queryFn: async ({ queryKey }) => {
      const [, filter] = queryKey;
      const res = await opts.handleGet(get(filter));
      return res || null;
    },
  });
  const dataSelected = computed(() => (get(data) == null ? null : opts.select(get(data))));
  const invalidateCache = async (queryKey = qkey) => {
    const res = qc.invalidateQueries({ queryKey });
    if (opts.invalidateRootService) {
      await qc.invalidateQueries({ queryKey: [service] });
    }
    return res;
  };
  const handleRefetch = () => refetch();

  // create
  const { mutate: create, mutateAsync: createAsync } = useMutation({
    onMutate: async data => {
      // cancel any outgoing refetches
      await qc.cancelQueries({ queryKey: qkey });
    },
    onError: (error, variables, context) => {
      if (opts?.toastCreateError) toast.error(opts.toastCreateError);
    },
    onSuccess: async (data, variables, context) => {
      // invalidate current cache
      await invalidateCache();
      if (opts?.toastCreateSuccess) toast.success(opts.toastCreateSuccess);
    },
    // onSettled: async () => {
    //   // Equivalent of finally
    // },
    mutationFn: data => {
      data = opts.parseCreate(data);
      return opts.handleCreate(data);
    },
  });
  const handleCreate = data => createAsync(data);

  // update
  const { mutate: update, mutateAsync: updateAsync } = useMutation({
    onMutate: async data => {
      // cancel any outgoing refetches
      await qc.cancelQueries({ queryKey: qkey });
    },
    onError: (error, variables, context) => {
      if (opts?.toastUpdateError) toast.error(opts.toastUpdateError);
    },
    onSuccess: async (data, variables, context) => {
      // invalidate current cache
      await invalidateCache();
      if (opts?.toastUpdateSuccess) toast.success(opts.toastUpdateSuccess);
    },
    // onSettled: async () => {
    //   // Equivalent of finally
    // },
    mutationFn: payload => {
      payload = opts.parseUpdate(payload, get(data));
      return opts.handleUpdate(get(data), payload);
    },
  });
  const handleUpdate = data => updateAsync(data);

  // save
  const save = (...args) => (get(data) ? updateAsync(...args) : createAsync(...args));
  const saveAsync = data => save(data);
  const handleSave = data => save(data);

  // delete
  const { mutate: del, mutateAsync: delAsync } = useMutation({
    onMutate: async data => {
      // cancel any outgoing refetches
      await qc.cancelQueries({ queryKey: qkey });
    },
    onError: (error, variables, context) => {
      if (opts?.toastDeleteError) toast.error(opts.toastDeleteError);
    },
    onSuccess: async (data, variables, context) => {
      // invalidate current cache
      await invalidateCache();
      if (opts?.toastDeleteSuccess) toast.success(opts.toastDeleteSuccess);
    },
    // onSettled: async () => {
    //   // Equivalent of finally
    // },
    mutationFn: () => {
      return opts.handleDelete(get(data));
    },
  });
  const handleDelete = async () => delAsync();

  return {
    fetchStatus,
    status,
    loading,
    error,
    dataInternal: data,
    data: dataSelected,
    invalidateCache,
    handleRefetch,
    create,
    createAsync,
    handleCreate,
    update,
    updateAsync,
    handleUpdate,
    save,
    saveAsync,
    handleSave,
    del,
    delAsync,
    handleDelete,
  };
}

export interface Filter {
  [key: string]: any;
}

export interface Pagination {
  page: number;
  pageSize: number;
}

export function useServiceItems(
  service: string,
  filter?: MaybeRef<Filter>,
  search?: MaybeRef<string>,
  pagination?: MaybeRef<Pagination>,
  opts?: any,
) {
  opts = Object.assign(
    {
      staleTime: 1000 * 60 * 5,
       
      searchMapper: (search: string, query: Record<string, any>) => {
        if (search) query = { ...query, $search: search };
        return query;
      },
      queryMapper: (query: Record<string, any>) => query,
      itemId: 'id',
      enabled: v => !!v,
      project: v => v,
      select: v => v,
      parse: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => {
    try {
      return selectFn(data);
    } catch (error) {
      console.error(`Failed to parse ${service} data`, error, data);
      return null;
    }
  };
  opts.handleList ||= query => sdk.list(service, query);
  opts.parseCreate ||= opts.parse;
  opts.handleCreate ||= payload => sdk.create(service, payload);
  opts.parseUpdate ||= opts.parseCreate;
  opts.handleUpdate ||= (item, payload) => {
    const id = item?.[opts.itemId];
    if (!id) return null;
    return sdk.patch(service, id, payload);
  };
  opts.handleDelete = item => {
    const id = get(item)?.[opts.itemId];
    if (!id) return null;
    return sdk.delete(service, id);
  };
  opts.toastCreate ??= opts.toastActions;
  opts.toastCreateSuccess ??= opts.toastCreate;
  opts.toastCreateError ??= opts.toastCreate;
  if (opts.toastCreateSuccess === true) opts.toastCreateSuccess = 'Created successfully';
  if (opts.toastCreateError === true) opts.toastCreateError = 'Failed to create';
  opts.toastUpdate ??= opts.toastActions;
  opts.toastUpdateSuccess ??= opts.toastUpdate;
  opts.toastUpdateError ??= opts.toastUpdate;
  if (opts.toastUpdateSuccess === true) opts.toastUpdateSuccess = 'Updated successfully';
  if (opts.toastUpdateError === true) opts.toastUpdateError = 'Failed to update';
  opts.toastDelete ??= opts.toastActions;
  opts.toastDeleteSuccess ??= opts.toastDelete;
  opts.toastDeleteError ??= opts.toastDelete;
  if (opts.toastDeleteSuccess === true) opts.toastDeleteSuccess = 'Deleted successfully';
  if (opts.toastDeleteError === true) opts.toastDeleteError = 'Failed to delete';

  const qc = useQueryClient();
  const enabled = computed(() => !!opts.enabled(get(filter)));
  const searchInternal = ref(search || '');
  const filterInternal = ref(filter || {});
  const paginationInternal = ref({
    page: get(pagination)?.page || 1,
    pageSize: get(pagination)?.pageSize || 10,
  });
  const query = computed(() => {
    // main query
    let q = { ...filterInternal.value } as Record<string, any>;
    q = opts.queryMapper(q) ?? q;

    // search string
    q = opts.searchMapper(searchInternal.value, q) ?? q;

    // pagination
    q.$page = paginationInternal.value.page;
    q.$limit = paginationInternal.value.pageSize;

    return q;
  });
  const sdk = opts.sdk || useSdk();
  const qkey = [service, filterInternal, searchInternal, paginationInternal];

  // query
  const {
    refetch,
    // gives information about the queryFn: Is it running or not?
    // 'fetching' (even in background), 'paused', 'idle' (not doing anything)
    fetchStatus,
    // gives information about the data: Do we have any or not?
    // 'pending', 'error', 'success'
    status,
    // will only be true if the query is currently fetching for the first time.
    // derived from: fetchStatus == 'fetching' && status == 'pending'
    isLoading: loading,
    error, // the error (if status is 'error')
    data, // the data (if status is 'success' | 'pending')
  } = useQuery({
    placeholderData: keepPreviousData,
    // query key
    queryKey: qkey,
    // 5mins TTL
    staleTime: opts.staleTime,
    // fetch only if there is a current user
    enabled,
    // project data
    select: data => {
      data.data = data.data?.map(opts.project) || [];
      return data;
    },
    // fetch data
    queryFn: async () => {
      const res = await opts.handleList(toRaw(query.value));
      return {
        total: res.total,
        data: res.data,
      };
    },
  });
  const dataSelected = computed(() => ({
    ...get(data),
    data: get(data)?.data?.map(opts.select) || [],
  }));
  const invalidateCache = async (queryKey = qkey) => {
    const res = qc.invalidateQueries({ queryKey });
    if (opts.invalidateRootService) {
      await qc.invalidateQueries({ queryKey: [service] });
    }
    return res;
  };
  const handleRefetch = () => refetch();

  // create
  const { mutate: create, mutateAsync: createAsync } = useMutation({
    onMutate: async data => {
      // cancel any outgoing refetches
      await qc.cancelQueries({ queryKey: qkey });
    },
    onError: (error, variables, context) => {
      if (opts?.toastCreateError) toast.error(opts.toastCreateError);
    },
    onSuccess: async (data, variables, context) => {
      // invalidate current cache
      await invalidateCache();
      if (opts?.toastCreateSuccess) toast.success(opts.toastCreateSuccess);
      await opts?.onCreated?.(data, {
        invalidateCache,
      });
    },
    // onSettled: async () => {
    //   // Equivalent of finally
    // },
    mutationFn: async data => {
      data = opts.parseCreate(data);
      return opts.handleCreate(data);
    },
  });
  const handleCreate = data => createAsync(data);

  // update
  const { mutate: update, mutateAsync: updateAsync } = useMutation({
    onMutate: async data => {
      // cancel any outgoing refetches
      await qc.cancelQueries({ queryKey: qkey });
    },
    onError: (error, variables, context) => {
      if (opts?.toastUpdateError) toast.error(opts.toastUpdateError);
    },
    onSuccess: async (data, variables, context) => {
      // invalidate current cache
      await invalidateCache();
      if (opts?.toastUpdateSuccess) toast.success(opts.toastUpdateSuccess);
      await opts?.onUpdated?.(data, {
        invalidateCache,
      });
    },
    // onSettled: async () => {
    //   // Equivalent of finally
    // },
    mutationFn: async args => {
      let { data, item } = args || {};
      data = opts.parseUpdate(data, item);
      return opts.handleUpdate(item, data);
    },
  });
  const handleUpdate = (item, data) => updateAsync({ item, data });

  // delete
  const { mutate: del, mutateAsync: delAsync } = useMutation({
    onMutate: async data => {
      // cancel any outgoing refetches
      await qc.cancelQueries({ queryKey: qkey });
    },
    onError: (error, variables, context) => {
      // Handle common deletion errors more gracefully
      if (error?.status === 404 || error?.message?.includes('not found')) {
        console.warn('Item already deleted or not found, treating as successful');
        // Still invalidate cache to ensure UI consistency
        invalidateCache();
        return;
      }
      
      if (opts?.toastDeleteError) toast.error(opts.toastDeleteError);
    },
    onSuccess: async (data, variables, context) => {
      // invalidate current cache
      await invalidateCache();
      if (opts?.toastDeleteSuccess) toast.success(opts.toastDeleteSuccess);
      await opts?.onDeleted?.(data, {
        invalidateCache,
      });
    },
    // onSettled: async () => {
    //   // Equivalent of finally
    // },
    mutationFn: async data => {
      try {
        return await opts.handleDelete(data);
      } catch (error) {
        // Handle 404 errors for deletions as success
        if (error?.status === 404 || error?.message?.includes('not found')) {
          console.warn('Item not found during deletion, treating as successful');
          return { success: true, message: 'Item already deleted' };
        }
        throw error;
      }
    },
  });
  const handleDelete = data => delAsync(data);

  return {
    filters: filterInternal,
    pagination: paginationInternal,
    search: searchInternal,
    fetchStatus,
    status,
    loading,
    error,
    dataInternal: data,
    data: dataSelected,
    invalidateCache,
    handleRefetch,
    create,
    createAsync,
    handleCreate,
    update,
    updateAsync,
    handleUpdate,
    del,
    delAsync,
    handleDelete,
  };
}

/**
 * Standalone create mutation for a service
 */
export function useServiceCreate(service: string, opts?: any) {
  const qc = useQueryClient();
  const sdk = opts?.sdk || useSdk();

  const mutation = useMutation({
    onError: (error, variables, context) => {
      console.error(`Failed to create ${service}:`, error);
    },
    onSuccess: async (data, variables, context) => {
      // Invalidate service cache
      await qc.invalidateQueries({ queryKey: [service] });
    },
    mutationFn: async (payload: any) => {
      return sdk.create(service, payload);
    },
  });

  return mutation;
}

/**
 * Standalone update mutation for a service
 */
export function useServiceUpdate(service: string, opts?: any) {
  const qc = useQueryClient();
  const sdk = opts?.sdk || useSdk();

  const mutation = useMutation({
    onError: (error, variables, context) => {
      console.error(`Failed to update ${service}:`, error);
    },
    onSuccess: async (data, variables, context) => {
      // Invalidate service cache
      await qc.invalidateQueries({ queryKey: [service] });
    },
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return sdk.patch(service, id, data);
    },
  });

  return mutation;
}

/**
 * Standalone delete mutation for a service
 */
export function useServiceDelete(service: string, opts?: any) {
  const qc = useQueryClient();
  const sdk = opts?.sdk || useSdk();

  const mutation = useMutation({
    onError: (error, variables, context) => {
      console.error(`Failed to delete ${service}:`, error);
    },
    onSuccess: async (data, variables, context) => {
      // Invalidate service cache
      await qc.invalidateQueries({ queryKey: [service] });
    },
    mutationFn: async (id: string) => {
      return sdk.delete(service, id);
    },
  });

  return mutation;
}

export function toDataTableProps(dataset?: any) {
  const {
    filters,
    pagination,
    search,
    status,
    loading,
    error,
    handleRefetch,
    data: dataPaginated,
    invalidateCache,
    handleCreate,
    handleUpdate,
    handleDelete,
  } = dataset;

  return {
    filters,
    pagination,
    search,
    status,
    loading,
    error,
    items: computed(() => dataPaginated.value.data || []),
    invalidateCache,
    onRefetch: handleRefetch,
    onRefresh: handleRefetch,
    onCreate: handleCreate,
    onEdit: handleUpdate,
    onDelete: handleDelete,
  };
}
