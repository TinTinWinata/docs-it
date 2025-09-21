// Document preview and editing interface
import { storage } from '../shared/storage.js';

class DocumentEditor {
  constructor(documentGenerator) {
    this.documentGenerator = documentGenerator;
    this.editorPanel = null;
    this.previewPanel = null;
    this.currentDocument = null;
    this.editMode = false;
    this.selectedStep = null;
    this.undoStack = [];
    this.redoStack = [];
    this.autoSaveTimer = null;
    this.collaborationMode = false;
    this.searchResults = [];
    this.currentSearch = null;

    this.initialize();
  }

  initialize() {
    this.createEditorPanel();
    this.createPreviewPanel();
    this.createToolbar();
    this.setupEventListeners();
    this.setupKeyboardShortcuts();
  }

  createEditorPanel() {
    this.editorPanel = document.createElement('div');
    this.editorPanel.className = 'docs-it-document-editor';
    this.editorPanel.style.cssText = `
      position: fixed;
      left: -500px;
      top: 0;
      width: 500px;
      height: 100vh;
      background: white;
      box-shadow: 4px 0 12px rgba(0, 0, 0, 0.15);
      z-index: 2147483646;
      transition: left 0.3s ease;
      display: flex;
      flex-direction: column;
    `;

    this.editorPanel.innerHTML = `
      <div class="docs-it-editor-header" style="
        padding: 16px;
        border-bottom: 1px solid #e0e0e0;
        background: #f5f5f5;
        display: flex;
        justify-content: space-between;
        align-items: center;
      ">
        <h3 style="margin: 0; font-size: 18px; color: #333;">Document Editor</h3>
        <div style="display: flex; gap: 8px;">
          <button class="docs-it-toggle-preview" style="
            padding: 6px 12px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background: white;
            cursor: pointer;
            font-size: 12px;
          ">Preview</button>
          <button class="docs-it-close-editor" style="
            padding: 6px 12px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background: white;
            cursor: pointer;
            font-size: 12px;
          ">×</button>
        </div>
      </div>

      <div class="docs-it-editor-toolbar" style="
        padding: 12px 16px;
        border-bottom: 1px solid #e0e0e0;
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      ">
        <button class="docs-it-save-btn" style="
          padding: 6px 12px;
          border: 1px solid #2196F3;
          border-radius: 4px;
          background: #2196F3;
          color: white;
          cursor: pointer;
          font-size: 12px;
        ">Save</button>
        <button class="docs-it-undo-btn" style="
          padding: 6px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          cursor: pointer;
          font-size: 12px;
        ">Undo</button>
        <button class="docs-it-redo-btn" style="
          padding: 6px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          cursor: pointer;
          font-size: 12px;
        ">Redo</button>
        <button class="docs-it-export-btn" style="
          padding: 6px 12px;
          border: 1px solid #4CAF50;
          border-radius: 4px;
          background: #4CAF50;
          color: white;
          cursor: pointer;
          font-size: 12px;
        ">Export</button>
        <div style="flex: 1;"></div>
        <input type="text" placeholder="Search document..." class="docs-it-search-input" style="
          padding: 6px 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 12px;
          width: 150px;
        ">
      </div>

      <div class="docs-it-editor-content" style="
        flex: 1;
        overflow-y: auto;
        padding: 16px;
      ">
        <div class="docs-it-document-info" style="
          margin-bottom: 20px;
          padding: 16px;
          background: #f8f9fa;
          border-radius: 8px;
        ">
          <div class="docs-it-form-group" style="margin-bottom: 12px;">
            <label style="display: block; margin-bottom: 4px; font-weight: 500; font-size: 14px;">Title</label>
            <input type="text" class="docs-it-title-input" style="
              width: 100%;
              padding: 8px;
              border: 1px solid #ddd;
              border-radius: 4px;
              font-size: 14px;
            " placeholder="Document title">
          </div>
          <div class="docs-it-form-group" style="margin-bottom: 12px;">
            <label style="display: block; margin-bottom: 4px; font-weight: 500; font-size: 14px;">Description</label>
            <textarea class="docs-it-description-input" style="
              width: 100%;
              padding: 8px;
              border: 1px solid #ddd;
              border-radius: 4px;
              font-size: 14px;
              min-height: 60px;
              resize: vertical;
            " placeholder="Document description"></textarea>
          </div>
          <div class="docs-it-form-group">
            <label style="display: block; margin-bottom: 4px; font-weight: 500; font-size: 14px;">Template</label>
            <select class="docs-it-template-select" style="
              width: 100%;
              padding: 8px;
              border: 1px solid #ddd;
              border-radius: 4px;
              font-size: 14px;
            ">
              <option value="professional">Professional</option>
              <option value="quick-start">Quick Start</option>
              <option value="technical">Technical</option>
            </select>
          </div>
        </div>

        <div class="docs-it-steps-editor" style="
          margin-bottom: 20px;
        ">
          <h4 style="margin: 0 0 12px 0; font-size: 16px; color: #333;">Steps</h4>
          <div class="docs-it-steps-list" style="
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            background: white;
          ">
            <!-- Steps will be populated here -->
          </div>
        </div>

        <div class="docs-it-sections-editor" style="
          margin-bottom: 20px;
        ">
          <h4 style="margin: 0 0 12px 0; font-size: 16px; color: #333;">Sections</h4>
          <div class="docs-it-sections-list" style="
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            background: white;
          ">
            <!-- Sections will be populated here -->
          </div>
        </div>

        <div class="docs-it-screenshots-editor" style="
          margin-bottom: 20px;
        ">
          <h4 style="margin: 0 0 12px 0; font-size: 16px; color: #333;">Screenshots</h4>
          <div class="docs-it-screenshots-list" style="
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            background: white;
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
            gap: 8px;
            padding: 8px;
          ">
            <!-- Screenshots will be populated here -->
          </div>
        </div>
      </div>

      <div class="docs-it-editor-footer" style="
        padding: 12px 16px;
        border-top: 1px solid #e0e0e0;
        background: #f5f5f5;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        color: #666;
      ">
        <span class="docs-it-word-count">0 words</span>
        <span class="docs-it-last-saved">Auto-saved: Never</span>
        <span class="docs-it-version">Version 1.0</span>
      </div>
    `;

    document.body.appendChild(this.editorPanel);
  }

