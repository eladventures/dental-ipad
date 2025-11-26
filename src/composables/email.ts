import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { toDateIso8601, fromRawData } from './utils';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { fromRawPerson } from './person';
import { useSdk } from '@lfh/sdk/core';

export function fromRawEmail(data: any) {
  const obj = fromRawData(
    [
      ['id'],
      ['status'],
      ['statusMessages'],
      ['owner'],
      ['subject'],
      ['text'],
      ['html'],
      ['createdAt', undefined, toDateIso8601],
      ['sendAt', undefined, toDateIso8601],
      ['deliveredAt', undefined, toDateIso8601],
      ['tags'],
      [
        'attachments',
        undefined,
        v => v?.map(a => fromRawData([['type', 'contentType'], ['url']], a)),
      ],
    ],
    data,
  );
  return obj;
}

export function toRawEmail(data: any) {
  const obj = fromRawData(
    [
      ['owner'],
      ['to'],
      ['subject'],
      ['html', undefined, v => v || undefined],
      ['text', undefined, v => v || undefined],
      ['pdfPassword'],
      [
        'attachments',
        undefined,
        v => v?.map(a => fromRawData([['contentType', 'type'], ['url']], a)),
      ],
      ['tags'],
    ],
    data,
  );
  return obj;
}

export function useEmails(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: toRawEmail,
    },
    opts,
  );
  opts.parseUpdate ||= opts.parseCreate;
  const activeOrganization = useActiveOrganization();
  const { select: selectFn, parseCreate: parseCreateFn } = opts;
  opts.select = data => selectFn(fromRawEmail(data));
  opts.parseCreate = data => {
    const obj = parseCreateFn(data);
    obj.owner = activeOrganization.value?.id;
    return obj;
  };
  const sdk = useSdk();
  opts.handleCreate = async data => {
    // process attachments
    if (data.attachments?.length) {
      data.attachments = await Promise.all(
        data.attachments.map(async attachment => {
          if (attachment.contentType !== 'application/pdf') return attachment;
          if (!attachment.url || typeof attachment.url !== 'string') return attachment;
          if (attachment.url.startsWith('http')) return attachment;
          const dataUri = attachment.url.startsWith('data:text/html;base64,')
            ? attachment.url
            : `data:text/html;base64,${window.btoa(unescape(encodeURIComponent(attachment.url)))}`;

          const file = await sdk.create('storage/files', {
            contentDataUri: dataUri,
            convertToPDF: true,
            encryptPDF: data.pdfPassword || undefined,
          });
          return {
            file: file.id,
            contentType: 'application/pdf',
            url: file.url,
          };
        }),
      );
    }
    delete data.pdfPassword;
    return sdk.create('email/emails', data);
  };
  const internalFilter = computed(() => ({
    ...get(filter),
    $sort: { createdAt: -1 },
  }));
  return useServiceItems('email/emails', internalFilter, opts?.pagination, opts?.search, opts);
}

export function fromRawProvider(data: any) {
  const obj = fromRawData(
    [
      ['id'],
      ['createdAt', undefined, toDateIso8601],
      ['createdBy', undefined, fromRawPerson],
      ['type'],
      ['defaultTo.email', undefined, v => v || undefined],
      ['defaultTo.name', undefined, v => v || undefined],
      ['defaultFrom.email', undefined, v => v || undefined],
      ['defaultFrom.name', undefined, v => v || undefined],
      ['defaultReplyTo.email', undefined, v => v || undefined],
      ['defaultReplyTo.name', undefined, v => v || undefined],
    ],
    data,
  );
  return obj;
}

export function toRawProvider(data: any) {
  const obj = fromRawData(
    [
      ['type'],
      ['defaultTo.email', undefined, v => v || undefined],
      ['defaultTo.name', undefined, v => v || undefined],
      ['defaultFrom.email', undefined, v => v || undefined],
      ['defaultFrom.name', undefined, v => v || undefined],
      ['defaultReplyTo.email', undefined, v => v || undefined],
      ['defaultReplyTo.name', undefined, v => v || undefined],
      ['config.sendgrid.key', 'sendgrid.key', v => v || undefined],
      ['config.postmark.key', 'postmark.key', v => v || undefined],
    ],
    data,
  );
  return obj;
}

export function useProviders(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: toRawProvider,
    },
    opts,
  );
  opts.parseUpdate ||= opts.parseCreate;
  const activeOrganization = useActiveOrganization();
  const { select: selectFn, parseCreate: parseCreateFn } = opts;
  opts.parseCreate = data => {
    console.log('parseCreate.1', data);
    const obj = parseCreateFn(data);
    console.log('parseCreate.2', obj);
    obj.owner = activeOrganization.value?.id;
    console.log('parseCreate.3', obj);
    return obj;
  };
  opts.select = data => selectFn(fromRawProvider(data));
  const internalFilter = computed(() => ({
    ...get(filter),
    $sort: { createdAt: -1 },
    owner: activeOrganization.value?.id,
  }));
  return useServiceItems('email/providers', internalFilter, opts?.pagination, opts?.search, opts);
}
