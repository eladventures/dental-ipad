# PME Token Substitution System - Implementation Guide

**Date**: November 8, 2025 (Updated with centralized parse functions)
**Status**: ✅ Implemented
**Scope**: Patient Medical Examination (PME) workspace token handling

## Quick Summary

**Key Improvement**: Parse functions are now defined directly in token definitions (`constants.ts`) for a single source of truth!

**Before** (3 steps):
1. Add token metadata in `constants.ts`
2. Add parse function in `PmeWorkspace.vue` → `SPECIAL_FORM_ITEMS`
3. Add itemConfig in `PmeWorkspace.vue` → `PME_ITEM_CONFIGS`

**After** (1 step):
1. Add token with parse function in `constants.ts` - Done! ✨

```typescript
{
  label: 'Clinic Name',
  tag: 'clinic_name',
  isEditable: false,
  renderType: 'text' as const,
  parse: (data) => data?.facility?.name,  // ← Everything in one place!
}
```

## Problem Statement

The PME workspace was rendering display-only tokens (like `{{clinic_name}}`) as editable input fields with visible brackets: `{input field}`. This was incorrect behavior for tokens that should display computed/fetched values rather than allow user editing.

### Specific Issues

1. **Bracket Display Issue**: Tokens appeared as `{input field}` instead of displaying actual values
2. **Missing Token Differentiation**: No mechanism to distinguish between:
   - Display-only tokens (clinic info, auto-calculated values, images)
   - Editable input tokens (custom fields, medical examination data)
3. **No Image Rendering**: Image tokens (logos, patient photos, signatures) rendered as text inputs instead of `<img>` elements
4. **Delimiter Inconsistency**: Mixed usage of `{}` and `{{}}` delimiters across components

## Solution Architecture

### Token Metadata System

We implemented a comprehensive metadata system that categorizes tokens by their intended behavior:

```typescript
{
  label: 'Clinic Name',
  tag: 'clinic_name',
  group: 'General',
  isEditable: false,        // Cannot be manually edited
  renderType: 'text'        // Render as plain text (not input)
}
```

**Metadata Properties**:
- `isEditable: boolean` - Whether users can edit this token's value
- `renderType: 'text' | 'image' | 'input'` - How to render the token:
  - `'text'`: Plain text display (for display-only values)
  - `'image'`: `<img>` element (for logos, photos, signatures)
  - `'input'`: Editable input field (default for editable tokens)

### Token Categories

#### Display-Only Tokens (isEditable: false)

**Clinic/Facility Information** (renderType: 'text'):
- `clinic_name`, `clinic_address`, `clinic_email`, `clinic_phone`, `clinic_website`
- Auto-populated from facility settings
- Parse function: `obj?.facility?.name`

**Image Tokens** (renderType: 'image'):
- `clinic_logo`, `clinic_lg_logo`, `clinic_xl_logo`, `clinic_full_width_logo`, `clinic_banner`
- `patient_dp`, `patient_lg_dp`, `patient_xl_dp`, `patient_full_width_dp`
- `doctor_doc_esig`, `attending_doc_esig`
- Parse function: `obj?.facility?.logo` or `obj?.patient?.photo`

**Auto-Calculated Values** (renderType: 'text'):
- `patient_age` - Computed from date of birth
- `vital_bmi` - Computed from height/weight
- `today` - Current date
- Status tokens (`ros_status_*`, `pe_*_status`)

#### Editable Input Tokens (isEditable: true or unspecified)

**Custom Fields**:
- `custom_text` - Free text input
- `custom_choices` - Dropdown selection
- `date` - Date input field

**Medical Examination Fields**:
- All physical examination findings
- Vital signs requiring manual entry
- Assessment fields
- ~150+ tokens for comprehensive medical records

## Implementation Details

### 1. Token Metadata with Parse Functions (constants.ts)

**Location**: `/packages/ui/src/components/pme/report-template/constants.ts`

**Key Improvement**: Parse functions are now defined directly alongside token metadata for better maintainability and consistency!

