import type { Config } from 'tailwindcss';
import pconfig from '@lfh/ui/tailwind.config';

export default {
  ...pconfig,
  theme: {
    ...pconfig.theme,  // Preserve parent theme including colors
    extend: {
      ...pconfig.theme?.extend,  // Preserve parent theme extensions
      spacing: {
        'touch-sm': '3.75rem',  // 60px - Tertiary actions, close buttons, back buttons
        'touch-md': '5rem',     // 80px - Standard buttons, list items, dental chart teeth
        'touch-lg': '6.25rem',  // 100px - Primary actions, "Next Patient" button, CTAs
      },
    },
  },
} satisfies Config;
