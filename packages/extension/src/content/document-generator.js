// Advanced document generation engine for converting recordings to documentation
import { storage } from '../shared/storage.js';
import { MESSAGE_TYPES } from '../shared/constants.js';

class DocumentGenerator {
  constructor(recorder) {
    this.recorder = recorder;
    this.templates = new Map();
    this.currentDocument = null;
    this.generationQueue = [];
    this.isProcessing = false;
    this.generationSettings = {
      language: 'en',
      style: 'professional',
      includeScreenshots: true,
      includeTimestamps: false,
      stepDetailLevel: 'detailed',
      autoGroupSteps: true,
      generateTOC: true,
      format: 'html'
    };
    this.actionTemplates = new Map();
    this.elementDescriptors = new Map();
    this.contextAnalyzers = new Map();
    this.documentHistory = [];
    this.versionControl = new Map();

    this.initialize();
  }

  async initialize() {
    console.log('Document generator initializing');

    // Load default templates
    await this.loadDefaultTemplates();

    // Initialize action translation templates
    this.initializeActionTemplates();

    // Setup element descriptors
    this.initializeElementDescriptors();

    // Setup context analyzers
    this.initializeContextAnalyzers();

    // Load user preferences
    await this.loadUserPreferences();

    console.log('Document generator initialized');
  }

  async loadDefaultTemplates() {
    // Professional documentation template
    this.templates.set('professional', {
      name: 'Professional Documentation',
      description: 'Clean, professional documentation style',
      structure: {
        header: {
          title: true,
          description: true,
          metadata: true,
          timestamp: true
        },
        body: {
          tableOfContents: true,
          sections: true,
          steps: true,
          screenshots: true,
          notes: true
        },
        footer: {
          generatedBy: true,
          version: true,
          links: true
        }
      },
      styles: {
        typography: {
          fontFamily: 'Arial, sans-serif',
          fontSize: '14px',
          lineHeight: '1.6',
          color: '#333333'
        },
        colors: {
          primary: '#2c3e50',
          secondary: '#34495e',
          accent: '#3498db',
          background: '#ffffff',
          border: '#ecf0f1'
        },
        spacing: {
          sectionSpacing: '32px',
          stepSpacing: '16px',
          paragraphSpacing: '12px'
        },
        layout: {
          maxWidth: '800px',
          margin: '0 auto',
          padding: '40px 20px'
        }
      }
    });

    // Quick Start template
    this.templates.set('quick-start', {
      name: 'Quick Start Guide',
      description: 'Concise, action-oriented documentation',
      structure: {
        header: {
          title: true,
          description: true,
          metadata: false
        },
        body: {
          tableOfContents: false,
          sections: false,
          steps: true,
          screenshots: true,
          notes: false
        },
        footer: {
          generatedBy: true,
          version: false,
          links: false
        }
      },
      styles: {
        typography: {
          fontFamily: 'Arial, sans-serif',
          fontSize: '16px',
          lineHeight: '1.5',
          color: '#2c3e50'
        },
        colors: {
          primary: '#27ae60',
          secondary: '#2ecc71',
          accent: '#f39c12',
          background: '#ffffff',
          border: '#ecf0f1'
        },
        spacing: {
          sectionSpacing: '24px',
          stepSpacing: '12px',
          paragraphSpacing: '8px'
        },
        layout: {
          maxWidth: '600px',
          margin: '0 auto',
          padding: '20px'
        }
      }
    });

    // Technical template
    this.templates.set('technical', {
      name: 'Technical Documentation',
      description: 'Detailed technical documentation with code elements',
      structure: {
        header: {
          title: true,
          description: true,
          metadata: true,
          timestamp: true,
          prerequisites: true
        },
        body: {
          tableOfContents: true,
          sections: true,
          steps: true,
          screenshots: true,
          codeBlocks: true,
          technicalNotes: true
        },
        footer: {
          generatedBy: true,
          version: true,
          references: true,
          links: true
        }
      },
      styles: {
        typography: {
          fontFamily: '"Courier New", monospace',
          fontSize: '13px',
          lineHeight: '1.4',
          color: '#2c3e50'
        },
        colors: {
          primary: '#8e44ad',
          secondary: '#9b59b6',
          accent: '#e74c3c',
          background: '#f8f9fa',
          border: '#dee2e6'
        },
        spacing: {
          sectionSpacing: '24px',
          stepSpacing: '14px',
          paragraphSpacing: '10px'
        },
        layout: {
          maxWidth: '900px',
          margin: '0 auto',
          padding: '30px'
        }
      }
    });
  }

