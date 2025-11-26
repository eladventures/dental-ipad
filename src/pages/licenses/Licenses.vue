<script setup lang="ts">
import logoUrl from '#/assets/images/logo.svg';
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, useSdk, openUrl  } from '@lfh/sdk/core';
import { useLicensesListProps as useList } from '@lfh/sdk/licenses';
import { LicenseDetails, LicenseForm, SubscriptionProducts  } from '@lfh/ui/components/licenses';
import { Badge } from '@lfh/ui/components/ui/badge';
import { Trash, CheckCheck, LogOut } from 'lucide-vue-next';
import { toast } from '@lfh/ui/components/data/toast';
import { confirm, prompt } from '@lfh/ui/components/data/alert';
import { toFieldConfigOptions } from '#/composables/utils';
import { useLicenses, useLicense, useProducts } from '#/composables/licenses';
import { useMemberOrganizations } from '#/composables/organizations';
import { useRouter } from 'vue-router';
import { Button } from '@lfh/ui/components/ui/button';
import { useCurrentUser, useAuth } from '@lfh/sdk/auth';
import { Dialog, DialogContent } from '@lfh/ui/components/ui/dialog';
import { ref, onMounted, computed } from 'vue';
import { useAppMeta } from '#/composables/app';

const { links: appLinks } = useAppMeta();

const initProps = defineProps<{
  status: string;
}>();

const sdk = useSdk();
const successUrl = new URL(appLinks.value.checkoutRedirectUrl);
successUrl.searchParams.append('status', 'succeeded');
const cancelUrl = new URL(appLinks.value.checkoutRedirectUrl);
cancelUrl.searchParams.append('status', 'failed');
const props = useService(
  useList({
    sdk,
    successUrl: successUrl.href,
    cancelUrl: cancelUrl.href,
  }),
);

const licenseStatusOptionsMap: any = {
  inactive: {
    label: 'Inactive',
    labelClass: 'text-secondary',
    badgeClass: 'bg-secondary',
  },
  active: {
    label: 'Active',
    labelClass: 'text-success',
    badgeClass: 'bg-success',
  },
  expired: {
    label: 'Expired',
    labelClass: 'text-danger',
    badgeClass: 'bg-danger',
  },
  suspended: {
    label: 'Suspended',
    labelClass: 'text-warning',
    badgeClass: 'bg-warning',
  },
};
const getStatusVariant = (status: string) => {
  switch (status) {
    case 'active':
    case 'trialing':
      return 'default';
    case 'expired':
    case 'suspended':
      return 'destructive';
    case 'inactive':
      return 'outline';
    default:
      return 'secondary';
  }
};

const pollLicense = ref(null);
const { data: pollLicenseData, handleRefetch: refetchPolledLicense } = useLicense(
  computed(() => pollLicense.value?.id),
  { sdk },
);
const handlePollLicenseStatus = async (item: any, opts?: any) => {
  pollLicense.value = item;
  opts = Object.assign(
    {
      interval: 500,
    },
    opts,
  );
  const checkStatus = async () => {
    await refetchPolledLicense();
    if (pollLicenseData.value?.status !== 'active') {
      throw new Error('License is not yet active');
    }
  };
  const checkStatusLoop = () =>
    checkStatus()
      .then(() => {
        pollLicense.value = null;
        toast.success('License is active');
        handleResync();
      })
      .catch(error => {
        console.error(error);
        setTimeout(checkStatusLoop, opts.interval);
      });
  checkStatusLoop();
};
const router = useRouter();
const { signinWithEmail, signout } = useAuth(sdk);
const currentUser = useCurrentUser();

const handleLogout = async () => {
  try {
    await signout();
    toast.success('Logged out successfully');
    await router.push({ path: '/' });
  } catch (error) {
    console.error('Failed to logout', error);
    toast.error('Failed to logout');
  }
};

