<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { CreateProfessionalDetailsForm } from '@lfh/ui/components/account/details';
import { useMyAccounts } from '#/composables/myaccounts';

const { data, handleUpdate } = useMyAccounts({
  toastActions: true,
  select: v => ({
    // prcLicenseNo: string
    // prcLicenseValidity?: string
    // ptrNo?: string
    // s2No?: string
    // practicingSince?: string
    // professions?: string[]
    // specialties?: string[]
    // education?: string[]

    prcLicenseNo: v?.doctorPractice?.PRCLicense?.number,
    prcLicenseValidity: v?.doctorPractice?.PRCLicense?.validUntil,
    ptrNo: v?.doctorPractice?.PTR?.number,
    s2No: v?.doctorPractice?.S2?.number,
    practicingSince: v?.doctorPractice?.since,
    professions: v?.doctorPractice?.professions,
    specialties: v?.doctorPractice?.specialties,
  }),
  parseUpdate: v => ({
    doctorPractice: {
      PRCLicense: {
        number: v.prcLicenseNo,
        validUntil: v.prcLicenseValidity,
      },
      PTR: {
        number: v.ptrNo,
      },
      S2: {
        number: v.s2No,
      },
      since: v.practicingSince,
      professions: v.professions,
      specialties: v.specialties,
    },
  }),
});
</script>

<template>
  <Page title="Professions" subtitle="Manage your professional qualifications and certifications">
    <CreateProfessionalDetailsForm :model-value="data" @submit="handleUpdate" />
  </Page>
</template>
