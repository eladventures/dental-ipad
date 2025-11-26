import { computed } from 'vue';
import { useServiceItem } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';

export function usePaymentProvider(opts?: any) {
  opts = Object.assign(
    {
      select: (v: any) => v,
      parse: (v: any) => v,
      toastUpdateSuccess: 'Print header updated successfully',
      toastUpdateError: 'Failed to update print header',
    },
    opts,
  );
  const { select: selectFn, parse: parseFn } = opts;
  opts.select = (data: any) =>
    selectFn({
      id: data?.id,
      template: data?.mf_printHeaderTemplate?.template,
      image: data?.mf_printHeaderTemplate?.picURL,
    });
  opts.parse = (data: any) => {
    console.log('parse.1', data);
    data = parseFn(data);
    console.log('parsed.1', data);
    const payload: any = {};
    if (data?.template) {
      payload.mf_printHeaderTemplate ||= {};
      payload.mf_printHeaderTemplate.template = data!.template;
    }
    if (data?.image) {
      payload.mf_printHeaderTemplate ||= {};
      payload.mf_printHeaderTemplate.picURL = data!.image;
    }
    console.log('parsed.2', payload);
    return payload;
  };

  const activeOrganization = useActiveOrganization();
  const filter = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', filter, opts);
}
