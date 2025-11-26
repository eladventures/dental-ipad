<script setup lang="ts">
import type { Guide, QuickAccess } from './constants';
import {
  GUIDES,
  QUICK_ACCESS,
  // ONBOARDING_CHECKLIST,
} from './constants';
import { useSupportChat } from '@lfh/sdk/support';
import { Card } from '@lfh/ui/components/ui/card';
// import { OnboardingChecklist } from '@lfh/ui/components/onboarding';
import { useRouter } from 'vue-router';
import { Page } from '@lfh/ui/layouts/page';
import { openUrl } from '@lfh/sdk/core';
import { useActiveOrganizationMembership } from '@lfh/sdk/organizations';
import { computed } from 'vue';
// Import all Lucide icons
import * as LucideIcons from 'lucide-vue-next';
import { useModuleSubscriptionAccess } from '#/composables/subscription';

const { toggleVisibility } = useSupportChat();

const router = useRouter();

// Role-based filtering
const activeMembership = useActiveOrganizationMembership();
const activeMembershipRolesMap = computed(
  () => new Map(activeMembership.value?.roles.map(r => [r.id, r]) || []),
);

// Subscription-based filtering
const { isModuleEnabled } = useModuleSubscriptionAccess();

// Filter guides based on user roles
const filteredGuides = computed(() => {
  return GUIDES.filter(guide => {
    // If no roles specified, show to everyone
    if (!guide.roles || guide.roles.length === 0) return true;

    // Check if user has any of the required roles
    return guide.roles.some(role => activeMembershipRolesMap.value.has(role));
  });
});

// Filter quick access based on user roles and subscription
const filteredQuickAccess = computed(() => {
  return QUICK_ACCESS.filter(access => {
    // If no roles specified, show to everyone
    if (!access.roles || access.roles.length === 0) return true;

    // Check if user has any of the required roles
    return access.roles.some(role => activeMembershipRolesMap.value.has(role));
  });
});
const onGuideClick = async (guide: Guide) => {
  // special handler
  switch (guide.handler) {
    case 'openSupportChat': {
      toggleVisibility(true);
      return;
    }
  }

  // route handling
  if (!guide.route) return;

  // external
  if (typeof guide.route === 'string' && guide.route.startsWith('http')) {
    console.log('opening', guide.route);
    await openUrl(guide.route);
    return;
  }

  // default
  router.push(guide.route);
};
const onQuickAccessClick = (access: QuickAccess) => {
  // route handling
  if (!access.route) return;

  // external
  if (typeof access.route === 'string' && access.route.startsWith('http')) {
    openUrl(access.route);
    return;
  }

  // default
  router.push(access.route);
};

// Generate unique gradient for each guide based on ID, using primary color theme
const getGradientStyle = (id: string) => {
  // Base values from CSS primary color (41 100% 68%) - Golden Yellow #FFCC5E
  const baseHue = 41;
  const baseSaturation = 100;
  const baseLightness = 68;

  // Use the guide ID to create a smaller deterministic offset
  const hash = id.split('').reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);

  // Generate variations that stay much closer to primary
  // Smaller hue offset to keep colors more consistent
  const hueOffset = (hash % 6) - 3; // -3 to +3 degrees from primary (narrower range)
  const hue1 = (baseHue + hueOffset) % 360;
  const hue2 = baseHue; // Keep second color at exact primary hue

  // First color is the primary color with slight variation
  const sat1 = baseSaturation;
  const light1 = baseLightness;

  // Second color is slightly darker version of primary
  const sat2 = Math.min(100, baseSaturation + 5); // Slightly more saturated
  const light2 = Math.max(50, baseLightness - 15); // Slightly darker for golden effect

  // Initial gradient (default state)
  const normalGradient = `linear-gradient(135deg, hsl(${hue1}, ${sat1}%, ${light1}%), hsl(${hue2}, ${sat2}%, ${light2}%))`;

  // Hover gradient - subtle enhancement
  const hoverGradient = `linear-gradient(140deg, hsl(${hue1}, ${sat1}%, ${light1}%), hsl(${hue2}, ${sat2}%, ${Math.max(45, light2 - 5)}%))`;

  return {
    '--normal-gradient': normalGradient,
    '--hover-gradient': hoverGradient,
  };
};

// Get the icon component based on the icon name
const getIconComponent = (iconName: string | undefined) => {
  if (!iconName) return LucideIcons.FileText; // Default icon
  return LucideIcons[iconName as keyof typeof LucideIcons] || LucideIcons.FileText;
};
</script>

<template>
  <Page>
    <!-- Carousel  -->
    <div class="w-full relative">
      <div class="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-6">
        <Card
          v-for="guide in filteredGuides"
          :key="guide.id"
          class="flex-none w-full md:w-4/12 lg:w-3/12 p-4 snap-start cursor-pointer hover:shadow-md transition-shadow"
          @click="onGuideClick(guide)"
        >
          <div
            class="gradient-box w-full min-h-[200px] rounded-md flex items-center justify-center p-6 text-slate-600 relative overflow-hidden"
            :style="getGradientStyle(guide.id)"
          >
            <div class="flex flex-col items-center text-white gap-3 z-10">
              <component :is="getIconComponent(guide.icon)" class="w-10 h-10" />
              <h2 class="text-xl font-medium text-center">
                {{ guide.title }}
              </h2>
            </div>
          </div>
        </Card>
      </div>
    </div>

    <!-- Checklist -->
    <!-- <OnboardingChecklist :sections="ONBOARDING_CHECKLIST" /> -->

    <!-- Quick Access -->
    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-full">
        <h1 class="text-2xl font-bold text-zinc-600">Quick Access</h1>
        <p class="text-sm text-zinc-500">Quickly access your most used features</p>
      </div>
      <Card
        v-for="access in filteredQuickAccess"
        :key="access.title"
        class="flex-none border bg-card text-card-foreground shadow-sm rounded-md col-span-full md:col-span-3 gap-4 p-4 cursor-pointer"
        @click="onQuickAccessClick(access)"
      >
        <div class="flex flex-col gap-2">
          <div class="flex flex-col gap-2">
            <div class="bg-primary/10 flex items-center justify-center border border-primary/10 rounded-md h-10 w-10">
              <component
                :is="getIconComponent(access.icon)"
                v-if="access.icon"
                class="w-5 h-5 text-primary"
              />
            </div>
            <h1 class="text-xl">
              {{ access.title }}
            </h1>
          </div>
          <p v-if="access.description" class="text-sm">
            {{ access.description }}
          </p>
        </div>
      </Card>
    </div>
  </Page>
</template>

<style scoped>
.gradient-box {
  background: var(--normal-gradient);
  transition: all 0.4s ease;
  position: relative;
}

.gradient-box:hover {
  background: var(--hover-gradient);
  transform: translateY(-2px);
}

.gradient-box::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0;
  background: rgba(255, 255, 255, 0.1);
  transition: opacity 0.4s ease;
}

.gradient-box:hover::after {
  opacity: 1;
}
</style>
