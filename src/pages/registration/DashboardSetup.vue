<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@lfh/ui/components/ui/card';
import { Separator } from '@lfh/ui/components/ui/separator';
</script>

<template>
  <Page title="Dashboard Items" subtitle="Configure registration dashboard widgets and displays">
    <div class="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Dashboard Widgets</CardTitle>
          <CardDescription> Configure visible widgets and their order </CardDescription>
        </CardHeader>
        <CardContent>
          <div class="space-y-4">
            <!-- Content will go here -->
          </div>
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Display Settings</CardTitle>
          <CardDescription> Configure widget display preferences </CardDescription>
        </CardHeader>
        <CardContent>
          <div class="space-y-4">
            <!-- Content will go here -->
          </div>
        </CardContent>
      </Card>
    </div>
  </Page>
</template>
