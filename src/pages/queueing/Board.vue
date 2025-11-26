<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { Card, CardContent } from '@lfh/ui/components/ui/card';

interface Props {
  queueIds: string[];
  layout?: string;
}

withDefaults(defineProps<Props>(), {
  layout: '1 x 4',
});
</script>

<template>
  <Page title="Queue Board" subtitle="View and manage queue displays">
    <Card>
      <CardContent class="p-6">
        <div class="grid gap-4">
          <div class="flex flex-col space-y-1.5">
            <h3 class="text-2xl font-semibold">Queue Display</h3>
            <p class="text-sm text-muted-foreground">Layout: {{ layout }}</p>
            <p class="text-sm text-muted-foreground">Queue IDs: {{ queueIds.join(', ') }}</p>
          </div>
          <!-- Queue display content will go here -->
        </div>
      </CardContent>
    </Card>
  </Page>
</template>
