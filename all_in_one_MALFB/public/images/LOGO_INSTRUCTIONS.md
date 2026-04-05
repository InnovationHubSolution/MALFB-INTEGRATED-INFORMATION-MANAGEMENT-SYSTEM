# Logo Replacement Instructions

## Current Status
Placeholder logos have been created with transparent backgrounds. Replace them with the official high-quality logos.

## Files to Replace

### 1. MALFB Ministry Logo
- **File:** `malfb-logo.png`
- **Current:** Placeholder circular logo
- **Replace with:** Official MALFB circular logo showing agriculture, livestock, forestry, and biosecurity elements
- **Recommended specs:**
  - Format: PNG with transparency (RGBA)
  - Dimensions: 400x400px minimum (will auto-scale)
  - Background: Transparent
  - File size: Under 100KB for optimal loading

### 2. Vanuatu Coat of Arms
- **File:** `vanuatu-coat-of-arms.png`
- **Current:** Placeholder with text
- **Replace with:** Official Vanuatu coat of arms (warrior with spear, boar's tusk, palm fronds, "LONG GOD YUMI STANAP" banner)
- **Recommended specs:**
  - Format: PNG with transparency (RGBA)
  - Dimensions: 400x500px minimum (will auto-scale)
  - Background: Transparent
  - File size: Under 100KB for optimal loading

## How to Replace

1. Prepare your logo files (ensure transparent background)
2. Rename them exactly as:
   - `malfb-logo.png`
   - `vanuatu-coat-of-arms.png`
3. Upload to: `/root/all_in_one_MALFB/all_in_one_MALFB/public/images/`
4. Overwrite the existing placeholder files
5. Refresh the browser to see changes

## Optimization Tips

If your logos are too large, optimize them:

```bash
# Optimize with ImageMagick (preserve transparency)
convert malfb-logo.png -resize 400x400 -quality 85 malfb-logo-optimized.png
convert vanuatu-coat-of-arms.png -resize 400x500 -quality 85 vanuatu-coat-of-arms-optimized.png

# Or use pngquant for better compression
pngquant --quality=65-80 malfb-logo.png
pngquant --quality=65-80 vanuatu-coat-of-arms.png
```

## Live Preview
View at: https://malfintergratedims.innovatelhubltd.com/
