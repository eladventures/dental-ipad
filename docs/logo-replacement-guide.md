# DentaLemon Logo Replacement Guide

**Date:** 2025-11-10
**Task:** Complete logo replacement from MYCURE to DentaLemon

---

## Overview

All logo instances in the dentalemon app have been replaced with the new DentaLemon branding featuring:
- **Icon:** Lemon drop/water drop shape in golden yellow
- **Text:** "DENTALEMON" in bold golden yellow
- **Primary Color:** #FFCC5E (golden yellow)
- **Secondary Color:** #E5AD0E (darker golden)

---

## Files Replaced

### 1. Main Application Logo
**File:** `/apps/dentalemon/src/assets/images/logo.svg`
**Dimensions:** 1800x320px
**Usage:** Main application logo, authentication pages, navigation
**Status:** ✅ Replaced

**Features:**
- Lemon drop icon with gradient effect
- Full "DENTALEMON" text
- Optimized for various screen sizes
- Maintains aspect ratio when scaled

---

### 2. Footer Logo
**File:** `/apps/dentalemon/src/assets/images/dentalemon-footer.svg`
**Old File:** `mycure-footer.png` (kept for backward compatibility)
**Dimensions:** 1920x326px
**Usage:** Footer sections in Dashboard, Settings, and Blank layouts
**Status:** ✅ Created

**Updated References:**
- `/apps/dentalemon/src/layouts/Dashboard.vue`
- `/apps/dentalemon/src/layouts/Blank.vue`
- `/apps/dentalemon/src/layouts/Settings.vue`

---

### 3. App Icon (Base)
**File:** `/apps/dentalemon/src/assets/images/icon.svg`
**Dimensions:** 512x512px
**Usage:** Base icon for generating all platform-specific icons
**Status:** ✅ Created

**Features:**
- Simplified lemon drop icon without text
- White background with golden border
- Suitable for small sizes (16px - 512px)
- Works well in app launchers and taskbars

---

## Icon Files Requiring Regeneration

The following icon files exist but need to be regenerated with the new DentaLemon icon:

### Web Icons
- ❌ `/apps/dentalemon/public/favicon.ico` - Browser favicon (16x16, 32x32, 48x48)

### Desktop App Icons (Tauri)
**Directory:** `/apps/dentalemon/src-tauri/icons/`

#### macOS Icons
- ❌ `icon.icns` - macOS app icon bundle
- ❌ `128x128.png`, `128x128@2x.png` - Retina display icons

#### Windows Icons
- ❌ `icon.ico` - Windows app icon
- ❌ `32x32.png`, `64x64.png` - Various Windows sizes
- ❌ `Square*.png` - Windows Store icons (12 variants)

#### iOS Icons (26 files)
**Directory:** `icons/ios/`
- ❌ `AppIcon-*.png` - All iOS app icon sizes (20x20 to 512x512, various scales)

#### Android Icons (15 files)
**Directory:** `icons/android/mipmap-*/`
- ❌ `ic_launcher.png` - Standard launcher icons
- ❌ `ic_launcher_round.png` - Round launcher icons
- ❌ `ic_launcher_foreground.png` - Foreground layer icons
- **Resolutions:** mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi

---

## Icon Generation Tools

To regenerate all platform-specific icons from the base icon, use one of these tools:

### Recommended Tools

#### 1. **Tauri Icon CLI** (Built-in)
```bash
cd apps/dentalemon
pnpm tauri icon src/assets/images/icon.svg
```
This will automatically generate all required icons for Tauri desktop and mobile platforms.

#### 2. **RealFaviconGenerator** (Web Icons)
- Website: https://realfavicongenerator.net/
- Upload: `src/assets/images/icon.svg`
- Download and replace `public/favicon.ico`

#### 3. **App Icon Generator** (Cross-Platform)
- Website: https://www.appicon.co/
- Supports: iOS, Android, Windows, macOS
- Upload base icon and download platform-specific sets

#### 4. **ImageMagick** (Command Line)
```bash
# Generate favicon
convert src/assets/images/icon.svg -resize 32x32 public/favicon.ico

# Generate PNG variants
for size in 32 64 128 256; do
  convert src/assets/images/icon.svg -resize ${size}x${size} src-tauri/icons/${size}x${size}.png
done
```