```typescript
import { formatDate, computeCalendarAge } from '@/utils';
import { formatPersonName, formatAddress } from '@/components/person/details';

/**
 * Token Metadata System
 * Each token can have metadata properties:
 * - isEditable: boolean - Whether the token value can be edited by users
 * - renderType: 'text' | 'image' | 'input' - How the token should be rendered
 * - parse: (data: any) => string - Function to extract and format the value
 */

export const DEFAULT_PME_REPORT_TEMPLATE_TAGS = [
  // Display-only text tokens with parse functions
  {
    label: 'Clinic Name',
    tag: 'clinic_name',
    group: 'General',
    isEditable: false,
    renderType: 'text' as const,
    parse: (data) => data?.facility?.name,  // ← Parse function here!
  },

  // Display-only image tokens with parse functions
  {
    label: 'Clinic Logo',
    tag: 'clinic_logo',
    group: 'General',
    isEditable: false,
    renderType: 'image' as const,
    parse: (data) => data?.facility?.logo,  // ← Parse function here!
  },

  // Editable input tokens (no metadata = default to input)
  {
    label: 'Custom Text',
    tag: 'custom_text',
    group: 'Custom Fields'
    // No isEditable/renderType/parse = defaults to editable input
  },
];
```

**Benefits**:
- ✅ Single source of truth for token configuration
- ✅ Parse logic lives with token definition
- ✅ No need to modify PmeWorkspace.vue when adding new tokens
- ✅ Easier to maintain and understand

### 2. Image Component Support

**Location**: `/packages/ui/src/components/data/form/FormBuiltInComponent.vue`

Added `'image'` type support:

```vue
<template v-else-if="kind === 'image'">
  <img
    v-if="model"
    :src="String(model)"
    :alt="$attrs['alt'] || 'Image'"
    class="max-w-full h-auto rounded"
    @error="(e) => ((e.target as HTMLImageElement).style.display = 'none')"
  />
  <div v-else class="border-2 border-dashed border-gray-300 bg-gray-50">
    No image available
  </div>
</template>
```

**Registration**: Added to `BUILT_IN_COMPONENTS_MAP` in `/packages/ui/src/components/data/form/constants.ts`

### 3. FormInput Display Logic

**Location**: `/packages/ui/src/components/data/form/FormInput.vue`

Enhanced parsing logic to respect token metadata:

```typescript
// Get token metadata from tags
const tokenTag = tokenTags.value.find((t: any) => t.tag === token);
const config: FormItemConfig = itemConfigs.value[token] || {};

// Check if this is a display-only token
const isDisplayOnly = tokenTag?.isEditable === false;
const renderType = tokenTag?.renderType || 'input';

// Handle display-only tokens differently
if (isDisplayOnly && renderType === 'text') {
  // Render as plain text - no input field
  parts.push({
    type: 'display-text',
    token,
    config,
  });
  continue;
}

if (isDisplayOnly && renderType === 'image') {
  // Force image component for display-only image tokens
  inputConfig = { component: 'image' };
}
```

**Template Rendering**:

```vue
<template v-else-if="part.type === 'display-text'">
  <span class="inline-block align-middle">
    {{ part.config?.parse
        ? part.config.parse(model[part.token], model)
        : model[part.token] || '' }}
  </span>
</template>
```

### 4. ItemConfigs Auto-Generation

**Location**: `/packages/ui/src/components/pme/workspace/PmeWorkspace.vue`

**Key Improvement**: ItemConfigs are now automatically built from token tags! No manual mapping needed.

```typescript
/**
 * Build itemConfigs from token tags that have parse functions defined
 * This creates FormItemConfig objects for each token with a parse function
 */
const buildItemConfigsFromTags = () => {
  const configs: Record<string, any> = {};

  DEFAULT_PME_REPORT_TEMPLATE_TAGS.forEach((tag: any) => {
    if (tag.parse) {
      configs[tag.tag] = {
        name: tag.tag,
        // Adapt parse function signature: (data) => value becomes (value, obj) => value
        parse: (_value: any, obj: any) => tag.parse(obj),
      };
    }
  });

  return configs;
};

/**
 * PME_ITEM_CONFIGS - Combined itemConfigs from tags and legacy functions
 * Automatically includes all tokens with parse functions from constants.ts
 */
const PME_ITEM_CONFIGS = {
  // Legacy items for backwards compatibility
  ...Object.entries(SPECIAL_FORM_ITEMS).reduce((acc, [key, parseFn]) => {
    acc[key] = { name: key, parse: parseFn };
    return acc;
  }, {} as Record<string, any>),
  // Tags with parse functions override legacy items (priority)
  ...buildItemConfigsFromTags(),
};
```

