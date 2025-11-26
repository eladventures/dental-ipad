<script setup lang="ts">
import { ref, computed } from 'vue';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@lfh/ui/components/ui/card';
import { AutoForm } from '@lfh/ui/components/data/field';
import { Building2 } from 'lucide-vue-next';
import type { ClinicInfoData } from './types';
import { CLINIC_INFO_FIELDS_CONFIG, CLINIC_INFO_FIELD_CLASSES } from './field-configs';

const props = defineProps<{
  modelValue?: ClinicInfoData;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: ClinicInfoData];
}>();

const formRef = ref<InstanceType<typeof AutoForm>>();

const isValid = computed(() => {
  // AutoForm manages validation internally
  return true;
});

const handleUpdate = (value: ClinicInfoData) => {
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
        <div class="w-12 h-12 rounded-md flex justify-center items-center bg-sky-100 text-sky-600">
          <Building2 :size="20" />
        </div>
        <div>
          <CardTitle>Clinic Information</CardTitle>
          <CardDescription>
            Tell us about your clinic or healthcare facility
          </CardDescription>
        </div>
      </div>
    </CardHeader>
    <CardContent>
      <AutoForm
        ref="formRef"
        :model-value="modelValue"
        :field-config="CLINIC_INFO_FIELDS_CONFIG"
        :field-classes="CLINIC_INFO_FIELD_CLASSES"
        hide-actions
        @update:model-value="handleUpdate"
      />
    </CardContent>
  </Card>
</template>

<style scoped>
.required::after {
  content: ' *';
  color: hsl(var(--destructive));
}
</style>