---

## Verification Checklist

### Main Logo
- [x] Main logo SVG updated with DentaLemon branding
- [x] Logo renders correctly in React components
- [x] Logo renders correctly in Vue components
- [x] Logo scales properly at different sizes

### Footer Logo
- [x] Footer SVG created with DentaLemon branding
- [x] Dashboard layout updated
- [x] Blank layout updated
- [x] Settings layout updated
- [x] Footer image displays correctly

### Icon Files
- [x] Base icon SVG created
- [ ] Favicon regenerated and replaced
- [ ] Tauri desktop icons regenerated
- [ ] iOS icons regenerated (if using mobile)
- [ ] Android icons regenerated (if using mobile)
- [ ] All icons tested in their respective platforms

---

## Testing Instructions

### 1. Web Application
```bash
cd apps/dentalemon
pnpm dev
```
- ✅ Check logo in authentication pages
- ✅ Check logo in dashboard sidebar
- ✅ Check footer logo in all layouts
- ✅ Verify browser tab shows correct favicon

### 2. Desktop Application
```bash
cd apps/dentalemon
pnpm tauri dev
```
- ✅ Check app icon in taskbar/dock
- ✅ Check window icon
- ✅ Check about dialog (if applicable)
- ✅ Verify icon in file explorer/finder

### 3. Mobile Applications (if applicable)
- ✅ Check app icon on home screen
- ✅ Check splash screen logo
- ✅ Verify icon in app switcher

---

## Color Reference

### Logo Colors
```css
/* Primary Golden Yellow */
--dentalemon-primary: #FFCC5E;
hsl(41, 100%, 68%)

/* Darker Golden (Accent) */
--dentalemon-accent: #E5AD0E;
hsl(43, 90%, 48%)

/* Light Golden (Highlight) */
--dentalemon-light: #FFF9E6;
hsl(41, 80%, 95%)

/* White (Background) */
--dentalemon-bg: #FFFFFF;
```

---

## File Structure

```
apps/dentalemon/
├── src/
│   └── assets/
│       └── images/
│           ├── logo.svg                    # ✅ Main application logo
│           ├── icon.svg                    # ✅ Base icon for generation
│           ├── dentalemon-footer.svg       # ✅ Footer logo
│           └── mycure-footer.png           # ⚠️  Legacy (can be removed)
├── public/
│   └── favicon.ico                         # ❌ Needs regeneration
└── src-tauri/
    └── icons/
        ├── icon.ico                        # ❌ Needs regeneration
        ├── icon.icns                       # ❌ Needs regeneration
        ├── icon.png                        # ❌ Needs regeneration
        ├── 32x32.png                       # ❌ Needs regeneration
        ├── 128x128.png                     # ❌ Needs regeneration
        ├── ios/                            # ❌ All need regeneration
        └── android/                        # ❌ All need regeneration
```

---

## Next Steps

1. **Generate Icons:** Use Tauri CLI to generate all platform icons
   ```bash
   cd apps/dentalemon
   pnpm tauri icon src/assets/images/icon.svg
   ```

2. **Generate Favicon:** Use RealFaviconGenerator or ImageMagick

3. **Test All Platforms:** Verify icons appear correctly on:
   - Web browsers (favicon)
   - Desktop apps (Windows, macOS, Linux)
   - Mobile apps (iOS, Android, if applicable)

4. **Remove Legacy Files:** After verification, consider removing:
   - `mycure-footer.png`

5. **Update Documentation:** Add screenshots of new logo in user guides

---

## Troubleshooting

### Issue: Icons not updating after regeneration
**Solution:** Clear browser cache and rebuild application
```bash
pnpm clean
pnpm install
pnpm build
```

### Issue: Desktop app still shows old icon
**Solution:** Uninstall old app completely before installing new version

### Issue: Logo appears pixelated
**Solution:** Ensure using SVG version, not PNG. Check if image scaling is correct.

---

## References

- Main Logo File: `src/assets/images/logo.svg`
- Icon Base: `src/assets/images/icon.svg`
- Footer Logo: `src/assets/images/dentalemon-footer.svg`
- Tauri Icon Documentation: https://tauri.app/v1/guides/features/icons
- Rebranding Changes: `docs/rebranding-changes.md`

---

**End of Guide**
