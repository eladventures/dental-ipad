<script setup lang="ts">
import { ref, computed } from 'vue';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@lfh/ui/components/ui/card';
import { AutoForm } from '@lfh/ui/components/data/field';
import { BriefcaseMedical } from 'lucide-vue-next';
import type { ProfessionalInfoData } from './types';
import { PROFESSIONAL_INFO_FIELDS_CONFIG, PROFESSIONAL_INFO_FIELD_CLASSES } from './field-configs';

const props = defineProps<{
  modelValue?: ProfessionalInfoData;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: ProfessionalInfoData];
}>();

const formRef = ref<InstanceType<typeof AutoForm>>();

const isValid = computed(() => {
  // This step is optional, so always valid
  return true;
});

const handleUpdate = (value: ProfessionalInfoData) => {
  emit('update:modelValue', value);
};

const validate = async () => {
  return await formRef.value?.validate();
};

defineExpose({
  isValid,
  formData: computed(() => props.modelValue),
  validate,
});
</script>

<template>
  <Card>
    <CardHeader>
      <div class="flex items-center gap-3">
        <div class="w-12 h-12 rounded-md flex justify-center items-center bg-green-100 text-green-600">
          <BriefcaseMedical :size="20" />
        </div>
        <div>
          <CardTitle>Professional Information</CardTitle>
          <CardDescription>
            Add your professional credentials (optional)
          </CardDescription>
        </div>
      </div>
    </CardHeader>
    <CardContent>
      <AutoForm
        ref="formRef"
        :model-value="modelValue"
        :field-config="PROFESSIONAL_INFO_FIELDS_CONFIG"
        :field-classes="PROFESSIONAL_INFO_FIELD_CLASSES"
        hide-actions
        @update:model-value="handleUpdate"
      >
        <template #bottom="{ ctx }">
          <!-- Display the signature from form values -->
          <div v-if="ctx?.values?.signature" class="flex justify-center bg-slate-50 rounded-md p-4 border col-span-full">
            <img :src="ctx.values.signature" alt="Signature Preview" class="max-h-[120px]" />
          </div>
        </template>
      </AutoForm>
    </CardContent>
  </Card>
</template>