  createPreviewPanel() {
    this.previewPanel = document.createElement('div');
    this.previewPanel.className = 'docs-it-document-preview';
    this.previewPanel.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: white;
      z-index: 2147483647;
      display: none;
      flex-direction: column;
    `;

    this.previewPanel.innerHTML = `
      <div class="docs-it-preview-header" style="
        padding: 16px;
        border-bottom: 1px solid #e0e0e0;
        background: #f5f5f5;
        display: flex;
        justify-content: space-between;
        align-items: center;
      ">
        <h3 style="margin: 0; font-size: 18px; color: #333;">Document Preview</h3>
        <div style="display: flex; gap: 8px;">
          <button class="docs-it-print-preview" style="
            padding: 6px 12px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background: white;
            cursor: pointer;
            font-size: 12px;
          ">Print</button>
          <button class="docs-it-close-preview" style="
            padding: 6px 12px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background: white;
            cursor: pointer;
            font-size: 12px;
          ">×</button>
        </div>
      </div>

      <div class="docs-it-preview-toolbar" style="
        padding: 12px 16px;
        border-bottom: 1px solid #e0e0e0;
        display: flex;
        gap: 8px;
        align-items: center;
      ">
        <span style="font-size: 12px; color: #666;">Format:</span>
        <select class="docs-it-preview-format" style="
          padding: 6px 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 12px;
        ">
          <option value="html">HTML</option>
          <option value="markdown">Markdown</option>
          <option value="plain">Plain Text</option>
        </select>
        <div style="flex: 1;"></div>
        <span class="docs-it-preview-stats" style="font-size: 12px; color: #666;">
          0 steps • 0 screenshots
        </span>
      </div>

      <div class="docs-it-preview-content" style="
        flex: 1;
        overflow-y: auto;
        padding: 40px;
        background: white;
      ">
        <!-- Preview content will be rendered here -->
      </div>
    `;

    document.body.appendChild(this.previewPanel);
  }

  createToolbar() {
    this.toolbar = document.createElement('div');
    this.toolbar.className = 'docs-it-document-toolbar';
    this.toolbar.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      padding: 8px;
      display: none;
      z-index: 2147483646;
      flex-direction: column;
      gap: 4px;
    `;

    this.toolbar.innerHTML = `
      <button class="docs-it-edit-document" style="
        width: 40px;
        height: 40px;
        border: 1px solid #ddd;
        border-radius: 4px;
        background: white;
        cursor: pointer;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
      " title="Edit Document">✏️</button>
      <button class="docs-it-preview-document" style="
        width: 40px;
        height: 40px;
        border: 1px solid #ddd;
        border-radius: 4px;
        background: white;
        cursor: pointer;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
      " title="Preview Document">👁️</button>
      <button class="docs-it-export-document" style="
        width: 40px;
        height: 40px;
        border: 1px solid #ddd;
        border-radius: 4px;
        background: white;
        cursor: pointer;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
      " title="Export Document">📤</button>
    `;

    document.body.appendChild(this.toolbar);
  }

