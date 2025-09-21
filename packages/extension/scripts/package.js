#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const archiver = require('archiver');
const { execSync } = require('child_process');

class ExtensionPackager {
  constructor() {
    this.rootDir = path.resolve(__dirname, '..');
    this.distDir = path.join(this.rootDir, 'dist');
    this.packageDir = path.join(this.rootDir, 'package');
    this.manifestPath = path.join(this.distDir, 'manifest.json');
  }

  async package() {
    console.log('📦 Starting extension packaging process...\n');

    try {
      // Clean up previous builds
      await this.clean();

      // Build the extension
      await this.build();

      // Validate the build
      await this.validate();

      // Create package directory
      await this.createPackageDir();

      // Copy built files
      await this.copyBuiltFiles();

      // Generate version info
      await this.generateVersionInfo();

      // Create ZIP archive
      await this.createZip();

      // Create package manifest
      await this.createPackageManifest();

      console.log('✅ Extension packaging completed successfully!');
      console.log(`📁 Package location: ${this.packageDir}`);
      console.log(`📦 ZIP file: ${path.join(this.packageDir, 'extension.zip')}`);

    } catch (error) {
      console.error('❌ Packaging failed:', error.message);
      process.exit(1);
    }
  }

  async clean() {
    console.log('🧹 Cleaning up previous builds...');

    const dirsToClean = [this.distDir, this.packageDir];

    for (const dir of dirsToClean) {
      if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }
  }

  async build() {
    console.log('🔨 Building extension...');

    try {
      execSync('npm run build', {
        cwd: this.rootDir,
        stdio: 'inherit'
      });
    } catch (error) {
      throw new Error('Build failed');
    }
  }

  async validate() {
    console.log('🔍 Validating build output...');

    if (!fs.existsSync(this.distDir)) {
      throw new Error('Build directory does not exist');
    }

    if (!fs.existsSync(this.manifestPath)) {
      throw new Error('manifest.json not found in build output');
    }

    // Validate manifest
    const manifest = JSON.parse(fs.readFileSync(this.manifestPath, 'utf8'));
    const requiredFields = ['manifest_version', 'name', 'version'];

    for (const field of requiredFields) {
      if (!manifest[field]) {
        throw new Error(`Required field '${field}' missing from manifest.json`);
      }
    }

    if (manifest.manifest_version !== 3) {
      throw new Error('Manifest version must be 3');
    }

    console.log('✅ Build validation passed');
  }

  async createPackageDir() {
    console.log('📁 Creating package directory...');

    if (!fs.existsSync(this.packageDir)) {
      fs.mkdirSync(this.packageDir, { recursive: true });
    }
  }

  async copyBuiltFiles() {
    console.log('📋 Copying built files...');

    const copyRecursive = (src, dest) => {
      if (!fs.existsSync(src)) return;

      const stats = fs.statSync(src);

      if (stats.isDirectory()) {
        fs.mkdirSync(dest, { recursive: true });
        const files = fs.readdirSync(src);

        for (const file of files) {
          copyRecursive(path.join(src, file), path.join(dest, file));
        }
      } else {
        fs.copyFileSync(src, dest);
      }
    };

    copyRecursive(this.distDir, this.packageDir);
  }

  async generateVersionInfo() {
    console.log('📝 Generating version info...');

    const manifest = JSON.parse(fs.readFileSync(this.manifestPath, 'utf8'));
    const packageJson = JSON.parse(fs.readFileSync(
      path.join(this.rootDir, 'package.json'), 'utf8'
    ));

    const versionInfo = {
      version: manifest.version,
      name: manifest.name,
      description: manifest.description,
      packageVersion: packageJson.version,
      buildTime: new Date().toISOString(),
      buildHash: this.generateBuildHash(),
      files: this.listFiles(this.packageDir)
    };

    fs.writeFileSync(
      path.join(this.packageDir, 'version.json'),
      JSON.stringify(versionInfo, null, 2)
    );
  }

  generateBuildHash() {
    const crypto = require('crypto');
    const hash = crypto.createHash('sha256');

    // Hash all files in dist directory
    const hashFiles = (dir) => {
      if (!fs.existsSync(dir)) return;

      const files = fs.readdirSync(dir);

      for (const file of files) {
        const filePath = path.join(dir, file);
        const stats = fs.statSync(filePath);

        if (stats.isDirectory()) {
          hashFiles(filePath);
        } else {
          const content = fs.readFileSync(filePath);
          hash.update(content);
        }
      }
    };

    hashFiles(this.distDir);
    return hash.digest('hex').substring(0, 8);
  }

  listFiles(dir) {
    const files = [];
    const list = (currentDir) => {
      const items = fs.readdirSync(currentDir);

      for (const item of items) {
        const itemPath = path.join(currentDir, item);
        const stats = fs.statSync(itemPath);

        if (stats.isDirectory()) {
          list(itemPath);
        } else {
          files.push(path.relative(dir, itemPath).replace(/\\/g, '/'));
        }
      }
    };

    list(dir);
    return files.sort();
  }

  async createZip() {
    console.log('📦 Creating ZIP archive...');

    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(path.join(this.packageDir, 'extension.zip'));
      const archive = archiver('zip', {
        zlib: { level: 9 }
      });

      output.on('close', () => {
        console.log(`✅ ZIP created: ${archive.pointer()} total bytes`);
        resolve();
      });

      archive.on('error', (err) => {
        reject(err);
      });

      archive.pipe(output);

      // Add all files from package directory (except version.json and the zip itself)
      const files = this.listFiles(this.packageDir);
      for (const file of files) {
        if (file !== 'version.json' && !file.endsWith('.zip')) {
          const filePath = path.join(this.packageDir, file);
          archive.file(filePath, { name: file });
        }
      }

      archive.finalize();
    });
  }

  async createPackageManifest() {
    console.log('📋 Creating package manifest...');

    const manifest = JSON.parse(fs.readFileSync(this.manifestPath, 'utf8'));
    const versionInfo = JSON.parse(fs.readFileSync(
      path.join(this.packageDir, 'version.json'), 'utf8'
    ));

    const packageManifest = {
      extension: {
        name: manifest.name,
        version: manifest.version,
        description: manifest.description,
        author: manifest.author || 'Docs-It Team',
        homepage_url: manifest.homepage_url
      },
      build: {
        packageVersion: versionInfo.packageVersion,
        buildTime: versionInfo.buildTime,
        buildHash: versionInfo.buildHash,
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch
      },
      files: {
        total: versionInfo.files.length,
        included: versionInfo.files.filter(f => !f.endsWith('.json')).length,
        assets: versionInfo.files.filter(f => f.startsWith('assets/')).length
      },
      size: {
        zip: fs.statSync(path.join(this.packageDir, 'extension.zip')).size
      },
      chromeWebStore: {
        requiresReview: true,
        category: 'Productivity',
        languages: ['en']
      },
      created: new Date().toISOString()
    };

    fs.writeFileSync(
      path.join(this.packageDir, 'package-manifest.json'),
      JSON.stringify(packageManifest, null, 2)
    );
  }
}

// Run packaging if called directly
if (require.main === module) {
  const packager = new ExtensionPackager();
  packager.package().catch(console.error);
}

module.exports = ExtensionPackager;