  initializeActionTemplates() {
    // Action to natural language translation templates
    this.actionTemplates.set('click', {
      patterns: [
        'Click on the {element}',
        'Select the {element}',
        'Tap the {element}',
        'Choose the {element}'
      ],
      context: {
        'button': 'Click the "{label}" button',
        'link': 'Click the "{label}" link',
        'input': 'Click in the {label} field',
        'checkbox': 'Check the {label} checkbox',
        'radio': 'Select the {label} option'
      }
    });

    this.actionTemplates.set('double_click', {
      patterns: [
        'Double-click on the {element}',
        'Double-tap the {element}'
      ],
      context: {
        'default': 'Double-click the {element}'
      }
    });

    this.actionTemplates.set('input', {
      patterns: [
        'Type "{value}" in the {element}',
        'Enter "{value}" into the {element}',
        'Fill in the {element} with "{value}"'
      ],
      context: {
        'email': 'Enter your email address: {value}',
        'password': '[PASSWORD FIELD - VALUE REDACTED]',
        'search': 'Search for: {value}',
        'default': 'Type "{value}" in the {label} field'
      }
    });

    this.actionTemplates.set('submit', {
      patterns: [
        'Submit the {element}',
        'Send the {element}',
        'Complete the {element}'
      ],
      context: {
        'form': 'Submit the form',
        'default': 'Submit the {element}'
      }
    });

    this.actionTemplates.set('navigate', {
      patterns: [
        'Navigate to {url}',
        'Go to {url}',
        'Open {url}'
      ],
      context: {
        'internal': 'Navigate to {title}',
        'external': 'Open external link: {url}'
      }
    });

    this.actionTemplates.set('scroll', {
      patterns: [
        'Scroll {direction} to view {element}',
        'Scroll down the page',
        'Scroll up to see {element}'
      ],
      context: {
        'down': 'Scroll down to continue',
        'up': 'Scroll up to review',
        'element': 'Scroll to view the {element}'
      }
    });
  }

  initializeElementDescriptors() {
    // Element description generators
    this.elementDescriptors.set('button', (element) => {
      const text = element.textContent.trim();
      return text ? `"${text}" button` : 'button';
    });

    this.elementDescriptors.set('input', (element) => {
      const label = this.findLabelForElement(element);
      const type = element.type || 'text';
      if (label) {
        return `${label} field`;
      }
      return `${type} input field`;
    });

    this.elementDescriptors.set('select', (element) => {
      const label = this.findLabelForElement(element);
      if (label) {
        return `${label} dropdown`;
      }
      return 'dropdown menu';
    });

    this.elementDescriptors.set('textarea', (element) => {
      const label = this.findLabelForElement(element);
      if (label) {
        return `${label} text area`;
      }
      return 'text area';
    });

    this.elementDescriptors.set('a', (element) => {
      const text = element.textContent.trim();
      return text ? `"${text}" link` : 'link';
    });

    this.elementDescriptors.set('img', (element) => {
      const alt = element.alt || 'image';
      return `${alt} image`;
    });

    this.elementDescriptors.set('default', (element) => {
      const id = element.id;
      const className = element.className;
      if (id) {
        return `${element.tagName.toLowerCase()}#${id}`;
      }
      if (className) {
        return `${element.tagName.toLowerCase()}.${className.split(' ')[0]}`;
      }
      return element.tagName.toLowerCase();
    });
  }

  initializeContextAnalyzers() {
    // Context analysis functions
    this.contextAnalyzers.set('form_context', (steps, index) => {
      const currentStep = steps[index];
      const previousSteps = steps.slice(0, index);

      // Check if current step is part of a form
      if (currentStep.data?.element?.tagName === 'INPUT' ||
          currentStep.data?.element?.tagName === 'SELECT' ||
          currentStep.data?.element?.tagName === 'TEXTAREA') {

        // Find related form steps
        const formSteps = previousSteps.filter(step =>
          step.data?.element?.formId === currentStep.data.element?.formId ||
          step.type === 'submit'
        );

        if (formSteps.length > 0) {
          return {
            type: 'form',
            purpose: this.analyzeFormPurpose(formSteps.concat([currentStep]))
          };
        }
      }
      return null;
    });

    this.contextAnalyzers.set('navigation_flow', (steps, index) => {
      const currentStep = steps[index];
      if (currentStep.type === 'navigate') {
        const nextSteps = steps.slice(index + 1, index + 3);
        return {
          type: 'navigation',
          purpose: this.analyzeNavigationPurpose(currentStep, nextSteps)
        };
      }
      return null;
    });

    this.contextAnalyzers.set('task_sequence', (steps, index) => {
      const currentStep = steps[index];
      const surroundingSteps = steps.slice(Math.max(0, index - 2), index + 3);

      if (surroundingSteps.length >= 3) {
        return {
          type: 'sequence',
          pattern: this.identifyTaskPattern(surroundingSteps)
        };
      }
      return null;
    });
  }

