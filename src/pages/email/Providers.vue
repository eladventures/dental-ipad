<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useProviders } from '#/composables/email';
import { toDataTableProps } from '#/composables/query';

const props = toDataTableProps(useProviders());

const toEmailConfigString = v => {
  if (!v) return v;
  let str = '';
  if (v?.name) str += v.name;
  if (v?.name) str += ` <${v.email}>`;
  else str += v.email;
  return str;
};
props.fieldConfig = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      type: {
        type: 'text',
        input: {
          component: 'select',
          validate: 'required',
          options: [
            { value: 'postmark', label: 'Postmark' },
            // { value: 'sendgrid', label: 'Sendgrid' },
          ],
        },
      },
      defaultFrom: {
        type: 'object',
        properties: {
          email: {
            type: 'email',
            label: 'Default From (email)',
            input: {
              validate: 'required',
            },
          },
          name: {
            type: 'text',
            label: 'Default From (name)',
            input: {
              validate: 'required',
            },
          },
        },
        render: toEmailConfigString,
      },
      defaultReplyTo: {
        type: 'object',
        properties: {
          email: {
            type: 'email',
            label: 'Default Reply To (email)',
          },
          name: {
            type: 'text',
            label: 'Default Reply To (name)',
          },
        },
        render: toEmailConfigString,
      },
      defaultTo: {
        type: 'object',
        properties: {
          email: {
            type: 'email',
            label: 'Default To (email)',
          },
          name: {
            type: 'text',
            label: 'Default To (name)',
          },
        },
        render: toEmailConfigString,
      },
      postmark: {
        type: 'object',
        properties: {
          key: {
            type: 'password',
            label: 'Postmark Key',
            input: {
              validate: 'required',
            },
          },
        },
      },
      // sendgrid: {
      //   type: 'object',
      //   properties: {
      //     key: {
      //       type: 'password',
      //       label: 'Sendgrid Key',
      //       input: {
      //         validate: 'required',
      //       },
      //     },
      //   },
      // },
    },
  },
};
props.visibleColumns = ['type', 'defaultFrom', 'defaultReplyTo', 'defaultTo'];
props.fieldClasses = {
  'defaultTo.email': 'md:col-span-6',
  'defaultTo.name': 'md:col-span-6',
  'defaultFrom.email': 'md:col-span-6',
  'defaultFrom.name': 'md:col-span-6',
  'defaultReplyTo.email': 'md:col-span-6',
  'defaultReplyTo.name': 'md:col-span-6',
};
props.createFormProps = {
  fieldClasses: props.fieldClasses,
};
props.editFormProps = {
  fieldClasses: props.fieldClasses,
};
</script>

<template>
  <Page
    title="Email Providers"
    subtitle="Configure email providers and their settings"
    description="Comprehensive email integration management system - set up communication channels for patient notifications, configure email service providers, establish sender identities, manage reply-to addresses, customize email templates, establish secure delivery credentials, track message deliverability, and ensure reliable communication between your healthcare facility and patients or partners"
  >
    <DataTable
      v-bind="props"
      create-dialog-class="min-w-3xl"
      create-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