Enhanced templates with full configuration:

```typescript
const enhancedTemplates = computed(() => {
  const templates = props.templates;
  if (!templates) return [];
  if (Array.isArray(templates)) {
    return templates.map((template: any) => ({
      ...template,
      templateOptions: {
        ...template.templateOptions,
        tags: DEFAULT_PME_REPORT_TEMPLATE_TAGS,  // Token metadata with parse functions
        itemConfigs: {
          ...template.templateOptions?.itemConfigs,
          ...PME_ITEM_CONFIGS,                    // Auto-generated from tags
        },
        delimiter: { start: '{{', end: '}}' },
      },
    }));
  }
  return templates;
});
```

**Benefits**:
- ✅ Parse functions automatically become itemConfigs
- ✅ No duplicate definitions needed
- ✅ Adding a token in constants.ts is all that's needed
- ✅ Backwards compatible with legacy SPECIAL_FORM_ITEMS

### 5. Delimiter Standardization

Changed from single braces `{}` to double braces `{{}}` throughout:

- **PmeWorkspace.vue**: FormViewer delimiter updated to `{{` and `}}`
- **Template authoring**: FormTemplateEditor uses `{{}}` by default
- **Consistent usage**: All PME components now use double braces

### 6. Type Safety

**Location**: `/packages/ui/src/components/data/form/types.ts`

Extended `FormOptions` interface to support tags metadata and parse functions:

```typescript
export interface FormOptions {
  delimiter?: FormDelimiter;
  itemConfigs?: Record<string, FormItemConfig>;

  /**
   * Available tags with metadata (for token metadata system)
   * Used to determine renderType and editability in FormInput
   */
  tags?: Array<{
    label: string;
    tag: string;
    group?: string;
    isEditable?: boolean;
    renderType?: 'text' | 'image' | 'input';
    /**
     * Parse function to extract and format the value from workspace data
     * Receives the full workspace data object and returns the formatted value
     */
    parse?: (data: any) => string;
  }>;
}
```

## Token Substitution Flow

### Template Creation Flow

```
User creates template → FormTemplateEditor (WYSIWYG)
                     → Inserts tokens as {{clinic_name}}
                     → Stores template with {{}} delimiters
```

### Runtime Rendering Flow

#### FormInput (Editable Workspace)

```
APEReport loaded → PmeWysiwyg → FormEditor
                → Parse {{clinic_name}}
                → Check metadata (isEditable: false, renderType: 'text')
                → Render as plain text with parse function
                → Display: "MyCure Clinic"
```

#### FormViewer (Preview/Print)

```
APEReport loaded → FormViewer → Parse {{clinic_name}}
                → Apply parse function
                → Substitute with actual value
                → Display: "MyCure Clinic"
```

### Image Token Flow

```
{{clinic_logo}} → Check metadata (renderType: 'image')
                → Use image component
                → Parse function gets URL: obj?.facility?.logo
                → Render: <img src="https://..." />
```

## Files Modified

### Core Implementation (6 files)

1. **`/packages/ui/src/components/pme/report-template/constants.ts`** ⭐ Primary file
   - Added imports for formatting utilities (`formatDate`, `formatAddress`, etc.)
   - Added comprehensive token metadata documentation
   - Updated clinic tokens with `isEditable: false`, `renderType`, and `parse` functions
   - **Single source of truth** for token configuration
   - Parse function signature: `parse: (data) => value`

2. **`/packages/ui/src/components/data/form/FormBuiltInComponent.vue`**
   - Added `'image'` type support with `<img>` rendering
   - Handles missing images gracefully with placeholder
   - Error handling for broken image URLs

3. **`/packages/ui/src/components/data/form/constants.ts`**
   - Registered `'image'` in `BUILT_IN_COMPONENTS_MAP`
   - Configured default props for image component

4. **`/packages/ui/src/components/data/form/FormInput.vue`**
   - Added `tokenTags` computed property to access metadata
   - Enhanced parsing logic to check `isEditable` and `renderType`
   - Created `display-text` part type for display-only tokens
   - Added template block for `display-text` rendering with parse function