  setupEventListeners() {
    // Editor panel controls
    const closeBtn = this.editorPanel.querySelector('.docs-it-close-editor');
    closeBtn.addEventListener('click', () => this.hide());

    const togglePreviewBtn = this.editorPanel.querySelector('.docs-it-toggle-preview');
    togglePreviewBtn.addEventListener('click', () => this.togglePreview());

    const saveBtn = this.editorPanel.querySelector('.docs-it-save-btn');
    saveBtn.addEventListener('click', () => this.saveDocument());

    const undoBtn = this.editorPanel.querySelector('.docs-it-undo-btn');
    undoBtn.addEventListener('click', () => this.undo());

    const redoBtn = this.editorPanel.querySelector('.docs-it-redo-btn');
    redoBtn.addEventListener('click', () => this.redo());

    const exportBtn = this.editorPanel.querySelector('.docs-it-export-btn');
    exportBtn.addEventListener('click', () => this.showExportDialog());

    // Document info inputs
    const titleInput = this.editorPanel.querySelector('.docs-it-title-input');
    titleInput.addEventListener('input', (e) => {
      this.updateDocumentInfo({ title: e.target.value });
    });

    const descriptionInput = this.editorPanel.querySelector('.docs-it-description-input');
    descriptionInput.addEventListener('input', (e) => {
      this.updateDocumentInfo({ description: e.target.value });
    });

    const templateSelect = this.editorPanel.querySelector('.docs-it-template-select');
    templateSelect.addEventListener('change', (e) => {
      this.updateDocumentInfo({ template: e.target.value });
    });

    // Search functionality
    const searchInput = this.editorPanel.querySelector('.docs-it-search-input');
    searchInput.addEventListener('input', (e) => {
      this.searchDocument(e.target.value);
    });

    // Preview panel controls
    const previewCloseBtn = this.previewPanel.querySelector('.docs-it-close-preview');
    previewCloseBtn.addEventListener('click', () => this.hidePreview());

    const printBtn = this.previewPanel.querySelector('.docs-it-print-preview');
    printBtn.addEventListener('click', () => this.printDocument());

    const formatSelect = this.previewPanel.querySelector('.docs-it-preview-format');
    formatSelect.addEventListener('change', (e) => {
      this.updatePreviewFormat(e.target.value);
    });

    // Toolbar controls
    const editBtn = this.toolbar.querySelector('.docs-it-edit-document');
    editBtn.addEventListener('click', () => this.show());

    const previewBtn = this.toolbar.querySelector('.docs-it-preview-document');
    previewBtn.addEventListener('click', () => this.showPreview());

    const toolbarExportBtn = this.toolbar.querySelector('.docs-it-export-document');
    toolbarExportBtn.addEventListener('click', () => this.showExportDialog());
  }