  async generateDocument(recordingSession, options = {}) {
    try {
      console.log('Generating document from recording session');

      // Create document object
      const document = {
        id: this.generateDocumentId(),
        sessionId: recordingSession.id,
        title: options.title || this.generateDocumentTitle(recordingSession),
        description: options.description || this.generateDocumentDescription(recordingSession),
        template: options.template || this.generationSettings.style,
        settings: { ...this.generationSettings, ...options.settings },
        steps: [],
        sections: [],
        screenshots: [],
        metadata: {
          createdAt: Date.now(),
          generatedBy: 'docs-it-extension',
          version: '1.0.0',
          recordingDuration: recordingSession.duration || 0,
          totalSteps: recordingSession.steps.length,
          totalScreenshots: recordingSession.screenshots.length,
          browser: recordingSession.metadata?.userAgent || '',
          url: recordingSession.url || '',
          title: recordingSession.title || ''
        },
        structure: {
          tableOfContents: [],
          sections: [],
          references: []
        }
      };

      // Process recording steps
      document.steps = await this.processSteps(recordingSession.steps, recordingSession);

      // Group steps into sections
      if (this.generationSettings.autoGroupSteps) {
        document.sections = this.groupStepsIntoSections(document.steps);
      }

      // Process screenshots
      document.screenshots = this.processScreenshots(recordingSession.screenshots, document.steps);

      // Generate table of contents
      if (this.generationSettings.generateTOC) {
        document.structure.tableOfContents = this.generateTableOfContents(document);
      }

      // Apply template
      const template = this.templates.get(document.template);
      if (template) {
        document.styledContent = this.applyTemplate(document, template);
      }

      // Save to history
      this.documentHistory.push(document);
      this.versionControl.set(document.id, {
        current: document,
        versions: [document]
      });

      this.currentDocument = document;
      console.log('Document generated successfully');

      return document;
    } catch (error) {
      console.error('Document generation failed:', error);
      throw error;
    }
  }

  async processSteps(steps, recordingSession) {
    const processedSteps = [];

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const processedStep = await this.processStep(step, i, steps, recordingSession);

      if (processedStep) {
        processedSteps.push(processedStep);
      }
    }