5. **`/packages/ui/src/components/pme/workspace/PmeWorkspace.vue`**
   - Imported `DEFAULT_PME_REPORT_TEMPLATE_TAGS`
   - Created `buildItemConfigsFromTags()` to auto-generate itemConfigs
   - Maintained `SPECIAL_FORM_ITEMS` for backwards compatibility (legacy)
   - Created `PME_ITEM_CONFIGS` combining auto-generated + legacy configs
   - Updated `toFormValues()` to use `PME_ITEM_CONFIGS`
   - Created `enhancedTemplates` computed with tags and itemConfigs
   - Updated PmeWysiwyg to use enhanced templates
   - Updated FormViewer with tags and itemConfigs
   - Standardized delimiter to `{{}}`

6. **`/packages/ui/src/components/data/form/types.ts`**
   - Extended `FormOptions` with `tags` property
   - Added `parse?: (data: any) => string` to tag type
   - Added proper TypeScript types for metadata

## Results

### Before Implementation

```
{{clinic_name}} → Rendered as: {input field}  ❌
{{clinic_logo}} → Rendered as: {input field}  ❌
```

Brackets visible, incorrect input fields, no actual values displayed.

### After Implementation

```
{{clinic_name}} → Rendered as: MyCure Clinic  ✅
{{clinic_logo}} → Rendered as: <img src="..." />  ✅
{{custom_text}} → Rendered as: [text input]  ✅
```

Clean display, correct component types, actual values shown.

## How to Extend to Other Token Categories

### Single Step: Add Token with Parse Function

Edit `/packages/ui/src/components/pme/report-template/constants.ts`:

```typescript
import { formatDate, computeCalendarAge } from '@/utils';
import { formatPersonName, formatAddress } from '@/components/person/details';

export const DEFAULT_PME_REPORT_TEMPLATE_TAGS = [
  // Existing clinic tokens...

  // Add patient tokens with parse functions
  {
    label: 'Patient Name',
    tag: 'patient_name',
    group: 'Patient Details',
    isEditable: false,
    renderType: 'text' as const,
    parse: (data) => formatPersonName(data?.patient?.name),  // ← Everything in one place!
  },
  {
    label: 'Patient Age',
    tag: 'patient_age',
    group: 'Patient Details',
    isEditable: false,
    renderType: 'text' as const,
    parse: (data) => computeCalendarAge(data?.patient?.dateOfBirth),  // ← Auto-calculated
  },
  {
    label: 'Display Picture',
    tag: 'patient_dp',
    group: 'Patient Details',
    isEditable: false,
    renderType: 'image' as const,
    parse: (data) => data?.patient?.photo,  // ← Render as image
  },

  // Add doctor tokens with parse functions
  {
    label: 'Logged In User - Name',
    tag: 'doctor_name',
    group: 'General',
    isEditable: false,
    renderType: 'text' as const,
    parse: (data) => data?.doctor?.name,
  },
  {
    label: 'Logged In User - E Signature',
    tag: 'doctor_doc_esig',
    group: 'General',
    isEditable: false,
    renderType: 'image' as const,
    parse: (data) => data?.doctor?.signature,  // ← E-signature as image
  },
];
```

**That's it!** The `buildItemConfigsFromTags()` function in PmeWorkspace.vue automatically:
- Converts the parse function to the correct signature
- Adds it to PME_ITEM_CONFIGS
- Makes it available to FormInput and FormViewer

### Test

1. Open PME workspace
2. Create a new report using a template with the tokens
3. Verify:
   - Display-only text tokens show actual values (no input fields, no brackets)
   - Display-only image tokens show `<img>` elements
   - Editable tokens still work as input fields

## Token Categories Pending Implementation

### High Priority (Auto-populated data)

- **Doctor Information** (18 tokens)
  - `doctor_name`, `doctor_doc_prc`, `doctor_doc_ptr`, `doctor_doc_esig`
  - `attending_doc_name`, `attending_doc_prc`, `attending_doc_ptr`, `attending_doc_esig`
  - Should be `isEditable: false, renderType: 'text'` (or 'image' for signatures)

