# PME Token System - Quick Reference

## Add New Display-Only Token (1 Step!)

### Add Token with Parse Function

**File**: `/packages/ui/src/components/pme/report-template/constants.ts`

```typescript
export const DEFAULT_PME_REPORT_TEMPLATE_TAGS = [
  // For text display
  {
    label: 'Your Label',
    tag: 'your_token_name',
    group: 'Your Group',
    isEditable: false,
    renderType: 'text' as const,
    parse: (data) => data?.your?.data?.path,  // ← Parse function here!
  },

  // For image display
  {
    label: 'Your Image',
    tag: 'your_image_token',
    group: 'Your Group',
    isEditable: false,
    renderType: 'image' as const,
    parse: (data) => data?.your?.image?.url,  // ← Parse function here!
  },
];
```

**That's it!** The parse function is now defined alongside the token metadata. No need to add anything to PmeWorkspace.vue!

## Token Types

| Type | Use For | Example |
|------|---------|---------|
| `renderType: 'text'` | Display-only text values | Names, addresses, dates, auto-calculated values |
| `renderType: 'image'` | Display-only images | Logos, photos, signatures |
| Omit metadata | Editable input fields | Custom text, medical notes, user-entered data |

## Common Patterns

### Auto-Populated Facility Data
```typescript
{
  label: 'Clinic Name',
  tag: 'clinic_name',
  group: 'General',
  isEditable: false,
  renderType: 'text' as const,
  parse: (data) => data?.facility?.name,
}
```

### Auto-Calculated Values
```typescript
{
  label: 'Patient Age',
  tag: 'patient_age',
  group: 'Patient Details',
  isEditable: false,
  renderType: 'text' as const,
  parse: (data) => computeCalendarAge(data?.patient?.dateOfBirth),
}
```

### Image URLs
```typescript
{
  label: 'Clinic Logo',
  tag: 'clinic_logo',
  group: 'General',
  isEditable: false,
  renderType: 'image' as const,
  parse: (data) => data?.facility?.logo,
}
```

### Current Date/Time
```typescript
{
  label: 'Date Today',
  tag: 'today',
  group: 'General',
  isEditable: false,
  renderType: 'text' as const,
  parse: () => formatDate(new Date()),
}
```

### With Formatting Functions
```typescript
import { formatDate, formatAddress, computeCalendarAge } from '@/utils';
import { formatPersonName } from '@/components/person/details';

{
  label: 'Clinic Address',
  tag: 'clinic_address',
  group: 'General',
  isEditable: false,
  renderType: 'text' as const,
  parse: (data) => formatAddress(data?.facility?.address),
}
```

## Token Rendering Behavior

### Display-Only Text Token
```
Template:    {{clinic_name}}
Editor:      MyCure Clinic            ← Plain text, no input
Preview:     MyCure Clinic            ← Substituted value
```

### Display-Only Image Token
```
Template:    {{clinic_logo}}
Editor:      [Image displayed]        ← <img> element
Preview:     [Image displayed]        ← <img> element
```

### Editable Input Token
```
Template:    {{custom_text}}
Editor:      [text input field]       ← Editable input
Preview:     User entered text        ← Value from input
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Shows `{input field}` | Add `isEditable: false` metadata |
| Shows brackets `{}` | Change delimiter to `{{}}` |
| Image not showing | Check parse function returns valid URL |
| TypeScript error | Use `renderType: 'text' as const` |
| Parse not working | Add `parse` function to token definition |
| Value not displaying | Check `parse` function receives correct data structure |

## Quick Checklist

When adding a new display-only token:

- [ ] Add token definition in `constants.ts`
- [ ] Set `isEditable: false`
- [ ] Set correct `renderType` ('text' or 'image')
- [ ] Use `as const` for renderType
- [ ] Add `parse` function that receives `(data)` parameter
- [ ] Import any needed formatting functions at top of file
- [ ] Test in PME workspace
- [ ] Verify no TypeScript errors

## Currently Implemented

✅ **Clinic Tokens** (10 tokens)
- Clinic name, address, email, phone, website
- Clinic logos (standard, large, xl, full-width, banner)

## Pending Implementation

🔲 **Doctor Tokens** (8 tokens)
🔲 **Patient Demographics** (24 tokens)
🔲 **Auto-Calculated Values** (~20 tokens)

See full documentation: `pme-token-substitution-system.md`