  setupKeyboardShortcuts() {
    const shortcuts = {
      's': (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          this.saveDocument();
        }
      },
      'z': (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (e.shiftKey) {
            this.redo();
          } else {
            this.undo();
          }
        }
      },
      'y': (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          this.redo();
        }
      },
      'f': (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const searchInput = this.editorPanel.querySelector('.docs-it-search-input');
          searchInput.focus();
        }
      },
      'p': (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          this.showPreview();
        }
      }
    };

    document.addEventListener('keydown', (e) => {
      if (this.isVisible() || this.isPreviewVisible()) {
        const handler = shortcuts[e.key];
        if (handler) {
          handler(e);
        }
      }
    });
  }

  show(document = null) {
    if (document) {
      this.currentDocument = document;
    } else {
      this.currentDocument = this.documentGenerator.getCurrentDocument();
    }

    if (!this.currentDocument) {
      console.warn('No document to edit');
      return;
    }

    this.editorPanel.style.left = '0';
    this.toolbar.style.display = 'flex';
    this.loadDocument();
    this.startAutoSave();
  }

  hide() {
    this.editorPanel.style.left = '-500px';
    this.toolbar.style.display = 'none';
    this.stopAutoSave();
  }

  isVisible() {
    return this.editorPanel.style.left === '0px';
  }

  showPreview() {
    if (!this.currentDocument) {
      console.warn('No document to preview');
      return;
    }

    this.previewPanel.style.display = 'flex';
    this.updatePreview();
  }

  hidePreview() {
    this.previewPanel.style.display = 'none';
  }

  isPreviewVisible() {
    return this.previewPanel.style.display === 'flex';
  }

  togglePreview() {
    if (this.isPreviewVisible()) {
      this.hidePreview();
    } else {
      this.showPreview();
    }
  }

  loadDocument() {
    if (!this.currentDocument) return;

    // Load document info
    const titleInput = this.editorPanel.querySelector('.docs-it-title-input');
    const descriptionInput = this.editorPanel.querySelector('.docs-it-description-input');
    const templateSelect = this.editorPanel.querySelector('.docs-it-template-select');

    titleInput.value = this.currentDocument.title || '';
    descriptionInput.value = this.currentDocument.description || '';
    templateSelect.value = this.currentDocument.template || 'professional';

    // Load steps
    this.loadSteps();

    // Load sections
    this.loadSections();

    // Load screenshots
    this.loadScreenshots();

    // Update stats
    this.updateStats();
  }

  loadSteps() {
    const stepsList = this.editorPanel.querySelector('.docs-it-steps-list');
    stepsList.innerHTML = '';

    if (!this.currentDocument.steps || this.currentDocument.steps.length === 0) {
      stepsList.innerHTML = '<p style="padding: 16px; color: #666; text-align: center;">No steps available</p>';
      return;
    }

    this.currentDocument.steps.forEach((step, index) => {
      const stepItem = this.createStepItem(step, index);
      stepsList.appendChild(stepItem);
    });
  }

  createStepItem(step, index) {
    const stepItem = document.createElement('div');
    stepItem.className = 'docs-it-step-item';
    stepItem.style.cssText = `
      padding: 12px;
      border-bottom: 1px solid #f0f0f0;
      cursor: pointer;
      transition: background-color 0.2s;
    `;

    stepItem.innerHTML = `
      <div style="display: flex; align-items: flex-start; gap: 8px;">
        <div style="flex: 1;">
          <div style="font-weight: 500; margin-bottom: 4px;">Step ${step.sequence}</div>
          <div style="font-size: 14px; color: #333; margin-bottom: 4px;">${step.description}</div>
          <div style="font-size: 12px; color: #666;">
            ${step.type} • ${new Date(step.timestamp).toLocaleTimeString()}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <button class="docs-it-edit-step" data-step-id="${step.id}" style="
            padding: 4px 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background: white;
            cursor: pointer;
            font-size: 11px;
          ">Edit</button>
          <button class="docs-it-delete-step" data-step-id="${step.id}" style="
            padding: 4px 8px;
            border: 1px solid #f44336;
            border-radius: 4px;
            background: #ffebee;
            color: #c62828;
            cursor: pointer;
            font-size: 11px;
          ">Delete</button>
        </div>
      </div>
    `;

    stepItem.addEventListener('click', (e) => {
      if (!e.target.closest('button')) {
        this.selectStep(step);
      }
    });

    const editBtn = stepItem.querySelector('.docs-it-edit-step');
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.editStep(step);
    });

    const deleteBtn = stepItem.querySelector('.docs-it-delete-step');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.deleteStep(step);
    });

    return stepItem;
  }

  loadSections() {
    const sectionsList = this.editorPanel.querySelector('.docs-it-sections-list');
    sectionsList.innerHTML = '';

    if (!this.currentDocument.sections || this.currentDocument.sections.length === 0) {
      sectionsList.innerHTML = '<p style="padding: 16px; color: #666; text-align: center;">No sections available</p>';
      return;
    }

    this.currentDocument.sections.forEach((section, index) => {
      const sectionItem = this.createSectionItem(section, index);
      sectionsList.appendChild(sectionItem);
    });
  }

  createSectionItem(section, index) {
    const sectionItem = document.createElement('div');
    sectionItem.className = 'docs-it-section-item';
    sectionItem.style.cssText = `
      padding: 12px;
      border-bottom: 1px solid #f0f0f0;
    `;

    sectionItem.innerHTML = `
      <div style="display: flex; align-items: flex-start; gap: 8px;">
        <div style="flex: 1;">
          <div style="font-weight: 500; margin-bottom: 4px;">${section.title}</div>
          <div style="font-size: 12px; color: #666; margin-bottom: 4px;">${section.description || 'No description'}</div>
          <div style="font-size: 12px; color: #666;">
            ${section.steps.length} steps • ${section.type}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <button class="docs-it-edit-section" data-section-id="${section.id}" style="
            padding: 4px 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background: white;
            cursor: pointer;
            font-size: 11px;
          ">Edit</button>
        </div>
      </div>
    `;

    const editBtn = sectionItem.querySelector('.docs-it-edit-section');
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.editSection(section);
    });

    return sectionItem;
  }

  loadScreenshots() {
    const screenshotsList = this.editorPanel.querySelector('.docs-it-screenshots-list');
    screenshotsList.innerHTML = '';

    if (!this.currentDocument.screenshots || this.currentDocument.screenshots.length === 0) {
      screenshotsList.innerHTML = '<p style="padding: 16px; color: #666; text-align: center; grid-column: 1 / -1;">No screenshots available</p>';
      return;
    }

    this.currentDocument.screenshots.forEach((screenshot, index) => {
      const screenshotItem = this.createScreenshotItem(screenshot, index);
      screenshotsList.appendChild(screenshotItem);
    });
  }

  createScreenshotItem(screenshot, index) {
    const screenshotItem = document.createElement('div');
    screenshotItem.className = 'docs-it-screenshot-item';
    screenshotItem.style.cssText = `
      position: relative;
      cursor: pointer;
      border-radius: 4px;
      overflow: hidden;
      aspect-ratio: 16/9;
    `;

    screenshotItem.innerHTML = `
      <img src="${screenshot.url || screenshot.dataUrl}" style="
        width: 100%;
        height: 100%;
        object-fit: cover;
        border: 2px solid #e0e0e0;
        border-radius: 4px;
      " alt="${screenshot.caption}">
      <div style="
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: rgba(0, 0, 0, 0.7);
        color: white;
        padding: 4px;
        font-size: 10px;
        text-align: center;
      ">${screenshot.caption}</div>
    `;

    screenshotItem.addEventListener('click', () => {
      this.selectScreenshot(screenshot);
    });

    return screenshotItem;
  }

  selectStep(step) {
    this.selectedStep = step;
    this.highlightStep(step);
  }

  highlightStep(step) {
    // Remove previous highlights
    document.querySelectorAll('.docs-it-step-item').forEach(item => {
      item.style.backgroundColor = '';
    });

    // Highlight selected step
    const stepItems = document.querySelectorAll('.docs-it-step-item');
    const stepIndex = this.currentDocument.steps.findIndex(s => s.id === step.id);
    if (stepIndex >= 0 && stepItems[stepIndex]) {
      stepItems[stepIndex].style.backgroundColor = '#e3f2fd';
    }
  }

  editStep(step) {
    const newDescription = prompt('Edit step description:', step.description);
    if (newDescription && newDescription !== step.description) {
      this.updateStep(step.id, { description: newDescription });
    }
  }

  deleteStep(step) {
    if (confirm(`Are you sure you want to delete step ${step.sequence}?`)) {
      this.removeStep(step.id);
    }
  }

  editSection(section) {
    const newTitle = prompt('Edit section title:', section.title);
    if (newTitle && newTitle !== section.title) {
      this.updateSection(section.id, { title: newTitle });
    }
  }

  selectScreenshot(screenshot) {
    // Show screenshot in preview
    this.showScreenshotPreview(screenshot);
  }

  showScreenshotPreview(screenshot) {
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.9);
      z-index: 2147483648;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    modal.innerHTML = `
      <div style="max-width: 90%; max-height: 90%; position: relative;">
        <img src="${screenshot.url || screenshot.dataUrl}" style="
          max-width: 100%;
          max-height: 100%;
          border-radius: 8px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        " alt="${screenshot.caption}">
        <button style="
          position: absolute;
          top: 20px;
          right: 20px;
          padding: 8px 16px;
          background: rgba(255, 255, 255, 0.9);
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        ">Close</button>
        <div style="
          position: absolute;
          bottom: 20px;
          left: 20px;
          background: rgba(0, 0, 0, 0.8);
          color: white;
          padding: 12px;
          border-radius: 4px;
          font-size: 12px;
          max-width: 400px;
        ">
          <div><strong>Trigger:</strong> ${screenshot.trigger}</div>
          <div><strong>Size:</strong> ${screenshot.width} × ${screenshot.height}</div>
          <div><strong>Format:</strong> ${screenshot.format}</div>
          <div><strong>Caption:</strong> ${screenshot.caption}</div>
        </div>
      </div>
    `;

    const closeBtn = modal.querySelector('button');
    closeBtn.addEventListener('click', () => {
      document.body.removeChild(modal);
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal);
      }
    });

    document.body.appendChild(modal);
  }

  updateDocumentInfo(updates) {
    if (!this.currentDocument) return;

    const oldValues = {};
    Object.keys(updates).forEach(key => {
      oldValues[key] = this.currentDocument[key];
    });

    Object.assign(this.currentDocument, updates);

    this.addToUndoStack({
      type: 'document_info_update',
      oldValues,
      newValues: updates,
      timestamp: Date.now()
    });

    this.triggerAutoSave();
    this.updateStats();
  }

  updateStep(stepId, updates) {
    if (!this.currentDocument) return;

    const step = this.currentDocument.steps.find(s => s.id === stepId);
    if (!step) return;

    const oldValues = {};
    Object.keys(updates).forEach(key => {
      oldValues[key] = step[key];
    });

    Object.assign(step, updates);

    this.addToUndoStack({
      type: 'step_update',
      stepId,
      oldValues,
      newValues: updates,
      timestamp: Date.now()
    });

    this.loadSteps();
    this.triggerAutoSave();
  }

  removeStep(stepId) {
    if (!this.currentDocument) return;

    const stepIndex = this.currentDocument.steps.findIndex(s => s.id === stepId);
    if (stepIndex === -1) return;

    const removedStep = this.currentDocument.steps[stepIndex];
    this.currentDocument.steps.splice(stepIndex, 1);

    // Update sequence numbers
    this.currentDocument.steps.forEach((step, index) => {
      step.sequence = index + 1;
    });

    this.addToUndoStack({
      type: 'step_remove',
      step: removedStep,
      index: stepIndex,
      timestamp: Date.now()
    });

    this.loadSteps();
    this.triggerAutoSave();
    this.updateStats();
  }

  updateSection(sectionId, updates) {
    if (!this.currentDocument) return;

    const section = this.currentDocument.sections.find(s => s.id === sectionId);
    if (!section) return;

    const oldValues = {};
    Object.keys(updates).forEach(key => {
      oldValues[key] = section[key];
    });

    Object.assign(section, updates);

    this.addToUndoStack({
      type: 'section_update',
      sectionId,
      oldValues,
      newValues: updates,
      timestamp: Date.now()
    });

    this.loadSections();
    this.triggerAutoSave();
  }

  saveDocument() {
    if (!this.currentDocument) return;

    // Save to storage
    storage.set(`document_${this.currentDocument.id}`, this.currentDocument);

    // Update document generator
    this.documentGenerator.updateDocument(this.currentDocument);

    // Show save confirmation
    this.showSaveConfirmation();

    // Update last saved time
    this.updateLastSavedTime();
  }

  showSaveConfirmation() {
    const confirmation = document.createElement('div');
    confirmation.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #4CAF50;
      color: white;
      padding: 12px 20px;
      border-radius: 4px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      z-index: 2147483647;
      font-size: 14px;
    `;
    confirmation.textContent = '✓ Document saved';

    document.body.appendChild(confirmation);

    setTimeout(() => {
      if (document.body.contains(confirmation)) {
        document.body.removeChild(confirmation);
      }
    }, 2000);
  }

  updateLastSavedTime() {
    const savedElement = this.editorPanel.querySelector('.docs-it-last-saved');
    savedElement.textContent = `Auto-saved: ${new Date().toLocaleTimeString()}`;
  }

  startAutoSave() {
    this.stopAutoSave();
    this.autoSaveTimer = setInterval(() => {
      this.saveDocument();
    }, 30000); // Auto-save every 30 seconds
  }

  stopAutoSave() {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
      this.autoSaveTimer = null;
    }
  }

  triggerAutoSave() {
    // Reset auto-save timer
    this.startAutoSave();
  }

  addToUndoStack(action) {
    this.undoStack.push(action);
    this.redoStack = []; // Clear redo stack on new action

    // Limit undo stack size
    if (this.undoStack.length > 50) {
      this.undoStack.shift();
    }
  }

  undo() {
    if (this.undoStack.length === 0) return;

    const action = this.undoStack.pop();
    this.redoStack.push(action);

    this.applyUndoAction(action);
    this.loadDocument();
  }

  redo() {
    if (this.redoStack.length === 0) return;

    const action = this.redoStack.pop();
    this.undoStack.push(action);

    this.applyRedoAction(action);
    this.loadDocument();
  }

  applyUndoAction(action) {
    switch (action.type) {
      case 'document_info_update':
        Object.assign(this.currentDocument, action.oldValues);
        break;
      case 'step_update':
        const step = this.currentDocument.steps.find(s => s.id === action.stepId);
        if (step) {
          Object.assign(step, action.oldValues);
        }
        break;
      case 'step_remove':
        this.currentDocument.steps.splice(action.index, 0, action.step);
        // Update sequence numbers
        this.currentDocument.steps.forEach((step, index) => {
          step.sequence = index + 1;
        });
        break;
      case 'section_update':
        const section = this.currentDocument.sections.find(s => s.id === action.sectionId);
        if (section) {
          Object.assign(section, action.oldValues);
        }
        break;
    }
  }

  applyRedoAction(action) {
    switch (action.type) {
      case 'document_info_update':
        Object.assign(this.currentDocument, action.newValues);
        break;
      case 'step_update':
        const step = this.currentDocument.steps.find(s => s.id === action.stepId);
        if (step) {
          Object.assign(step, action.newValues);
        }
        break;
      case 'step_remove':
        this.currentDocument.steps.splice(action.index, 1);
        // Update sequence numbers
        this.currentDocument.steps.forEach((step, index) => {
          step.sequence = index + 1;
        });
        break;
      case 'section_update':
        const section = this.currentDocument.sections.find(s => s.id === action.sectionId);
        if (section) {
          Object.assign(section, action.newValues);
        }
        break;
    }
  }

  searchDocument(query) {
    if (!query.trim()) {
      this.searchResults = [];
      this.currentSearch = null;
      return;
    }

    this.currentSearch = query;
    this.searchResults = this.documentGenerator.searchDocuments(query);

    // Highlight search results
    this.highlightSearchResults();
  }

  highlightSearchResults() {
    // Remove previous highlights
    document.querySelectorAll('.docs-it-search-highlight').forEach(el => {
      el.classList.remove('docs-it-search-highlight');
    });

    if (this.searchResults.length === 0) return;

    // Highlight matching steps
    this.searchResults.forEach(result => {
      result.matches.forEach(match => {
        if (match.type === 'step') {
          const stepItem = document.querySelector(`[data-step-id="${match.stepId}"]`);
          if (stepItem) {
            stepItem.classList.add('docs-it-search-highlight');
            stepItem.style.backgroundColor = '#fff3cd';
          }
        }
      });
    });
  }

  showExportDialog() {
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      z-index: 2147483648;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    modal.innerHTML = `
      <div style="
        background: white;
        border-radius: 8px;
        padding: 24px;
        max-width: 400px;
        width: 90%;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
      ">
        <h3 style="margin: 0 0 16px 0; color: #333;">Export Document</h3>
        <div style="margin-bottom: 16px;">
          <label style="display: block; margin-bottom: 8px; font-weight: 500;">Format:</label>
          <select class="docs-it-export-format" style="
            width: 100%;
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 14px;
          ">
            <option value="html">HTML Document</option>
            <option value="markdown">Markdown</option>
            <option value="json">JSON Data</option>
          </select>
        </div>
        <div style="margin-bottom: 16px;">
          <label style="display: block; margin-bottom: 8px; font-weight: 500;">Filename:</label>
          <input type="text" class="docs-it-export-filename" style="
            width: 100%;
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 14px;
          " value="${this.currentDocument?.title || 'document'}">
        </div>
        <div style="display: flex; gap: 8px; justify-content: flex-end;">
          <button class="docs-it-cancel-export" style="
            padding: 8px 16px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background: white;
            cursor: pointer;
            font-size: 14px;
          ">Cancel</button>
          <button class="docs-it-confirm-export" style="
            padding: 8px 16px;
            border: 1px solid #2196F3;
            border-radius: 4px;
            background: #2196F3;
            color: white;
            cursor: pointer;
            font-size: 14px;
          ">Export</button>
        </div>
      </div>
    `;

    const cancelBtn = modal.querySelector('.docs-it-cancel-export');
    const exportBtn = modal.querySelector('.docs-it-confirm-export');

    cancelBtn.addEventListener('click', () => {
      document.body.removeChild(modal);
    });

    exportBtn.addEventListener('click', () => {
      const format = modal.querySelector('.docs-it-export-format').value;
      const filename = modal.querySelector('.docs-it-export-filename').value;
      this.exportDocument(format, filename);
      document.body.removeChild(modal);
    });

    document.body.appendChild(modal);
  }

  exportDocument(format, filename) {
    if (!this.currentDocument) return;

    try {
      const content = this.documentGenerator.exportDocument(this.currentDocument, format);
      const blob = new Blob([content], { type: this.getContentType(format) });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}.${this.getFileExtension(format)}`;
      link.click();

      URL.revokeObjectURL(url);

      this.showExportConfirmation();
    } catch (error) {
      console.error('Export failed:', error);
      this.showExportError();
    }
  }

  getContentType(format) {
    const contentTypes = {
      'html': 'text/html',
      'markdown': 'text/markdown',
      'json': 'application/json'
    };
    return contentTypes[format] || 'text/plain';
  }

  getFileExtension(format) {
    const extensions = {
      'html': 'html',
      'markdown': 'md',
      'json': 'json'
    };
    return extensions[format] || 'txt';
  }

  showExportConfirmation() {
    const confirmation = document.createElement('div');
    confirmation.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #4CAF50;
      color: white;
      padding: 12px 20px;
      border-radius: 4px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      z-index: 2147483647;
      font-size: 14px;
    `;
    confirmation.textContent = '✓ Document exported';

    document.body.appendChild(confirmation);

    setTimeout(() => {
      if (document.body.contains(confirmation)) {
        document.body.removeChild(confirmation);
      }
    }, 2000);
  }

  showExportError() {
    const error = document.createElement('div');
    error.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #f44336;
      color: white;
      padding: 12px 20px;
      border-radius: 4px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      z-index: 2147483647;
      font-size: 14px;
    `;
    error.textContent = '❌ Export failed';

    document.body.appendChild(error);

    setTimeout(() => {
      if (document.body.contains(error)) {
        document.body.removeChild(error);
      }
    }, 3000);
  }

  updatePreview() {
    if (!this.currentDocument) return;

    const format = this.previewPanel.querySelector('.docs-it-preview-format').value;
    const content = this.previewPanel.querySelector('.docs-it-preview-content');

    let previewContent = '';
    switch (format) {
      case 'html':
        previewContent = this.documentGenerator.exportDocument(this.currentDocument, 'html');
        break;
      case 'markdown':
        previewContent = `<pre style="white-space: pre-wrap; font-family: monospace;">${this.documentGenerator.exportDocument(this.currentDocument, 'markdown')}</pre>`;
        break;
      case 'plain':
        previewContent = `<pre style="white-space: pre-wrap; font-family: monospace;">${JSON.stringify(this.currentDocument, null, 2)}</pre>`;
        break;
    }

    content.innerHTML = previewContent;
  }

  updatePreviewFormat(format) {
    this.updatePreview();
  }

  printDocument() {
    if (!this.currentDocument) return;

    const printWindow = window.open('', '_blank');
    const content = this.documentGenerator.exportDocument(this.currentDocument, 'html');

    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  }

  updateStats() {
    if (!this.currentDocument) return;

    // Update word count
    const wordCount = this.calculateWordCount();
    const wordCountElement = this.editorPanel.querySelector('.docs-it-word-count');
    wordCountElement.textContent = `${wordCount} words`;

    // Update preview stats
    const statsElement = this.previewPanel.querySelector('.docs-it-preview-stats');
    statsElement.textContent = `${this.currentDocument.steps.length} steps • ${this.currentDocument.screenshots.length} screenshots`;

    // Update version
    const versionElement = this.editorPanel.querySelector('.docs-it-version');
    const versions = this.documentGenerator.getVersions(this.currentDocument.id);
    versionElement.textContent = `Version ${versions.length}`;
  }

  calculateWordCount() {
    if (!this.currentDocument) return 0;

    let text = '';
    text += this.currentDocument.title || '';
    text += ' ' + (this.currentDocument.description || '');
    text += ' ' + this.currentDocument.steps.map(step => step.description).join(' ');
    text += ' ' + this.currentDocument.sections.map(section => section.title + ' ' + (section.description || '')).join(' ');

    return text.trim().split(/\s+/).length;
  }

  cleanup() {
    this.hide();
    this.hidePreview();
    this.stopAutoSave();

    if (document.body.contains(this.editorPanel)) {
      document.body.removeChild(this.editorPanel);
    }
    if (document.body.contains(this.previewPanel)) {
      document.body.removeChild(this.previewPanel);
    }
    if (document.body.contains(this.toolbar)) {
      document.body.removeChild(this.toolbar);
    }
  }
}

export default DocumentEditor;