<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { CreatePersonalDetailsForm } from '@lfh/ui/components/account/details';
import { useMyAccounts } from '#/composables/myaccounts';

const { data, handleUpdate } = useMyAccounts({
  select: v => ({
    // Primary Information
    // picUrl?: string
    // firstName: string
    // middleName?: string
    // lastName: string
    // suffix?: string
    // academicSuffix?: string
    // professionalSuffix?: string
    // dateOfBirth?: string
    // sex?: 'male' | 'female' | 'refused_to_answer'
    // email?: string
    // phone?: string

    // // Contact & Address
    // address?: {
    //   line1: string
    //   line2?: string
    //   barangay?: string
    //   stateProvince: string
    //   zipCode: string
    //   country: string
    // }

    picUrl: v?.avatar,
    firstName: v?.name?.firstName,
    middleName: v?.name?.middleName,
    lastName: v?.name?.lastName,
    suffix: v?.name?.suffix,
    academicSuffix: v?.name?.academicSuffix,
    professionalSuffix: v?.name?.professionalSuffix,
    dateOfBirth: v?.dateOfBirth,
    sex: v?.sex,
    email: v?.email,
    phone: v?.phone,
    address: {
      line1: v?.address?.street1,
      line2: v?.address?.street2,
      barangay: v?.address?.village,
      stateProvince: v?.address?.state || v?.address?.province,
      zipCode: v?.address?.postalCode,
      country: v?.address?.country,
    },
    signature: v?.doctorPractice?.signature,
  }),
  parseUpdate: v => ({
    avatar: v.picUrl,
    name: {
      firstName: v.firstName,
      middleName: v.middleName,
      lastName: v.lastName,
      suffix: v.suffix,
      academicSuffix: v.academicSuffix,
      professionalSuffix: v.professionalSuffix,
    },
    dateOfBirth: v.dateOfBirth,
    sex: v.sex,
    email: v.email,
    phone: v.phone,
    address: {
      street1: v.address?.line1,
      street2: v.address?.line2,
      village: v.address?.barangay,
      state: v.address?.stateProvince,
      postalCode: v.address?.zipCode,
      country: v.address?.country,
    },
    doctorPractice: {
      signature: v.signature,
    },
  }),
  toastActions: true,
});
</script>

<template>
  <Page
    title="Personal Information"
    subtitle="Manage your personal details and preferences"
    description="Comprehensive user profile management system - update your contact information, customize notification preferences, configure account display settings, manage personal profile details, upload profile images, set communication preferences, and personalize your experience within the healthcare platform"
  >
    <CreatePersonalDetailsForm :model-value="data" @submit="handleUpdate" />
  </Page>
</template>
