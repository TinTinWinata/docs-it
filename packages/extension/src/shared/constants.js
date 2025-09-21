// API Configuration
export const API_BASE_URL = 'http://localhost:3001/api';
export const API_TIMEOUT = 30000;

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
  SETTINGS: 'extension_settings',
  RECORDING_STATE: 'recording_state'
};

// Extension Settings Defaults
export const DEFAULT_SETTINGS = {
  autoCaptureScreenshots: true,
  screenshotQuality: 0.8,
  maxRecordingDuration: 1800000, // 30 minutes
  enableNotifications: true,
  theme: 'light',
  apiBaseUrl: API_BASE_URL
};

// Recording States
export const RECORDING_STATES = {
  IDLE: 'idle',
  RECORDING: 'recording',
  PAUSED: 'paused',
  PROCESSING: 'processing'
};

// Message Types
export const MESSAGE_TYPES = {
  START_RECORDING: 'START_RECORDING',
  STOP_RECORDING: 'STOP_RECORDING',
  PAUSE_RECORDING: 'PAUSE_RECORDING',
  RESUME_RECORDING: 'RESUME_RECORDING',
  SCREENSHOT_CAPTURED: 'SCREENSHOT_CAPTURED',
  RECORDING_STARTED: 'RECORDING_STARTED',
  RECORDING_STOPPED: 'RECORDING_STOPPED',
  ELEMENT_SELECTED: 'ELEMENT_SELECTED',
  DOM_ACTION_RECORDED: 'DOM_ACTION_RECORDED',
  AUTH_SUCCESS: 'AUTH_SUCCESS',
  AUTH_ERROR: 'AUTH_ERROR',
  API_ERROR: 'API_ERROR',
  STORAGE_UPDATED: 'STORAGE_UPDATED'
};

// Chrome Extension Permissions
export const PERMISSIONS = {
  REQUIRED: ['activeTab', 'storage', 'scripting', 'tabs'],
  OPTIONAL: ['downloads', 'notifications']
};

// Content Script Selectors
export const SELECTORS = {
  HIGHLIGHT_CLASS: 'docs-it-highlight',
  RECORDING_INDICATOR: 'docs-it-recording-indicator',
  ELEMENT_OVERLAY: 'docs-it-element-overlay',
  SCREENSHOT_OVERLAY: 'docs-it-screenshot-overlay'
};

// Error Types
export const ERROR_TYPES = {
  AUTH_REQUIRED: 'AUTH_REQUIRED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
};

// Document Status
export const DOCUMENT_STATUS = {
  DRAFT: 'draft',
  PROCESSING: 'processing',
  READY: 'ready',
  FAILED: 'failed'
};

// User Plans
export const USER_PLANS = {
  FREE: 'free',
  PRO: 'pro'
};

// Screenshot Formats
export const SCREENSHOT_FORMATS = {
  PNG: 'png',
  JPEG: 'jpeg'
};