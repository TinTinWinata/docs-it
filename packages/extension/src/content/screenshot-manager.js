// Screenshot preview and management interface
class ScreenshotManager {
  constructor(screenshotSystem) {
    this.screenshotSystem = screenshotSystem;
    this.managerPanel = null;
    this.galleryView = null;
    this.previewModal = null;
    this.currentSession = null;
    this.selectedScreenshots = new Set();
    this.searchFilter = '';
    this.sortBy = 'timestamp';
    this.sortOrder = 'desc';

    this.initialize();
  }

  initialize() {
    this.createManagerPanel();
    this.createGalleryView();
    this.createPreviewModal();
    this.setupEventListeners();
  }

  createManagerPanel() {
    this.managerPanel = document.createElement('div');
    this.managerPanel.className = 'docs-it-screenshot-manager';
    this.managerPanel.style.cssText = `
      position: fixed;
      right: -400px;
      top: 0;
      width: 400px;
      height: 100vh;
      background: white;
      box-shadow: -4px 0 12px rgba(0, 0, 0, 0.15);
      z-index: 2147483646;
      transition: right 0.3s ease;
      display: flex;
      flex-direction: column;
    `;

    this.managerPanel.innerHTML = `
      <div class="docs-it-manager-header" style="
        padding: 16px;
        border-bottom: 1px solid #e0e0e0;
        background: #f5f5f5;
      ">
        <h3 style="margin: 0; font-size: 18px; color: #333;">Screenshot Manager</h3>
        <button class="docs-it-close-manager" style="
          position: absolute;
          top: 16px;
          right: 16px;
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: #666;
        ">×</button>
      </div>

      <div class="docs-it-manager-controls" style="
        padding: 16px;
        border-bottom: 1px solid #e0e0e0;
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      ">
        <input type="text" placeholder="Search screenshots..." class="docs-it-search-input" style="
          flex: 1;
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
        ">
        <select class="docs-it-sort-select" style="
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
        ">
          <option value="timestamp_desc">Newest First</option>
          <option value="timestamp_asc">Oldest First</option>
          <option value="size_desc">Largest First</option>
          <option value="size_asc">Smallest First</option>
          <option value="name_asc">Name A-Z</option>
        </select>
        <button class="docs-it-filter-btn" style="
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          cursor: pointer;
          font-size: 14px;
        ">Filter</button>
      </div>

      <div class="docs-it-manager-actions" style="
        padding: 16px;
        border-bottom: 1px solid #e0e0e0;
        display: flex;
        gap: 8px;
      ">
        <button class="docs-it-select-all-btn" style="
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          cursor: pointer;
          font-size: 14px;
        ">Select All</button>
        <button class="docs-it-delete-selected-btn" style="
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: #ffebee;
          color: #c62828;
          cursor: pointer;
          font-size: 14px;
        ">Delete Selected</button>
        <button class="docs-it-download-selected-btn" style="
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: #e3f2fd;
          color: #1565c0;
          cursor: pointer;
          font-size: 14px;
        ">Download</button>
      </div>

      <div class="docs-it-gallery-container" style="
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        background: #fafafa;
      ">
        <!-- Gallery items will be inserted here -->
      </div>

      <div class="docs-it-manager-footer" style="
        padding: 16px;
        border-top: 1px solid #e0e0e0;
        background: #f5f5f5;
        text-align: center;
        font-size: 12px;
        color: #666;
      ">
        <span class="docs-it-screenshot-count">0 screenshots</span>
      </div>
    `;

    document.body.appendChild(this.managerPanel);
  }

  createGalleryView() {
    this.galleryView = this.managerPanel.querySelector('.docs-it-gallery-container');
  }

