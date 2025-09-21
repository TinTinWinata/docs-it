# Extension Icons and Assets

## Icon Generation

This directory contains the icon assets for the Docs-It Chrome extension.

### Required Icons

Chrome Web Store requires icons in the following sizes:
- 16x16 pixels - Used in the extension toolbar
- 32x32 pixels - Used in the Chrome Web Store
- 48x48 pixels - Used in the extension management page
- 128x128 pixels - Used in the Chrome Web Store

### How to Generate Icons

#### Method 1: Using Online Tools
1. Use `icon.svg` as the base design
2. Upload to online SVG to PNG converters like:
   - https://convertio.co/svg-png/
   - https://cloudconvert.com/svg-to-png
3. Generate images in sizes: 16x16, 32x32, 48x48, 128x128
4. Save them as `icon16.png`, `icon32.png`, `icon48.png`, `icon128.png`

#### Method 2: Using Design Software
1. Open `icon.svg` in Adobe Illustrator, Figma, or Inkscape
2. Export as PNG in the required sizes
3. Save to the `icons/` directory

#### Method 3: Using Node.js Canvas (if available)
```bash
npm install canvas
node generate-icons.js
```

### Icon Design Guidelines

- **Primary Colors**: Use the gradient from #667eea to #764ba2
- **Symbol**: "D" for Docs-It with document and camera elements
- **Style**: Modern, clean, and professional
- **Visibility**: Clear and recognizable at small sizes
- **Background**: Gradient background with white overlay elements

### Additional Assets

The extension also uses:
- Welcome page (`../welcome.html`)
- Popup interface (`../popup/`)
- Options page (`../options/`)

### Chrome Web Store Requirements

When submitting to the Chrome Web Store, ensure:
- All icons are in PNG format
- Icons are exactly the specified sizes
- No transparency issues
- Professional appearance that matches the extension's purpose
- Icons work well on both light and dark backgrounds