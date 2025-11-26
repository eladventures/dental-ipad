<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { SearchMenu } from '@lfh/ui/components/data/search';
import { inject, computed, ref } from 'vue';
import { usePrivacyPolicies } from '#/composables/registration';
import { KioskPrivacyNoticePreview } from '@lfh/ui/components/registration/kiosk';
import { Button } from '@lfh/ui/components/ui/button';
import { ArrowLeft } from 'lucide-vue-next';

const { onPrevPage, onNextPage } = inject('queue-kiosk-workspace', {}) as any;

const { data } = usePrivacyPolicies();
const policies = computed(() => {
  if (data.value?.policies?.length) return data.value.policies;
  return [
    {
      id: 'default',
      language: 'English',
      acceptButtonText: 'Accept',
      text: 'This is a generic privacy policy. We do not collect any personal data and only use cookies to improve your experience on our website. We do not share any information with third parties.',
    },
  ];
});
const policy = ref(policies.value[0]);
</script>

<template>
  <Page>
    <div class="h-full flex justify-center items-start md:items-center">
      <div class="flex items-center w-full md:w-8/12">
        <div class="flex flex-col gap-6 w-full">
          <div class="flex justify-end">
            <div class="w-full md:w-[250px]">
              <SearchMenu
                v-if="policies.length > 1"
                v-model="policy"
                :options="policies"
                option-value="id"
                option-label="language"
                return-object
              />
            </div>
          </div>
          <div class="w-full">
            <KioskPrivacyNoticePreview :privacy-notice="policy" @accept="onNextPage">
              <template #back>
                <Button size="lg" variant="outline" class="space-x-2" @click="onPrevPage">
                  <ArrowLeft :size="16" />
                  Back
                </Button>
              </template>
            </KioskPrivacyNoticePreview>
          </div>
        </div>
      </div>
    </div>
  </Page>
</template>
