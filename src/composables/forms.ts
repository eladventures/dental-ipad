import type { MaybeRef } from 'vue';
import { computed } from 'vue';
import { useServiceItems } from './query';
import { get } from '@vueuse/core';
import { fromRawData } from './utils';
import { groupBy } from 'lodash-es';

const RAW_TEMPLATE_ITEM_MAP = {
  identification: {
    component: 'text',
  },
  multiplechoice: {
    component: 'select',
  },
  trueorfalse: {
    component: 'select',
    options: [
      { value: true, label: 'True' },
      { value: false, label: 'False' },
    ],
  },
  checklist: {
    component: 'select',
  },
};

export function fromRawFormTemplate(data: any) {
  const obj: any = fromRawData(
    [['id'], ['type'], ['label', 'name'], ['description'], ['template'], ['items'], ['config']],
    data,
  );
  switch (obj.type) {
    case 'health-history': {
      obj.title = obj.label;
      delete obj.label;
      const items = data?.items || [];
      const itemsGroupedBySection = groupBy(items, 'set');
      obj.sections = Object.keys(itemsGroupedBySection).map(key => {
        return {
          title: key,
          items: itemsGroupedBySection[key],
        };
      });
      break;
    }
  }
  obj.templateOptions ||= {};
  obj.templateOptions.delimiter ||= { start: '{', end: '}' };
  obj.templateOptions.itemConfigs = Object.fromEntries(
    data?.items?.map(i => [
      i.question,
      {
        name: i.question,
        input: {
          ...(RAW_TEMPLATE_ITEM_MAP[i.type] || {
            component: 'text',
          }),
          options: i.choices?.map(value => ({ value, label: value })),
        },
      },
    ]) || [],
  );
  return obj;
}

export function useFormTemplates(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawFormTemplate(data));
  const filterInternal = computed(() => ({
    ...get(filter),
  }));
  opts.searchMapper = (search, query) => {
    if (search) {
      query.name = {
        $regex: `^${search}`,
        $options: 'i',
      };
    }
    return query;
  };
  return useServiceItems('form-templates', filterInternal, undefined, undefined, opts);
}
