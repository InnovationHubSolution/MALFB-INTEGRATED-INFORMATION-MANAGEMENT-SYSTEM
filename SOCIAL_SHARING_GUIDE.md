# Social Media Sharing Setup

## ✅ What's Been Added

Your MALFB system now has complete social media sharing support!

### Features Implemented:

1. **Open Graph Meta Tags** (Facebook, WhatsApp, LinkedIn, etc.)
   - Custom title: "MALFB - Integrated Information Management System"
   - Professional description
   - MALFB ministry logo image (1200x630px)
   - Proper URL structure

2. **Twitter Card Support**
   - Large image card format
   - Optimized for Twitter sharing

3. **Favicons** (Browser tabs and bookmarks)
   - favicon.ico (32x32, 16x16)
   - Apple touch icon (180x180)
   - Android Chrome icons (192x192, 512x512)

4. **PWA Support**
   - Web manifest for "Add to Home Screen"
   - Custom theme color (#1a3a52)

## 📱 How It Works

When you share any of these links:
- https://malfintergratedims.innovatelhubltd.com/
- https://malfintergratedims.innovatelhubltd.com/departments.html

The preview will show:
- **Image:** MALFB Ministry Logo
- **Title:** MALFB - Integrated Information Management System
- **Description:** Ministry of Agriculture, Livestock, Forestry & Biosecurity

## 🔄 Cache Clearing

If you shared the link before and it's not showing the logo, you need to clear the social media cache:

### WhatsApp
- Wait 24-48 hours for cache to clear automatically, OR
- Send the link with a query parameter: `https://malfintergratedims.innovatelhubltd.com/?v=2`

### Facebook
1. Go to: https://developers.facebook.com/tools/debug/
2. Enter your URL
3. Click "Scrape Again" to refresh the cache

### Twitter
1. Go to: https://cards-dev.twitter.com/validator
2. Enter your URL
3. Click "Preview Card"

### LinkedIn
1. Go to: https://www.linkedin.com/post-inspector/
2. Enter your URL
3. Click "Inspect"

## 🎨 Social Sharing Image

Location: `/public/images/malfb-social-share.png`

Current version is a placeholder. To use your official logo:
1. Create a 1200x630px image with:
   - MALFB logo centered
   - Blue background (#1a3a52)
   - Title text
2. Replace the file at: `/root/all_in_one_MALFB/all_in_one_MALFB/public/images/malfb-social-share.png`

## ✨ Testing

Test your sharing preview:
1. Open WhatsApp/Messenger
2. Send this link to yourself: https://malfintergratedims.innovatelhubltd.com/
3. You should see the MALFB logo, title, and description

## 📊 What Gets Shared

### Main Page (index.html)
- **Title:** MALFB - Integrated Information Management System
- **Description:** Official IMS for the Ministry of Agriculture, Livestock, Forestry & Biosecurity - Government of Vanuatu
- **Image:** MALFB social sharing image

### Departments Page
- **Title:** Select Department - MALFB
- **Description:** Select your department to access the MALFB Integrated Information Management System
- **Image:** Same MALFB logo

## 🔧 Technical Details

Files created:
- `/public/favicon.ico` - Browser favicon
- `/public/apple-touch-icon.png` - iOS bookmark icon
- `/public/android-chrome-192x192.png` - Android icon
- `/public/android-chrome-512x512.png` - Android high-res icon
- `/public/site.webmanifest` - PWA manifest
- `/public/images/malfb-social-share.png` - Social sharing image

Meta tags added to:
- `index.html` (main page)
- `departments.html` (department selection)

All deployed and live! 🚀
