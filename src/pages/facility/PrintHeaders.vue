<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { PrintHeaderItemCard } from '@lfh/ui/components/organization/print-header';
import { usePaymentProvider } from '#/composables/printing';
import { useActiveOrganization } from '@lfh/sdk/organizations';

const activeOrganization = useActiveOrganization();
const { data, handleSave } = usePaymentProvider();
const onSelectTemplate = (id: string) =>
  handleSave({
    template: id,
  });
const onUploadImage = async (file?: any) => {
  if (!file?.base64) return;
  await handleSave({
    image: file.base64,
  });
};
</script>

<template>
  <Page title="Print Headers">
    <div class="grid grid-cols-3 gap-4">
      <PrintHeaderItemCard
        :facility="activeOrganization"
        title="Template 1"
        description="Left-aligned with clinic logo"
        variant="left-aligned"
        :is-left-aligned="true"
        :selected="data?.template === 'default'"
        @activate="onSelectTemplate('default')"
      />
      <PrintHeaderItemCard
        :facility="activeOrganization"
        title="Template 2"
        description="Center-aligned with clinic logo"
        variant="left-aligned"
        :is-left-aligned="false"
        :selected="data?.template === 'template-2'"
        @activate="onSelectTemplate('template-2')"
      />
      <PrintHeaderItemCard
        :facility="activeOrganization"
        title="Upload Image"
        description="1000x100 custom image"
        variant="with-images"
        :selected="data?.template === 'custom'"
        :header-data="{
          base64: data?.image,
        }"
        @activate="onSelectTemplate('custom')"
        @select-image="onUploadImage"
      />
    </div>
  </Page>
</template>
