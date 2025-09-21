// Screenshot cropping and selection tools for the browser recorder
class ScreenshotTools {
  constructor(screenshotSystem) {
    this.screenshotSystem = screenshotSystem;
    this.overlay = null;
    this.selectionBox = null;
    this.cropHandles = [];
    this.isSelecting = false;
    this.isDragging = false;
    this.isResizing = false;
    this.currentTool = 'select';
    this.startPoint = null;
    this.endPoint = null;
    this.currentElement = null;
    this.selectionHistory = [];
    this.undoStack = [];
    this.redoStack = [];
    this.shortcuts = new Map();

    this.initializeTools();
    this.setupKeyboardShortcuts();
  }

  initializeTools() {
    this.createOverlay();
    this.createSelectionBox();
    this.createCropHandles();
    this.createToolbar();
  }

  createOverlay() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'docs-it-screenshot-overlay';
    this.overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.3);
      z-index: 2147483646;
      display: none;
      pointer-events: none;
    `;

    document.body.appendChild(this.overlay);
  }

  createSelectionBox() {
    this.selectionBox = document.createElement('div');
    this.selectionBox.className = 'docs-it-selection-box';
    this.selectionBox.style.cssText = `
      position: absolute;
      border: 2px solid #2196F3;
      background: rgba(33, 150, 243, 0.1);
      pointer-events: none;
      display: none;
      z-index: 2147483647;
    `;

    this.overlay.appendChild(this.selectionBox);
  }

  createCropHandles() {
    const handlePositions = [
      'nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'
    ];

    handlePositions.forEach(position => {
      const handle = document.createElement('div');
      handle.className = `docs-it-crop-handle docs-it-crop-handle-${position}`;
      handle.style.cssText = `
        position: absolute;
        width: 8px;
        height: 8px;
        background: #2196F3;
        border: 1px solid white;
        border-radius: 50%;
        pointer-events: auto;
        cursor: ${this.getCursorForPosition(position)};
        z-index: 2147483648;
        display: none;
      `;

      handle.dataset.position = position;
      handle.addEventListener('mousedown', this.handleResizeStart.bind(this));

      this.cropHandles.push(handle);
      this.selectionBox.appendChild(handle);
    });
  }

  createToolbar() {
    this.toolbar = document.createElement('div');
    this.toolbar.className = 'docs-it-screenshot-toolbar';
    this.toolbar.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      padding: 8px;
      display: none;
      z-index: 2147483647;
      flex-direction: column;
      gap: 4px;
    `;

    const tools = [
      { icon: '📷', action: 'capture', tooltip: 'Capture Full Page' },
      { icon: '🔲', action: 'select', tooltip: 'Select Area' },
      { icon: '🎯', action: 'element', tooltip: 'Capture Element' },
      { icon: '✂️', action: 'crop', tooltip: 'Crop Selection' },
      { icon: '↩️', action: 'undo', tooltip: 'Undo' },
      { icon: '↪️', action: 'redo', tooltip: 'Redo' },
      { icon: '❌', action: 'close', tooltip: 'Close' }
    ];

    tools.forEach(tool => {
      const button = document.createElement('button');
      button.className = 'docs-it-toolbar-button';
      button.innerHTML = tool.icon;
      button.title = tool.tooltip;
      button.style.cssText = `
        width: 32px;
        height: 32px;
        border: none;
        background: transparent;
        cursor: pointer;
        border-radius: 4px;
        font-size: 16px;
        transition: background-color 0.2s;
      `;

      button.addEventListener('click', () => this.handleToolAction(tool.action));
      button.addEventListener('mouseenter', () => {
        button.style.backgroundColor = '#f0f0f0';
      });
      button.addEventListener('mouseleave', () => {
        button.style.backgroundColor = 'transparent';
      });

      this.toolbar.appendChild(button);
    });

    document.body.appendChild(this.toolbar);
  }

  setupKeyboardShortcuts() {
    this.shortcuts.set('Escape', () => this.hide());
    this.shortcuts.set('Enter', () => this.captureSelection());
    this.shortcuts.set('z', (event) => {
      if (event.ctrlKey || event.metaKey) {
        if (event.shiftKey) {
          this.redo();
        } else {
          this.undo();
        }
      }
    });

    document.addEventListener('keydown', this.handleKeyboardShortcut.bind(this));
  }

  handleKeyboardShortcut(event) {
    const handler = this.shortcuts.get(event.key);
    if (handler) {
      event.preventDefault();
      handler(event);
    }
  }

  show() {
    this.overlay.style.display = 'block';
    this.toolbar.style.display = 'flex';
    this.overlay.style.pointerEvents = 'auto';

    this.setupEventListeners();
    this.currentTool = 'select';
  }

  hide() {
    this.overlay.style.display = 'none';
    this.toolbar.style.display = 'none';
    this.overlay.style.pointerEvents = 'none';
    this.selectionBox.style.display = 'none';
    this.hideCropHandles();

    this.cleanupEventListeners();
  }

  setupEventListeners() {
    this.overlay.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.overlay.addEventListener('mousemove', this.handleMouseMove.bind(this));
    this.overlay.addEventListener('mouseup', this.handleMouseUp.bind(this));
    this.overlay.addEventListener('click', this.handleClick.bind(this));
  }

  cleanupEventListeners() {
    this.overlay.removeEventListener('mousedown', this.handleMouseDown.bind(this));
    this.overlay.removeEventListener('mousemove', this.handleMouseMove.bind(this));
    this.overlay.removeEventListener('mouseup', this.handleMouseUp.bind(this));
    this.overlay.removeEventListener('click', this.handleClick.bind(this));
  }

  handleMouseDown(event) {
    if (event.target === this.overlay) {
      this.startPoint = { x: event.clientX, y: event.clientY };
      this.isSelecting = true;
      this.currentTool = 'select';
      this.showSelectionBox();
    }
  }

  handleMouseMove(event) {
    if (this.isSelecting && this.startPoint) {
      this.endPoint = { x: event.clientX, y: event.clientY };
      this.updateSelectionBox();
    }
  }

  handleMouseUp(event) {
    if (this.isSelecting) {
      this.isSelecting = false;
      this.saveSelection();
      this.showCropHandles();
    }
  }

  handleClick(event) {
    if (event.target !== this.overlay && !event.target.closest('.docs-it-toolbar-button')) {
      const element = event.target;
      if (this.currentTool === 'element') {
        this.selectElement(element);
      }
    }
  }

  handleResizeStart(event) {
    event.stopPropagation();
    this.isResizing = true;
    this.resizeHandle = event.target.dataset.position;
    this.startPoint = { x: event.clientX, y: event.clientY };
    this.startRect = this.selectionBox.getBoundingClientRect();

    document.addEventListener('mousemove', this.handleResize.bind(this));
    document.addEventListener('mouseup', this.handleResizeEnd.bind(this));
  }

  handleResize(event) {
    if (!this.isResizing) return;

    const deltaX = event.clientX - this.startPoint.x;
    const deltaY = event.clientY - this.startPoint.y;

    const newRect = this.calculateResize(this.startRect, deltaX, deltaY, this.resizeHandle);
    this.setSelectionRect(newRect);
  }

  handleResizeEnd(event) {
    this.isResizing = false;
    this.resizeHandle = null;
    this.startPoint = null;
    this.startRect = null;

    document.removeEventListener('mousemove', this.handleResize.bind(this));
    document.removeEventListener('mouseup', this.handleResizeEnd.bind(this));

    this.saveSelection();
  }

  calculateResize(rect, deltaX, deltaY, position) {
    const newRect = { ...rect };

    switch (position) {
      case 'nw':
        newRect.left += deltaX;
        newRect.top += deltaY;
        newRect.width -= deltaX;
        newRect.height -= deltaY;
        break;
      case 'n':
        newRect.top += deltaY;
        newRect.height -= deltaY;
        break;
      case 'ne':
        newRect.top += deltaY;
        newRect.width += deltaX;
        newRect.height -= deltaY;
        break;
      case 'e':
        newRect.width += deltaX;
        break;
      case 'se':
        newRect.width += deltaX;
        newRect.height += deltaY;
        break;
      case 's':
        newRect.height += deltaY;
        break;
      case 'sw':
        newRect.left += deltaX;
        newRect.width -= deltaX;
        newRect.height += deltaY;
        break;
      case 'w':
        newRect.left += deltaX;
        newRect.width -= deltaX;
        break;
    }

    // Minimum size constraints
    if (newRect.width < 20) {
      if (position.includes('w')) {
        newRect.left -= 20 - newRect.width;
      }
      newRect.width = 20;
    }
    if (newRect.height < 20) {
      if (position.includes('n')) {
        newRect.top -= 20 - newRect.height;
      }
      newRect.height = 20;
    }

    return newRect;
  }

  showSelectionBox() {
    this.selectionBox.style.display = 'block';
    this.hideCropHandles();
  }

  hideCropHandles() {
    this.cropHandles.forEach(handle => {
      handle.style.display = 'none';
    });
  }

  showCropHandles() {
    const rect = this.selectionBox.getBoundingClientRect();
    this.updateCropHandlesPosition(rect);

    this.cropHandles.forEach(handle => {
      handle.style.display = 'block';
    });
  }

  updateCropHandlesPosition(rect) {
    const handleSize = 8;
    const halfHandle = handleSize / 2;

    this.cropHandles.forEach(handle => {
      const position = handle.dataset.position;
      let left, top;

      switch (position) {
        case 'nw':
          left = -halfHandle;
          top = -halfHandle;
          break;
        case 'n':
          left = rect.width / 2 - halfHandle;
          top = -halfHandle;
          break;
        case 'ne':
          left = rect.width - halfHandle;
          top = -halfHandle;
          break;
        case 'e':
          left = rect.width - halfHandle;
          top = rect.height / 2 - halfHandle;
          break;
        case 'se':
          left = rect.width - halfHandle;
          top = rect.height - halfHandle;
          break;
        case 's':
          left = rect.width / 2 - halfHandle;
          top = rect.height - halfHandle;
          break;
        case 'sw':
          left = -halfHandle;
          top = rect.height - halfHandle;
          break;
        case 'w':
          left = -halfHandle;
          top = rect.height / 2 - halfHandle;
          break;
      }

      handle.style.left = `${left}px`;
      handle.style.top = `${top}px`;
    });
  }

  updateSelectionBox() {
    if (!this.startPoint || !this.endPoint) return;

    const left = Math.min(this.startPoint.x, this.endPoint.x);
    const top = Math.min(this.startPoint.y, this.endPoint.y);
    const width = Math.abs(this.endPoint.x - this.startPoint.x);
    const height = Math.abs(this.endPoint.y - this.startPoint.y);

    this.setSelectionRect({ left, top, width, height });
  }

  setSelectionRect(rect) {
    this.selectionBox.style.left = `${rect.left}px`;
    this.selectionBox.style.top = `${rect.top}px`;
    this.selectionBox.style.width = `${rect.width}px`;
    this.selectionBox.style.height = `${rect.height}px`;
  }

  selectElement(element) {
    const rect = element.getBoundingClientRect();
    this.setSelectionRect(rect);
    this.currentElement = element;
    this.showSelectionBox();
    this.showCropHandles();
    this.saveSelection();
  }

  smartCropElement(element) {
    // Intelligent cropping based on element type and content
    const rect = element.getBoundingClientRect();
    let cropRect = { ...rect };

    // Adjust for different element types
    if (element.tagName === 'IMG') {
      // For images, try to capture just the image content
      cropRect = this.getCropForImage(element);
    } else if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
      // For form elements, include label if nearby
      cropRect = this.getCropForFormElement(element);
    } else if (element.tagName === 'BUTTON') {
      // For buttons, include nearby context if it's a group
      cropRect = this.getCropForButton(element);
    }

    this.setSelectionRect(cropRect);
    this.showSelectionBox();
    this.showCropHandles();
    this.saveSelection();
  }

  getCropForImage(imgElement) {
    const rect = imgElement.getBoundingClientRect();
    return {
      left: rect.left + 2,
      top: rect.top + 2,
      width: rect.width - 4,
      height: rect.height - 4
    };
  }

  getCropForFormElement(element) {
    const rect = element.getBoundingClientRect();
    let cropRect = { ...rect };

    // Look for nearby labels
    const labels = document.querySelectorAll('label');
    labels.forEach(label => {
      if (label.htmlFor === element.id || label.contains(element)) {
        const labelRect = label.getBoundingClientRect();
        if (labelRect.top < cropRect.top && Math.abs(labelRect.left - cropRect.left) < 100) {
          cropRect.top = Math.min(cropRect.top, labelRect.top);
          cropRect.height += cropRect.top - labelRect.top;
        }
      }
    });

    return cropRect;
  }

  getCropForButton(button) {
    const rect = button.getBoundingClientRect();
    let cropRect = { ...rect };

    // Check if button is part of a group
    const parent = button.parentElement;
    if (parent && (parent.classList.contains('btn-group') || parent.role === 'group')) {
      const parentRect = parent.getBoundingClientRect();
      if (parentRect.width < rect.width * 3) { // If group isn't too large
        cropRect = {
          left: parentRect.left,
          top: parentRect.top,
          width: parentRect.width,
          height: parentRect.height
        };
      }
    }

    return cropRect;
  }

  saveSelection() {
    const rect = this.selectionBox.getBoundingClientRect();
    const selection = {
      id: this.generateSelectionId(),
      rect: { ...rect },
      element: this.currentElement ? this.screenshotSystem.recorder.getElementInfo(this.currentElement) : null,
      timestamp: Date.now(),
      type: this.currentTool
    };

    this.selectionHistory.push(selection);
    this.undoStack = [...this.selectionHistory];
    this.redoStack = [];
  }

  undo() {
    if (this.undoStack.length > 1) {
      this.redoStack.push(this.undoStack.pop());
      const previousSelection = this.undoStack[this.undoStack.length - 1];
      this.restoreSelection(previousSelection);
    }
  }

  redo() {
    if (this.redoStack.length > 0) {
      const nextSelection = this.redoStack.pop();
      this.undoStack.push(nextSelection);
      this.restoreSelection(nextSelection);
    }
  }

  restoreSelection(selection) {
    this.setSelectionRect(selection.rect);
    this.showSelectionBox();
    this.showCropHandles();

    if (selection.element) {
      const element = this.findElementByInfo(selection.element);
      if (element) {
        this.currentElement = element;
      }
    }
  }

  findElementByInfo(elementInfo) {
    // Try to find element based on stored information
    const selectors = [
      `#${elementInfo.id}`,
      `.${elementInfo.className.split(' ').join('.')}`,
      `${elementInfo.tagName.toLowerCase()}[name="${elementInfo.name}"]`,
      `${elementInfo.tagName.toLowerCase()}[type="${elementInfo.type}"]`
    ];

    for (const selector of selectors) {
      try {
        const element = document.querySelector(selector);
        if (element) return element;
      } catch (e) {
        // Invalid selector, continue
      }
    }

    return null;
  }

  async captureSelection() {
    const rect = this.selectionBox.getBoundingClientRect();

    if (rect.width < 10 || rect.height < 10) {
      console.warn('Selection too small');
      return;
    }

    try {
      const screenshotId = await this.screenshotSystem.captureAreaScreenshot(
        rect.left + window.scrollX,
        rect.top + window.scrollY,
        rect.width,
        rect.height,
        {
          context: {
            type: 'manual_crop',
            element: this.currentElement ? this.screenshotSystem.recorder.getElementInfo(this.currentElement) : null,
            selection: {
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height
            }
          }
        }
      );

      this.hide();
      return screenshotId;
    } catch (error) {
      console.error('Failed to capture selection:', error);
      this.showError('Failed to capture screenshot');
    }
  }

  async captureFullPage() {
    try {
      const screenshotId = await this.screenshotSystem.captureManualScreenshot({
        context: {
          type: 'full_page',
          viewport: {
            width: window.innerWidth,
            height: window.innerHeight,
            scrollWidth: document.documentElement.scrollWidth,
            scrollHeight: document.documentElement.scrollHeight
          }
        }
      });

      this.hide();
      return screenshotId;
    } catch (error) {
      console.error('Failed to capture full page:', error);
      this.showError('Failed to capture screenshot');
    }
  }

  async captureElement() {
    if (!this.currentElement) {
      this.showError('No element selected');
      return;
    }

    try {
      const screenshotId = await this.screenshotSystem.captureElementScreenshot(this.currentElement, {
        context: {
          type: 'element_capture',
          element: this.screenshotSystem.recorder.getElementInfo(this.currentElement)
        }
      });

      this.hide();
      return screenshotId;
    } catch (error) {
      console.error('Failed to capture element:', error);
      this.showError('Failed to capture element');
    }
  }

  handleToolAction(action) {
    switch (action) {
      case 'capture':
        this.captureFullPage();
        break;
      case 'select':
        this.currentTool = 'select';
        this.hideCropHandles();
        break;
      case 'element':
        this.currentTool = 'element';
        this.hideCropHandles();
        break;
      case 'crop':
        this.captureSelection();
        break;
      case 'undo':
        this.undo();
        break;
      case 'redo':
        this.redo();
        break;
      case 'close':
        this.hide();
        break;
    }
  }

  getCursorForPosition(position) {
    const cursors = {
      'nw': 'nw-resize',
      'n': 'n-resize',
      'ne': 'ne-resize',
      'e': 'e-resize',
      'se': 'se-resize',
      's': 's-resize',
      'sw': 'sw-resize',
      'w': 'w-resize'
    };
    return cursors[position] || 'default';
  }

  showError(message) {
    const error = document.createElement('div');
    error.className = 'docs-it-screenshot-error';
    error.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #f44336;
      color: white;
      padding: 12px 24px;
      border-radius: 4px;
      font-size: 14px;
      z-index: 2147483647;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    error.textContent = message;

    document.body.appendChild(error);

    setTimeout(() => {
      if (document.body.contains(error)) {
        document.body.removeChild(error);
      }
    }, 3000);
  }

  generateSelectionId() {
    return `selection_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getSelections() {
    return [...this.selectionHistory];
  }

  getSelection(id) {
    return this.selectionHistory.find(s => s.id === id);
  }

  clearSelections() {
    this.selectionHistory = [];
    this.undoStack = [];
    this.redoStack = [];
  }
}

export default ScreenshotTools;