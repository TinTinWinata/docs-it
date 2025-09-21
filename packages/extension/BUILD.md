# Extension Build Guide

## Prerequisites

- Node.js 16+
- npm or yarn

## Development Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

This will build the extension and watch for changes.

## Building for Production

1. Clean previous builds:
```bash
npm run clean
```

2. Build the extension:
```bash
npm run build
```

3. Package for distribution:
```bash
npm run package
```

## Loading Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked"
4. Select the `dist` directory

## Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Run tests with coverage:
```bash
npm run test:coverage
```

## Linting and Formatting

Check for linting errors:
```bash
npm run lint
```

Fix linting errors:
```bash
npm run lint:fix
```

Format code:
```bash
npm run format
```

## Package Structure

After building, the `dist` directory will contain:

```
dist/
├── manifest.json
├── background.js
├── content.js
├── popup/
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── options/
│   ├── options.html
│   ├── options.css
│   └── options.js
├── shared/
│   ├── constants.js
│   ├── storage.js
│   └── api.js
├── assets/
│   └── icons/
└── welcome.html
```

## Chrome Web Store Submission

1. Build and package the extension:
```bash
npm run package
```

2. Review the `package/` directory contents
3. Upload `extension.zip` to the Chrome Web Store
4. Follow the checklist in `CHROME_WEB_STORE_CHECKLIST.md`

## Troubleshooting

### Build Errors
- Make sure all dependencies are installed
- Check that Node.js version is 16+
- Clear `node_modules` and `dist` directories

### Extension Loading Errors
- Check manifest.json for syntax errors
- Ensure all required files are present
- Verify file paths in manifest.json

### Runtime Errors
- Check Chrome DevTools console for errors
- Verify Chrome extension permissions
- Check background service worker logs