- **Patient Demographics** (24 tokens)
  - `patient_name`, `patient_age`, `patient_sex`, `patient_dob`, etc.
  - Should be `isEditable: false, renderType: 'text'`
  - Patient photos: `isEditable: false, renderType: 'image'`

- **Auto-Calculated Values**
  - `today`, `vital_bmi`, status fields
  - Should be `isEditable: false, renderType: 'text'`

### Medium Priority (Contextual)

- **Patient Encounter Data** (1 token)
  - `patient_encounter_created_at`
  - Should be `isEditable: false, renderType: 'text'`

### Low Priority (Keep as editable)

- **Patient Chart Fields** (156+ tokens)
  - Most should remain editable inputs
  - Some status fields might be display-only

## Best Practices

### 1. Token Naming Convention

```typescript
// Good - descriptive and consistent
'clinic_name', 'clinic_logo', 'patient_age'

// Avoid - ambiguous or inconsistent
'name', 'logo', 'age'
```

### 2. RenderType Selection

- **Use 'text'**: For display-only text values (names, addresses, dates, numbers)
- **Use 'image'**: For URLs that should render as `<img>` tags (logos, photos, signatures)
- **Omit or use 'input'**: For editable fields that users should modify

### 3. Parse Function Pattern

```typescript
// Null-safe with optional chaining
parse: (value, obj) => obj?.facility?.name

// With formatting
parse: (value, obj) => formatDate(obj?.patient?.dateOfBirth)

// With fallback
parse: (value, obj) => obj?.facility?.phone || 'N/A'
```

### 4. Testing Checklist

- [ ] Display-only text tokens show actual values (no brackets, no input)
- [ ] Display-only image tokens render as `<img>` elements
- [ ] Missing images show placeholder gracefully
- [ ] Editable tokens still work as input fields
- [ ] Parse functions return correct values
- [ ] TypeScript types are satisfied (use `as const` for renderType)

## Troubleshooting

### Issue: Token still shows as `{input field}`

**Cause**: Token metadata not properly set or not reaching FormInput

**Solution**:
1. Check token has `isEditable: false` in constants.ts
2. Verify `enhancedTemplates` includes tags and itemConfigs
3. Ensure delimiter is `{{}}` not `{}`

### Issue: TypeScript error on renderType

**Cause**: TypeScript can't infer literal type

**Solution**: Use `as const` assertion:
```typescript
renderType: 'text' as const  // Not just 'text'
```

### Issue: Parse function not called

**Cause**: itemConfigs missing for token

**Solution**: Add token to `PME_ITEM_CONFIGS` with parse function

### Issue: Image not displaying

**Cause**: Parse function returning undefined or invalid URL

**Solution**:
1. Check parse function returns valid URL
2. Verify object structure (e.g., `obj?.facility?.logo`)
3. Check network requests in browser DevTools

## Future Enhancements

### Potential Improvements

1. **Validation System**: Add validation rules for editable tokens
2. **Conditional Rendering**: Show/hide tokens based on conditions
3. **Token Groups**: Organize tokens by medical specialty or use case
4. **Token Search**: Quick search/filter in template editor
5. **Auto-Complete**: Suggest tokens while typing in WYSIWYG
6. **Token Preview**: Live preview of token values in editor
7. **Migration Tool**: Bulk update existing templates from `{}` to `{{}}`

### Architectural Considerations

- Consider extracting token metadata to separate config file
- Consider token registry pattern for better organization
- Consider plugin system for custom token types
- Consider token versioning for backwards compatibility

## References

### Related Files

- **Token Definitions**: `/packages/ui/src/components/pme/report-template/constants.ts`
- **Form Components**: `/packages/ui/src/components/data/form/*`
- **PME Workspace**: `/packages/ui/src/components/pme/workspace/PmeWorkspace.vue`
- **PME WYSIWYG**: `/packages/ui/src/components/pme/wysiwyg/PmeWysiwyg.vue`

### Type Definitions

- **FormOptions**: `/packages/ui/src/components/data/form/types.ts`
- **FormItemConfig**: `/packages/ui/src/components/data/form/types.ts`
- **PmeReportTemplate**: `/packages/ui/src/components/pme/report-template/types.ts`

---

**Last Updated**: November 8, 2025
**Authors**: Claude Code Implementation Team
**Status**: ✅ Production Ready