    return processedSteps;
  }

  async processStep(step, index, allSteps, recordingSession) {
    try {
      // Analyze step context
      const context = this.analyzeStepContext(step, index, allSteps);

      // Generate step description
      const description = await this.generateStepDescription(step, context);

      // Create processed step
      const processedStep = {
        id: step.id || this.generateStepId(),
        sequence: index + 1,
        type: step.type,
        action: this.categorizeAction(step),
        description: description,
        originalStep: step,
        context: context,
        screenshotId: step.screenshotId || null,
        screenshotUrl: step.screenshotUrl || null,
        timestamp: step.timestamp || Date.now(),
        metadata: {
          element: step.data?.element || null,
          position: step.data?.position || null,
          value: step.data?.value || null,
          url: step.data?.url || null,
          duration: step.duration || null,
          difficulty: this.assessStepDifficulty(step, context)
        }
      };

      return processedStep;
    } catch (error) {
      console.warn(`Failed to process step ${index}:`, error);
      return null;
    }
  }

  analyzeStepContext(step, index, allSteps) {
    const context = {
      previousSteps: allSteps.slice(0, index),
      nextSteps: allSteps.slice(index + 1),
      surroundingSteps: allSteps.slice(Math.max(0, index - 2), index + 3),
      stepIndex: index,
      totalSteps: allSteps.length
    };

    // Apply context analyzers
    for (const [name, analyzer] of this.contextAnalyzers) {
      const analysis = analyzer(allSteps, index);
      if (analysis) {
        context.analysis = analysis;
        break;
      }
    }

    return context;
  }

  async generateStepDescription(step, context) {
    const action = step.type;
    const element = step.data?.element;
    const actionTemplate = this.actionTemplates.get(action);

    if (!actionTemplate) {
      return this.generateFallbackDescription(step, context);
    }

    // Get element description
    const elementDescription = this.getElementDescription(element);

    // Get specific template based on element type
    let template = actionTemplate.patterns[0];
    if (actionTemplate.context && element) {
      const contextKey = element.type || element.tagName?.toLowerCase() || 'default';
      template = actionTemplate.context[contextKey] || actionTemplate.context.default || template;
    }

    // Fill template with data
    let description = template
      .replace('{element}', elementDescription)
      .replace('{label}', element?.textContent?.trim() || elementDescription)
      .replace('{value}', this.sanitizeValue(step.data?.value || ''))
      .replace('{url}', step.data?.url || '')
      .replace('{title}', step.data?.title || '')
      .replace('{direction}', step.data?.direction || 'down');

    // Add context-specific enhancements
    description = this.enhanceDescriptionWithContext(description, step, context);

    return description;
  }

  getElementDescription(element) {
    if (!element) return 'element';

    const descriptor = this.elementDescriptors.get(element.tagName?.toLowerCase()) ||
                      this.elementDescriptors.get('default');

    return descriptor(element);
  }

  findLabelForElement(element) {
    // Find associated label
    if (element.id) {
      const label = document.querySelector(`label[for="${element.id}"]`);
      if (label) {
        return label.textContent.trim();
      }
    }

    // Find parent label
    const parentLabel = element.closest('label');
    if (parentLabel) {
      return parentLabel.textContent.trim();
    }

    // Look for preceding text
    const parent = element.parentElement;
    if (parent) {
      const textNodes = Array.from(parent.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (textNodes.length > 0) {
        return textNodes[0].textContent.trim();
      }
    }

    return null;
  }

  sanitizeValue(value) {
    if (typeof value !== 'string') return String(value);

    // Redact sensitive information
    const sensitivePatterns = [
      /password/i,
      /credit.*card/i,
      /ssn/i,
      /social.*security/i,
      /secret/i,
      /token/i
    ];

    if (sensitivePatterns.some(pattern => pattern.test(value))) {
      return '[REDACTED]';
    }

    // Limit length
    if (value.length > 50) {
      return value.substring(0, 47) + '...';
    }

    return value;
  }

  enhanceDescriptionWithContext(description, step, context) {
    // Add contextual information
    if (context.analysis) {
      switch (context.analysis.type) {
        case 'form':
          description += ` (${context.analysis.purpose})`;
          break;
        case 'navigation':
          description += ` (${context.analysis.purpose})`;
          break;
        case 'sequence':
          description += ` (${context.analysis.pattern})`;
          break;
      }
    }

    // Add step position context
    if (context.stepIndex === 0) {
      description = 'First, ' + description.charAt(0).toLowerCase() + description.slice(1);
    } else if (context.stepIndex === context.totalSteps - 1) {
      description += ' (final step)';
    }

    return description;
  }

  generateFallbackDescription(step, context) {
    const action = step.type;
    const element = this.getElementDescription(step.data?.element);

    return `${action} ${element}`;
  }

  categorizeAction(step) {
    const type = step.type;
    const element = step.data?.element;

    // Enhanced categorization
    const actionMap = {
      'click': 'interaction',
      'double_click': 'interaction',
      'input': 'data_entry',
      'submit': 'submission',
      'navigate': 'navigation',
      'scroll': 'navigation',
      'focus': 'interaction',
      'blur': 'interaction',
      'change': 'data_entry',
      'keydown': 'interaction',
      'keyup': 'interaction'
    };

    return actionMap[type] || 'unknown';
  }

  assessStepDifficulty(step, context) {
    let difficulty = 1; // Base difficulty

    // Increase difficulty for complex elements
    if (step.data?.element?.tagName === 'SELECT' ||
        step.data?.element?.type === 'file') {
      difficulty += 1;
    }

    // Increase difficulty for form submissions
    if (step.type === 'submit') {
      difficulty += 1;
    }

    // Adjust based on context complexity
    if (context.analysis) {
      difficulty += context.analysis.complexity || 0;
    }

    return Math.min(difficulty, 5); // Cap at 5
  }

  analyzeFormPurpose(formSteps) {
    const submitStep = formSteps.find(step => step.type === 'submit');
    if (submitStep) {
      const submitText = submitStep.data?.element?.textContent?.toLowerCase() || '';
      if (submitText.includes('login')) return 'user authentication';
      if (submitText.includes('register')) return 'user registration';
      if (submitText.includes('search')) return 'search functionality';
      if (submitText.includes('contact')) return 'contact form';
      return 'form submission';
    }
    return 'data entry';
  }

  analyzeNavigationPurpose(navigateStep, nextSteps) {
    const url = navigateStep.data?.url || '';
    if (url.includes('login')) return 'access login page';
    if (url.includes('dashboard')) return 'access dashboard';
    if (url.includes('profile')) return 'access profile page';
    return 'page navigation';
  }

  identifyTaskPattern(steps) {
    const actionTypes = steps.map(step => step.type);

    if (actionTypes.every(type => ['input', 'change'].includes(type))) {
      return 'data entry sequence';
    }
    if (actionTypes.includes('navigate')) {
      return 'navigation flow';
    }
    if (actionTypes.filter(type => type === 'click').length > 2) {
      return 'multi-step interaction';
    }
    return 'general task sequence';
  }

  groupStepsIntoSections(steps) {
    const sections = [];
    let currentSection = null;
    let sectionId = 1;

    for (const step of steps) {
      // Determine if step should start new section
      const shouldStartSection = this.shouldStartNewSection(step, currentSection);

      if (shouldStartSection || !currentSection) {
        currentSection = {
          id: `section-${sectionId++}`,
          title: this.generateSectionTitle(step, sectionId),
          description: this.generateSectionDescription(step),
          steps: [],
          type: this.determineSectionType(step),
          purpose: this.determineSectionPurpose(step)
        };
        sections.push(currentSection);
      }

      currentSection.steps.push(step);
    }

    return sections;
  }

  shouldStartNewSection(step, currentSection) {
    if (!currentSection) return true;

    // New section on navigation
    if (step.type === 'navigate') return true;

    // New section on form submission
    if (step.type === 'submit') return true;

    // New section if context changes significantly
    if (step.context?.analysis?.type !== currentSection.type) return true;

    // New section if too many steps in current section
    if (currentSection.steps.length >= 10) return true;

    return false;
  }

  generateSectionTitle(step, sectionId) {
    if (step.type === 'navigate') {
      const url = step.data?.url || '';
      const title = step.data?.title || 'Page Navigation';
      return `${sectionId}. ${title}`;
    }

    if (step.context?.analysis?.purpose) {
      return `${sectionId}. ${step.context.analysis.purpose}`;
    }

    return `${sectionId}. ${this.getActionTitle(step.type)}`;
  }

  generateSectionDescription(step) {
    if (step.context?.analysis?.description) {
      return step.context.analysis.description;
    }

    const actionDescriptions = {
      'navigate': 'Navigate to a new page or section',
      'submit': 'Complete and submit a form',
      'input': 'Enter information into form fields',
      'click': 'Interact with page elements'
    };

    return actionDescriptions[step.type] || 'Perform an action';
  }

  getActionTitle(actionType) {
    const titles = {
      'click': 'Interaction Steps',
      'input': 'Data Entry',
      'submit': 'Form Submission',
      'navigate': 'Navigation',
      'scroll': 'Page Scrolling'
    };

    return titles[actionType] || 'Steps';
  }

  determineSectionType(step) {
    if (step.type === 'navigate') return 'navigation';
    if (step.type === 'submit') return 'submission';
    if (step.type === 'input' || step.type === 'change') return 'data_entry';
    return 'interaction';
  }

  determineSectionPurpose(step) {
    if (step.context?.analysis?.purpose) {
      return step.context.analysis.purpose;
    }
    return 'general';
  }

  processScreenshots(screenshots, steps) {
    const processedScreenshots = [];

    screenshots.forEach(screenshot => {
      // Find associated step
      const associatedStep = steps.find(step => step.screenshotId === screenshot.id);

      const processedScreenshot = {
        id: screenshot.id,
        url: screenshot.url || screenshot.dataUrl,
        dataUrl: screenshot.dataUrl,
        width: screenshot.dimensions?.width || 0,
        height: screenshot.dimensions?.height || 0,
        format: screenshot.format || 'png',
        fileSize: screenshot.fileSize || 0,
        timestamp: screenshot.timestamp,
        trigger: screenshot.trigger,
        associatedStepId: associatedStep?.id || null,
        associatedStepIndex: associatedStep?.sequence || null,
        context: screenshot.context,
        caption: this.generateScreenshotCaption(screenshot, associatedStep),
        metadata: screenshot.metadata
      };

      processedScreenshots.push(processedScreenshot);
    });

    return processedScreenshots;
  }

  generateScreenshotCaption(screenshot, associatedStep) {
    if (associatedStep) {
      return `Step ${associatedStep.sequence}: ${associatedStep.description}`;
    }

    const triggerLabels = {
      'click': 'User interaction',
      'input': 'Data entry',
      'submit': 'Form submission',
      'navigate': 'Page navigation',
      'manual': 'Manual screenshot',
      'step': 'Process step'
    };

    return triggerLabels[screenshot.trigger] || 'Screenshot';
  }

  generateTableOfContents(document) {
    const toc = [];

    // Add sections to TOC
    document.sections.forEach(section => {
      toc.push({
        id: section.id,
        title: section.title,
        level: 1,
        page: null // Will be calculated during rendering
      });

      // Add subsections if needed
      if (section.steps.length > 5) {
        section.steps.forEach((step, index) => {
          if (index % 3 === 0) { // Add every 3rd step to TOC
            toc.push({
              id: `${section.id}-step-${step.sequence}`,
              title: step.description,
              level: 2,
              page: null
            });
          }
        });
      }
    });

    return toc;
  }

  applyTemplate(document, template) {
    // Generate styled document content
    const content = {
      html: this.generateHTML(document, template),
      markdown: this.generateMarkdown(document, template),
      json: JSON.stringify(document, null, 2)
    };

    return content;
  }

  generateHTML(document, template) {
    let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${document.title}</title>
    <style>
        ${this.generateCSS(template.styles)}
    </style>
</head>
<body>
    <div class="document-container">
        ${this.generateDocumentHeader(document, template)}
        ${this.generateDocumentBody(document, template)}
        ${this.generateDocumentFooter(document, template)}
    </div>
</body>
</html>`;

    return html;
  }

  generateCSS(styles) {
    return `
        body {
            font-family: ${styles.typography.fontFamily};
            font-size: ${styles.typography.fontSize};
            line-height: ${styles.typography.lineHeight};
            color: ${styles.typography.color};
            background-color: ${styles.colors.background};
            margin: 0;
            padding: 0;
        }

        .document-container {
            max-width: ${styles.layout.maxWidth};
            margin: ${styles.layout.margin};
            padding: ${styles.layout.padding};
        }

        h1, h2, h3, h4 {
            color: ${styles.colors.primary};
        }

        .step {
            margin-bottom: ${styles.spacing.stepSpacing};
            padding: 16px;
            border-left: 4px solid ${styles.colors.accent};
            background-color: ${styles.colors.background};
            border-radius: 4px;
        }

        .step-number {
            font-weight: bold;
            color: ${styles.colors.primary};
        }

        .screenshot {
            max-width: 100%;
            height: auto;
            border: 1px solid ${styles.colors.border};
            border-radius: 4px;
            margin: ${styles.spacing.paragraphSpacing} 0;
        }

        .toc {
            background-color: ${styles.colors.background};
            border: 1px solid ${styles.colors.border};
            border-radius: 4px;
            padding: 16px;
            margin-bottom: ${styles.spacing.sectionSpacing};
        }

        .toc ul {
            list-style-type: none;
            padding-left: 0;
        }

        .toc li {
            margin-bottom: 8px;
        }

        .toc a {
            color: ${styles.colors.accent};
            text-decoration: none;
        }

        .toc a:hover {
            text-decoration: underline;
        }
    `;
  }

  generateDocumentHeader(document, template) {
    if (!template.structure.header) return '';

    let header = '<header class="document-header">';

    if (template.structure.header.title) {
        header += `<h1>${document.title}</h1>`;
    }

    if (template.structure.header.description && document.description) {
        header += `<p class="document-description">${document.description}</p>`;
    }

    if (template.structure.header.metadata) {
        header += '<div class="document-metadata">';
        header += `<p><strong>Generated:</strong> ${new Date(document.metadata.createdAt).toLocaleString()}</p>`;
        header += `<p><strong>Duration:</strong> ${this.formatDuration(document.metadata.recordingDuration)}</p>`;
        header += `<p><strong>Steps:</strong> ${document.metadata.totalSteps}</p>`;
        header += `<p><strong>Screenshots:</strong> ${document.metadata.totalScreenshots}</p>`;
        header += '</div>';
    }

    header += '</header>';

    return header;
  }

  generateDocumentBody(document, template) {
    let body = '<main class="document-body">';

    // Table of Contents
    if (template.structure.body.tableOfContents && document.structure.tableOfContents.length > 0) {
        body += '<nav class="table-of-contents">';
        body += '<h2>Table of Contents</h2>';
        body += '<ul>';

        document.structure.tableOfContents.forEach(item => {
            body += `<li class="toc-level-${item.level}">`;
            body += `<a href="#${item.id}">${item.title}</a>`;
            body += '</li>';
        });

        body += '</ul>';
        body += '</nav>';
    }

    // Sections
    if (template.structure.body.sections) {
        document.sections.forEach(section => {
            body += `<section id="${section.id}" class="document-section">`;
            body += `<h2>${section.title}</h2>`;

            if (section.description) {
                body += `<p class="section-description">${section.description}</p>`;
            }

            // Steps
            if (template.structure.body.steps) {
                section.steps.forEach(step => {
                    body += this.generateStepHTML(step, template);
                });
            }

            body += '</section>';
        });
    } else {
        // Direct steps (no sections)
        document.steps.forEach(step => {
            body += this.generateStepHTML(step, template);
        });
    }

    body += '</main>';

    return body;
  }

  generateStepHTML(step, template) {
    let stepHTML = `<div id="step-${step.sequence}" class="step">`;

    stepHTML += `<div class="step-header">`;
    stepHTML += `<span class="step-number">Step ${step.sequence}:</span>`;
    stepHTML += `<span class="step-description">${step.description}</span>`;
    stepHTML += '</div>';

    // Add screenshot if available
    if (template.structure.body.screenshots && step.screenshotUrl) {
        const screenshot = document.currentDocument?.screenshots?.find(s => s.id === step.screenshotId);
        if (screenshot) {
            stepHTML += `<div class="step-screenshot">`;
            stepHTML += `<img src="${screenshot.url}" alt="${screenshot.caption}" class="screenshot">`;
            if (screenshot.caption) {
                stepHTML += `<p class="screenshot-caption">${screenshot.caption}</p>`;
            }
            stepHTML += '</div>';
        }
    }

    // Add timestamp if enabled
    if (this.generationSettings.includeTimestamps) {
        stepHTML += `<div class="step-timestamp">`;
        stepHTML += `<small>${new Date(step.timestamp).toLocaleTimeString()}</small>`;
        stepHTML += '</div>';
    }

    stepHTML += '</div>';

    return stepHTML;
  }

  generateDocumentFooter(document, template) {
    if (!template.structure.footer) return '';

    let footer = '<footer class="document-footer">';

    if (template.structure.footer.generatedBy) {
        footer += '<p class="generated-by">';
        footer += 'Generated by <strong>Docs-It</strong> documentation generator';
        footer += '</p>';
    }

    if (template.structure.footer.version) {
        footer += `<p class="document-version">Version ${document.metadata.version}</p>`;
    }

    footer += '</footer>';

    return footer;
  }

  generateMarkdown(document, template) {
    let markdown = `# ${document.title}\n\n`;

    if (document.description) {
        markdown += `${document.description}\n\n`;
    }

    // Table of Contents
    if (document.structure.tableOfContents.length > 0) {
        markdown += '## Table of Contents\n\n';
        document.structure.tableOfContents.forEach(item => {
            const indent = '  '.repeat(item.level - 1);
            markdown += `${indent}- [${item.title}](#${item.id})\n`;
        });
        markdown += '\n';
    }

    // Sections
    document.sections.forEach(section => {
        markdown += `## ${section.title}\n\n`;

        if (section.description) {
            markdown += `${section.description}\n\n`;
        }

        section.steps.forEach(step => {
            markdown += `### Step ${step.sequence}: ${step.description}\n\n`;

            if (step.screenshotUrl) {
                markdown += `![${step.description}](${step.screenshotUrl})\n\n`;
            }
        });
    });

    return markdown;
  }

  formatDuration(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    if (minutes > 0) {
        return `${minutes}m ${remainingSeconds}s`;
    }
    return `${seconds}s`;
  }

  generateDocumentId() {
    return `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateStepId() {
    return `step_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateDocumentTitle(recordingSession) {
    const url = new URL(recordingSession.url || 'http://localhost');
    const pathParts = url.pathname.split('/').filter(Boolean);
    const lastPart = pathParts[pathParts.length - 1] || 'home';

    // Convert to title case
    return lastPart.split(/[-_]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ') + ' Documentation';
  }

  generateDocumentDescription(recordingSession) {
    const stepCount = recordingSession.steps.length;
    const screenshotCount = recordingSession.screenshots.length;
    const duration = recordingSession.duration || 0;

    return `Step-by-step documentation generated from browser recording. Contains ${stepCount} steps, ${screenshotCount} screenshots, and took ${this.formatDuration(duration)} to record.`;
  }

  async loadUserPreferences() {
    try {
      const storageInstance = (typeof window !== 'undefined' && window.storage) ? window.storage : storage;
      const preferences = await storageInstance.get('document_generation_preferences');
      if (preferences) {
        Object.assign(this.generationSettings, preferences);
      }
    } catch (error) {
      console.warn('Failed to load document generation preferences:', error);
    }
  }

  updateSettings(settings) {
    Object.assign(this.generationSettings, settings);
    // Save preferences
    const storageInstance = (typeof window !== 'undefined' && window.storage) ? window.storage : storage;
    storageInstance.set('document_generation_preferences', this.generationSettings);
  }

  getTemplates() {
    return Array.from(this.templates.values());
  }

  getTemplate(name) {
    return this.templates.get(name);
  }

  getCurrentDocument() {
    return this.currentDocument;
  }

  getDocumentHistory() {
    return this.documentHistory;
  }

  // Version Control Methods
  createVersion(documentId, changes) {
    const versionControl = this.versionControl.get(documentId);
    if (!versionControl) return null;

    const newVersion = {
      id: this.generateVersionId(),
      timestamp: Date.now(),
      changes: changes,
      document: JSON.parse(JSON.stringify(versionControl.current))
    };

    versionControl.versions.push(newVersion);
    versionControl.current = newVersion.document;

    return newVersion;
  }

  getVersion(documentId, versionId) {
    const versionControl = this.versionControl.get(documentId);
    if (!versionControl) return null;

    return versionControl.versions.find(v => v.id === versionId);
  }

  getVersions(documentId) {
    const versionControl = this.versionControl.get(documentId);
    return versionControl ? versionControl.versions : [];
  }

  revertToVersion(documentId, versionId) {
    const versionControl = this.versionControl.get(documentId);
    if (!versionControl) return false;

    const version = versionControl.versions.find(v => v.id === versionId);
    if (!version) return false;

    versionControl.current = JSON.parse(JSON.stringify(version.document));
    this.currentDocument = versionControl.current;

    return true;
  }

  generateVersionId() {
    return `v${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  }

  // Export Methods
  exportDocument(document, format = 'html') {
    switch (format) {
      case 'html':
        return document.styledContent?.html || this.generateHTML(document, this.templates.get(document.template));
      case 'markdown':
        return document.styledContent?.markdown || this.generateMarkdown(document, this.templates.get(document.template));
      case 'json':
        return document.styledContent?.json || JSON.stringify(document, null, 2);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  // Search Methods
  searchDocuments(query) {
    const results = [];
    const lowerQuery = query.toLowerCase();

    this.documentHistory.forEach(document => {
      let score = 0;

      // Search in title
      if (document.title.toLowerCase().includes(lowerQuery)) {
        score += 10;
      }

      // Search in description
      if (document.description.toLowerCase().includes(lowerQuery)) {
        score += 5;
      }

      // Search in steps
      document.steps.forEach(step => {
        if (step.description.toLowerCase().includes(lowerQuery)) {
          score += 2;
        }
      });

      // Search in sections
      document.sections.forEach(section => {
        if (section.title.toLowerCase().includes(lowerQuery)) {
          score += 3;
        }
        if (section.description.toLowerCase().includes(lowerQuery)) {
          score += 2;
        }
      });

      if (score > 0) {
        results.push({
          document,
          score,
          matches: this.getSearchMatches(document, query)
        });
      }
    });

    // Sort by score (highest first)
    results.sort((a, b) => b.score - a.score);

    return results;
  }

  getSearchMatches(document, query) {
    const lowerQuery = query.toLowerCase();
    const matches = [];

    // Check title
    if (document.title.toLowerCase().includes(lowerQuery)) {
      matches.push({ type: 'title', text: document.title });
    }

    // Check description
    if (document.description.toLowerCase().includes(lowerQuery)) {
      matches.push({ type: 'description', text: document.description });
    }

    // Check steps
    document.steps.forEach(step => {
      if (step.description.toLowerCase().includes(lowerQuery)) {
        matches.push({
          type: 'step',
          text: step.description,
          stepNumber: step.sequence
        });
      }
    });

    return matches;
  }

  // Preview and Editing Methods
  previewDocument(document) {
    return this.exportDocument(document, 'html');
  }

  updateStep(documentId, stepId, updates) {
    const document = this.getDocumentById(documentId);
    if (!document) return false;

    const step = document.steps.find(s => s.id === stepId);
    if (!step) return false;

    // Store changes for version control
    const changes = {
      type: 'step_update',
      stepId,
      oldValues: { description: step.description },
      newValues: updates,
      timestamp: Date.now()
    };

    // Apply updates
    Object.assign(step, updates);

    // Create new version
    this.createVersion(documentId, changes);

    return true;
  }

  reorderSteps(documentId, newOrder) {
    const document = this.getDocumentById(documentId);
    if (!document) return false;

    const changes = {
      type: 'step_reorder',
      oldOrder: document.steps.map(s => s.id),
      newOrder,
      timestamp: Date.now()
    };

    // Reorder steps
    const stepMap = new Map(document.steps.map(s => [s.id, s]));
    document.steps = newOrder.map(id => stepMap.get(id)).filter(Boolean);

    // Update sequence numbers
    document.steps.forEach((step, index) => {
      step.sequence = index + 1;
    });

    // Create new version
    this.createVersion(documentId, changes);

    return true;
  }

  getDocumentById(documentId) {
    return this.documentHistory.find(d => d.id === documentId);
  }
}

// Export for build process
export default DocumentGenerator;

// Make DocumentGenerator available globally at runtime
if (typeof window !== 'undefined') {
  window.DocumentGenerator = DocumentGenerator;
}