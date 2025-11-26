<script setup lang="ts">
import { ref, computed } from 'vue';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@lfh/ui/components/ui/card';
import { AutoForm } from '@lfh/ui/components/data/field';
import { User } from 'lucide-vue-next';
import type { ProfileInfoData } from './types';
import { PROFILE_INFO_FIELDS_CONFIG, PROFILE_INFO_FIELD_CLASSES } from './field-configs';

const props = defineProps<{
  modelValue?: ProfileInfoData;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: ProfileInfoData];
}>();

const formRef = ref<InstanceType<typeof AutoForm>>();

const isValid = computed(() => {
  // AutoForm manages validation internally
  return true;
});

const handleUpdate = (value: ProfileInfoData) => {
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
        <div class="w-12 h-12 rounded-md flex justify-center items-center bg-blue-100 text-blue-600">
          <User :size="20" />
        </div>
        <div>
          <CardTitle>Your Profile</CardTitle>
          <CardDescription>
            Set up your personal information
          </CardDescription>
        </div>
      </div>
    </CardHeader>
    <CardContent>
      <AutoForm
        ref="formRef"
        :model-value="modelValue"
        :field-config="PROFILE_INFO_FIELDS_CONFIG"
        :field-classes="PROFILE_INFO_FIELD_CLASSES"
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
