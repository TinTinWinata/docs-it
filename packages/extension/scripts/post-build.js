#!/usr/bin/env node

import { copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs';
import { resolve, dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, '..');
const srcDir = resolve(projectRoot, 'src');
const distDir = resolve(projectRoot, 'dist');

console.log('🔧 Post-build: Copying extension assets...');

// Helper function to copy directory recursively
function copyDirRecursive(src, dest) {
  if (!existsSync(src)) {
    console.log(`⚠️  Source directory not found: ${src}`);
    return;
  }
  
  if (!existsSync(dest)) {
    mkdirSync(dest, { recursive: true });
  }
  
  const entries = readdirSync(src);
  
  for (const entry of entries) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    
    if (statSync(srcPath).isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
      console.log(`✅ Copied: ${entry}`);
    }
  }
}

// Helper function to copy file if it exists
function copyIfExists(src, dest, description) {
  if (existsSync(src)) {
    const destDir = dirname(dest);
    if (!existsSync(destDir)) {
      mkdirSync(destDir, { recursive: true });
    }
    copyFileSync(src, dest);
    console.log(`✅ Copied: ${description}`);
    return true;
  } else {
    console.log(`⚠️  Missing: ${description} (${src})`);
    return false;
  }
}

// 1. Copy manifest.json
copyIfExists(
  resolve(srcDir, 'manifest.json'),
  resolve(distDir, 'manifest.json'),
  'manifest.json'
);

// 2. Copy all content scripts (individual files)
const contentSrc = resolve(srcDir, 'content');
const contentDist = resolve(distDir, 'content');
if (existsSync(contentSrc)) {
  const contentFiles = readdirSync(contentSrc).filter(f => f.endsWith('.js'));
  for (const file of contentFiles) {
    copyIfExists(
      resolve(contentSrc, file),
      resolve(contentDist, file),
      `content/${file}`
    );
  }
}

// 3. Copy HTML and CSS files for options and sidepanel
const uiComponents = ['options', 'sidepanel'];
for (const component of uiComponents) {
  const componentSrc = resolve(srcDir, component);
  const componentDist = resolve(distDir, component);
  
  if (existsSync(componentSrc)) {
    const files = readdirSync(componentSrc).filter(f => 
      f.endsWith('.html') || f.endsWith('.css')
    );
    
    for (const file of files) {
      copyIfExists(
        resolve(componentSrc, file),
        resolve(componentDist, file),
        `${component}/${file}`
      );
    }
  }
}

// 4. Copy welcome.html
copyIfExists(
  resolve(srcDir, 'welcome.html'),
  resolve(distDir, 'welcome.html'),
  'welcome.html'
);

// 5. Copy shared directory (already copied by build, but ensure it's there)
const sharedSrc = resolve(srcDir, 'shared');
const sharedDist = resolve(distDir, 'shared');
if (existsSync(sharedSrc)) {
  copyDirRecursive(sharedSrc, sharedDist);
}

// 6. Handle icons - Copy PNG icons
const iconsSrc = resolve(srcDir, 'assets', 'icons');
const iconsDist = resolve(distDir, 'assets', 'icons');

if (existsSync(iconsSrc)) {
  copyDirRecursive(iconsSrc, iconsDist);
  
  // Check if required PNG icons exist
  const requiredIcons = ['icon16.png', 'icon32.png', 'icon48.png', 'icon128.png'];
  const missingIcons = requiredIcons.filter(icon => 
    !existsSync(resolve(iconsDist, icon))
  );
  
  if (missingIcons.length > 0) {
    console.log('⚠️  Missing PNG icons:', missingIcons.join(', '));
    
    // Use the main icon.png as fallback for all sizes
    const mainIcon = resolve(iconsSrc, 'icon.png');
    if (existsSync(mainIcon)) {
      console.log('📝 Using icon.png for all icon sizes');
      for (const icon of missingIcons) {
        copyFileSync(mainIcon, resolve(iconsDist, icon));
        console.log(`✅ Created: ${icon} (from icon.png)`);
      }
    } else {
      console.log('⚠️  No icon.png found - please add your icon file');
    }
  } else {
    console.log('✅ All required PNG icons are present');
  }
} else {
  console.log('⚠️  No icons directory found');
}

console.log('✨ Post-build complete!');