  createPreviewModal() {
    this.previewModal = document.createElement('div');
    this.previewModal.className = 'docs-it-preview-modal';
    this.previewModal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.9);
      z-index: 2147483647;
      display: none;
      align-items: center;
      justify-content: center;
    `;

    this.previewModal.innerHTML = `
      <div class="docs-it-preview-content" style="
        max-width: 90%;
        max-height: 90%;
        position: relative;
      ">
        <img class="docs-it-preview-image" style="
          max-width: 100%;
          max-height: 100%;
          border-radius: 8px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        ">
        <div class="docs-it-preview-controls" style="
          position: absolute;
          top: 20px;
          right: 20px;
          display: flex;
          gap: 8px;
        ">
          <button class="docs-it-preview-download" style="
            padding: 8px 12px;
            background: rgba(255, 255, 255, 0.9);
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
          ">Download</button>
          <button class="docs-it-preview-close" style="
            padding: 8px 12px;
            background: rgba(255, 255, 255, 0.9);
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
          ">Close</button>
        </div>
        <div class="docs-it-preview-info" style="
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
          <!-- Preview info will be inserted here -->
        </div>
      </div>
    `;

    document.body.appendChild(this.previewModal);
  }

  setupEventListeners() {
    // Manager panel controls
    const closeBtn = this.managerPanel.querySelector('.docs-it-close-manager');
    closeBtn.addEventListener('click', () => this.hide());

    const searchInput = this.managerPanel.querySelector('.docs-it-search-input');
    searchInput.addEventListener('input', (e) => {
      this.searchFilter = e.target.value.toLowerCase();
      this.updateGallery();
    });

    const sortSelect = this.managerPanel.querySelector('.docs-it-sort-select');
    sortSelect.addEventListener('change', (e) => {
      const [sortBy, sortOrder] = e.target.value.split('_');
      this.sortBy = sortBy;
      this.sortOrder = sortOrder;
      this.updateGallery();
    });

    const selectAllBtn = this.managerPanel.querySelector('.docs-it-select-all-btn');
    selectAllBtn.addEventListener('click', () => this.selectAll());

    const deleteBtn = this.managerPanel.querySelector('.docs-it-delete-selected-btn');
    deleteBtn.addEventListener('click', () => this.deleteSelected());

    const downloadBtn = this.managerPanel.querySelector('.docs-it-download-selected-btn');
    downloadBtn.addEventListener('click', () => this.downloadSelected());

    // Preview modal controls
    const previewClose = this.previewModal.querySelector('.docs-it-preview-close');
    previewClose.addEventListener('click', () => this.hidePreview());

    const previewDownload = this.previewModal.querySelector('.docs-it-preview-download');
    previewDownload.addEventListener('click', () => this.downloadPreview());

    this.previewModal.addEventListener('click', (e) => {
      if (e.target === this.previewModal) {
        this.hidePreview();
      }
    });
  }

  show() {
    this.managerPanel.style.right = '0';
    this.currentSession = this.screenshotSystem.recorder?.recordingSession;
    this.updateGallery();
  }

  hide() {
    this.managerPanel.style.right = '-400px';
    this.selectedScreenshots.clear();
  }

  updateGallery() {
    const screenshots = this.getFilteredScreenshots();
    this.galleryView.innerHTML = '';

    if (screenshots.length === 0) {
      this.galleryView.innerHTML = `
        <div style="
          text-align: center;
          padding: 40px;
          color: #666;
        ">
          <p>No screenshots found</p>
        </div>
      `;
    } else {
      screenshots.forEach(screenshot => {
        const item = this.createGalleryItem(screenshot);
        this.galleryView.appendChild(item);
      });
    }

    this.updateStats();
  }

  getFilteredScreenshots() {
    let screenshots = this.screenshotSystem.getScreenshots();

    // Apply search filter
    if (this.searchFilter) {
      screenshots = screenshots.filter(screenshot => {
        const searchFields = [
          screenshot.id,
          screenshot.trigger,
          screenshot.metadata?.url,
          screenshot.metadata?.title,
          screenshot.metadata?.elementInfo?.tagName
        ].filter(Boolean);

        return searchFields.some(field =>
          field.toLowerCase().includes(this.searchFilter)
        );
      });
    }

    // Apply sorting
    screenshots.sort((a, b) => {
      let aValue, bValue;

      switch (this.sortBy) {
        case 'timestamp':
          aValue = a.timestamp;
          bValue = b.timestamp;
          break;
        case 'size':
          aValue = a.fileSize || 0;
          bValue = b.fileSize || 0;
          break;
        case 'name':
          aValue = a.id;
          bValue = b.id;
          break;
        default:
          aValue = a.timestamp;
          bValue = b.timestamp;
      }

      if (this.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return screenshots;
  }

  createGalleryItem(screenshot) {
    const item = document.createElement('div');
    item.className = 'docs-it-gallery-item';
    item.style.cssText = `
      background: white;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 12px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
    `;

    const isSelected = this.selectedScreenshots.has(screenshot.id);
    if (isSelected) {
      item.style.border = '2px solid #2196F3';
    }

    item.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px;">
        <div style="position: relative;">
          <img src="${screenshot.dataUrl}" style="
            width: 60px;
            height: 60px;
            object-fit: cover;
            border-radius: 4px;
            border: 1px solid #e0e0e0;
          ">
          <div class="docs-it-item-checkbox" style="
            position: absolute;
            top: -4px;
            left: -4px;
            width: 20px;
            height: 20px;
            background: ${isSelected ? '#2196F3' : 'white'};
            border: 2px solid #ddd;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            color: ${isSelected ? 'white' : 'transparent'};
          ">${isSelected ? '✓' : ''}</div>
        </div>
        <div style="flex: 1;">
          <div style="font-weight: 500; margin-bottom: 4px;">
            ${this.getTriggerLabel(screenshot.trigger)}
          </div>
          <div style="font-size: 12px; color: #666; margin-bottom: 2px;">
            ${new Date(screenshot.timestamp).toLocaleString()}
          </div>
          <div style="font-size: 11px; color: #999;">
            ${screenshot.dimensions?.width || 0} × ${screenshot.dimensions?.height || 0} •
            ${this.formatFileSize(screenshot.fileSize || 0)}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <button class="docs-it-preview-btn" data-id="${screenshot.id}" style="
            padding: 4px 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background: white;
            cursor: pointer;
            font-size: 12px;
          ">Preview</button>
          <button class="docs-it-delete-btn" data-id="${screenshot.id}" style="
            padding: 4px 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background: #ffebee;
            color: #c62828;
            cursor: pointer;
            font-size: 12px;
          ">Delete</button>
        </div>
      </div>
    `;

