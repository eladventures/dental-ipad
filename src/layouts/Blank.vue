<script setup lang="ts">
import { Blank } from '@lfh/ui/layouts/blank';
import { RouterView } from 'vue-router';
import footerUrl from '#/assets/images/dentalemon-footer.svg';
</script>

<template>
  <Blank :footer-image-url="footerUrl">
    <RouterView />
  </Blank>
</template>
