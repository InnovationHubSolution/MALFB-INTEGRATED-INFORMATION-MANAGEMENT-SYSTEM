#!/bin/bash

# Create MALFB Ministry Logo placeholder (circular, transparent background)
convert -size 400x400 xc:none \
  -fill "#2D5A3E" -draw "circle 200,200 200,50" \
  -fill white -pointsize 24 -gravity center \
  -annotate +0-120 "MINISTRY OF" \
  -annotate +0-90 "AGRICULTURE" \
  -annotate +0-60 "LIVESTOCK" \
  -annotate +0-30 "FORESTRY &" \
  -annotate +0+0 "BIOSECURITY" \
  -fill "#D4AF37" -pointsize 32 -font DejaVu-Sans-Bold \
  -annotate +0+100 "MALFB" \
  malfb-logo.png

# Create Vanuatu Coat of Arms placeholder (transparent background)
convert -size 400x500 xc:none \
  -fill "#8B4513" -draw "ellipse 200,250 120,150 0,360" \
  -fill "#D4AF37" -pointsize 28 -gravity center \
  -annotate +0+220 "LONG GOD" \
  -annotate +0+250 "YUMI STANAP" \
  vanuatu-coat-of-arms.png

echo "Placeholder logos created successfully!"