    // Add event listeners
    item.addEventListener('click', (e) => {
      if (!e.target.closest('button')) {
        this.toggleSelection(screenshot.id);
      }
    });

    const previewBtn = item.querySelector('.docs-it-preview-btn');
    previewBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showPreview(screenshot);
    });

    const deleteBtn = item.querySelector('.docs-it-delete-btn');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.deleteScreenshot(screenshot.id);
    });

    return item;
  }

  getTriggerLabel(trigger) {
    const labels = {
      'click': 'Click',
      'double_click': 'Double Click',
      'input': 'Input',
      'submit': 'Form Submit',
      'navigation': 'Navigation',
      'scroll': 'Scroll',
      'manual': 'Manual Capture',
      'step': 'Step Capture',
      'element': 'Element Capture',
      'area': 'Area Capture'
    };
    return labels[trigger] || trigger;
  }

  formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  toggleSelection(screenshotId) {
    if (this.selectedScreenshots.has(screenshotId)) {
      this.selectedScreenshots.delete(screenshotId);
    } else {
      this.selectedScreenshots.add(screenshotId);
    }
    this.updateGallery();
  }

  selectAll() {
    const screenshots = this.getFilteredScreenshots();
    if (this.selectedScreenshots.size === screenshots.length) {
      this.selectedScreenshots.clear();
    } else {
      screenshots.forEach(screenshot => {
        this.selectedScreenshots.add(screenshot.id);
      });
    }
    this.updateGallery();
  }

  deleteSelected() {
    if (this.selectedScreenshots.size === 0) return;

    const confirmed = confirm(`Delete ${this.selectedScreenshots.size} selected screenshots?`);
    if (!confirmed) return;

    this.selectedScreenshots.forEach(id => {
      this.deleteScreenshot(id, false);
    });

    this.selectedScreenshots.clear();
    this.updateGallery();
  }

  downloadSelected() {
    if (this.selectedScreenshots.size === 0) return;

    this.selectedScreenshots.forEach(id => {
      const screenshot = this.screenshotSystem.getScreenshot(id);
      if (screenshot) {
        this.downloadScreenshot(screenshot);
      }
    });
  }

  deleteScreenshot(screenshotId, updateGallery = true) {
    const screenshot = this.screenshotSystem.deleteScreenshot(screenshotId);
    if (screenshot && updateGallery) {
      this.updateGallery();
    }
  }

  downloadScreenshot(screenshot) {
    const link = document.createElement('a');
    link.download = `screenshot_${screenshot.id}.${screenshot.format || 'png'}`;
    link.href = screenshot.dataUrl;
    link.click();
  }

  showPreview(screenshot) {
    const previewImage = this.previewModal.querySelector('.docs-it-preview-image');
    const previewInfo = this.previewModal.querySelector('.docs-it-preview-info');

    previewImage.src = screenshot.dataUrl;
    this.currentPreviewScreenshot = screenshot;

    previewInfo.innerHTML = `
      <div><strong>ID:</strong> ${screenshot.id}</div>
      <div><strong>Trigger:</strong> ${this.getTriggerLabel(screenshot.trigger)}</div>
      <div><strong>Time:</strong> ${new Date(screenshot.timestamp).toLocaleString()}</div>
      <div><strong>Size:</strong> ${screenshot.dimensions?.width || 0} × ${screenshot.dimensions?.height || 0}</div>
      <div><strong>File Size:</strong> ${this.formatFileSize(screenshot.fileSize || 0)}</div>
      <div><strong>Format:</strong> ${screenshot.format || 'PNG'}</div>
      ${screenshot.metadata?.url ? `<div><strong>URL:</strong> ${screenshot.metadata.url}</div>` : ''}
      ${screenshot.metadata?.title ? `<div><strong>Title:</strong> ${screenshot.metadata.title}</div>` : ''}
    `;

    this.previewModal.style.display = 'flex';
  }

  hidePreview() {
    this.previewModal.style.display = 'none';
    this.currentPreviewScreenshot = null;
  }

  downloadPreview() {
    if (this.currentPreviewScreenshot) {
      this.downloadScreenshot(this.currentPreviewScreenshot);
    }
  }

  updateStats() {
    const count = this.getFilteredScreenshots().length;
    const countElement = this.managerPanel.querySelector('.docs-it-screenshot-count');
    countElement.textContent = `${count} screenshot${count !== 1 ? 's' : ''}`;
  }

  refresh() {
    this.updateGallery();
  }
}

export default ScreenshotManager;