const handleResync = async () => {
  const email = currentUser.value?.email;
  const password = await prompt({
    title: 'Authenticate to Resync License',
    message:
      'Resyncing will update your license information across all systems. For security purposes, please confirm your password to continue.',
    fieldConfig: {
      input: {
        component: 'input',
        props: {
          type: 'password',
          placeholder: 'Enter your password',
        },
      },
    },
  });
  if (!password) return;
  try {
    await signinWithEmail(email, password);
    toast.success('License resynced.');
    await router.replace({ name: 'app' });
  } catch (error) {
    console.error('Failed to resync license', error);
    toast.error(`Failed to resync license. ${error.message}`);
  }
};
const handleCheckout = async item => {
  try {
    const checkout = await props.ds.checkout?.(item);
    if (!checkout?.url) return;
    const checkoutUrl = new URL(checkout.url);
    await openUrl(checkoutUrl.toString());
    // open polling to check for license status
    await handlePollLicenseStatus(item);
  } catch (error) {
    console.error(error);
    toast.error('Failed to checkout license');
  }
};
props.actions.push({
  name: 'checkout',
  priority: 'primary',
  icon: CheckCheck,
  scope: 'item',
  visible: item => item.invoice && item.invoice.status !== 'paid',
  handler: handleCheckout,
});
props.actions.push({
  name: 'revoke',
  priority: 'danger',
  icon: Trash,
  scope: 'item',
  visible: item => item.claim,
  handler: async item => {
    try {
      const confirmed = await confirm('Are you sure you want to revoke this license claim?');
      if (!confirmed) return;
      await props.ds.revoke?.(item);
    } catch (error) {
      console.error(error);
      toast.error('Failed to revoke license');
    }
  },
});

const productQuery = {
  // tags: ['apps/parmago'],
};
const products = toFieldConfigOptions(useProducts(productQuery, { sdk }));

const organizationQuery = {
  type: 'facility',
};
const organizations = toFieldConfigOptions(useMemberOrganizations(organizationQuery));

const { handleCreate } = useLicenses(undefined, { sdk, enabled: () => false });
props.onCreate = data =>
  handleCreate(data)
    .then(item =>
      handleCheckout({
        ...item,
        invoice: item.invoice || { id: item.billingInvoice },
      }),
    )
    .catch(error => {
      console.error(error);
      toast.error('Failed to create license');
    });

const welcomeDialog = ref(false);
const hasItems = computed(() => props.items.length > 0);

const { data: productsPaginated } = useProducts(productQuery, { sdk });
const productsList = computed(() => productsPaginated.value?.data || []);

const { data: organizationData } = useMemberOrganizations(organizationQuery, { sdk });
const organizationsList = computed(() => organizationData.value?.data || []);

onMounted(async () => {
  if (initProps.status === 'succeeded') {
    await handleResync();
    return;
  }
  if (!hasItems.value) {
    welcomeDialog.value = true;
  }
});

const handleSelectProduct = (data: any) => {
  props.onCreate({
    product: data.product,
    organization: data.organization,
  });
};
</script>

<template>
  <Page hide-back title="Licenses" subtitle="Manage your licenses and billing information">
    <template #top-right>
      <div class="flex space-x-2">
        <Button @click="handleResync()"> Resync </Button>
        <Button variant="outline" @click="handleLogout()">
          <LogOut class="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </template>

    <DataTable
      v-if="hasItems"
      v-bind="props"
      create-action
      view-action
      view-title="View License Details"
      view-description="View the details of the selected license"
      view-dialog-class="min-w-[800px]"
      action-on-item-click="view"
    >
      <template #view-form="{ item }">
        <LicenseDetails :license="item" />
      </template>
      <template #create-form="{ containerClass, submit }">
        <LicenseForm
          :container-class="containerClass"
          :products="products"
          :organizations="organizations"
          @submit="submit"
        />
      </template>
      <template #cell-status="{ value }">
        <Badge :variant="getStatusVariant(value)">
          {{ licenseStatusOptionsMap[value].label }}
        </Badge>
      </template>
    </DataTable>

    <template v-if="!hasItems">
      <div class="flex flex-col h-full">
        <SubscriptionProducts
          :products="productsList"
          :organizations="organizationsList"
          @checkout="handleSelectProduct"
        />
      </div>
    </template>

    <Dialog v-model:open="welcomeDialog">
      <DialogContent class="max-w-sm p-12">
        <div class="text-center">
          <img :src="logoUrl" class="w-[150px] mx-auto mb-10" />
          <h2 class="text-2xl font-bold mb-4">Welcome to ParmaGO! 🎉</h2>
          <p class="mb-2 text-gray-600">
            Your offline-first, smart, and secure pharmacy management system!
          </p>
          <p class="mb-6 text-gray-600">Ready... Set... ParmaGO!</p>
          <Button class="w-full" @click="welcomeDialog = false"> LET'S GO! 🚦 </Button>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog :open="pollLicense">
      <DialogContent class="max-w-3xl">
        <div class="text-center">
          <img :src="logoUrl" class="w-[150px] mx-auto mb-10" />
          <h2 class="text-2xl font-bold mb-4">Waiting for your license to activate...</h2>
          <p class="mb-2 text-gray-600">
            A separate window will open to complete the activation process.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  </Page>
</template>
