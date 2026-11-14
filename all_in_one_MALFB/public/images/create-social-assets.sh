#!/bin/bash

# Create social sharing image (1200x630 for Open Graph)
convert -size 1200x630 xc:"#1a3a52" \
  -gravity center \
  \( malfb-logo.png -resize 300x300 \) -composite \
  -fill white -pointsize 48 -font DejaVu-Sans-Bold \
  -gravity north -annotate +0+450 "MALFB" \
  -pointsize 28 -font DejaVu-Sans \
  -annotate +0+510 "Integrated Information Management System" \
  -pointsize 20 \
  -annotate +0+550 "Ministry of Agriculture, Livestock, Forestry & Biosecurity" \
  malfb-social-share.png

# Create favicon.ico (32x32 and 16x16)
convert malfb-logo.png -resize 32x32 -background none -flatten favicon-32.png
convert malfb-logo.png -resize 16x16 -background none -flatten favicon-16.png
convert favicon-32.png favicon-16.png ../favicon.ico

# Create apple-touch-icon (180x180)
convert malfb-logo.png -resize 180x180 -background none -flatten ../apple-touch-icon.png

# Create android-chrome icons
convert malfb-logo.png -resize 192x192 -background none -flatten ../android-chrome-192x192.png
convert malfb-logo.png -resize 512x512 -background none -flatten ../android-chrome-512x512.png

echo "Social media assets and favicons created successfully!"
