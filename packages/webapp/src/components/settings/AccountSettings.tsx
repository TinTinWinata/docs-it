import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Select } from '../ui/Select';
import {
  Settings,
  Save,
  X,
  Trash2,
  Download,
  RefreshCw,
  Shield,
  Database,
  Monitor,
  Bell,
  Palette,
  Keyboard
} from 'lucide-react';

interface AccountSettingsProps {
  user: User;
  onSettingsUpdate: (settings: AccountSettingsData) => Promise<void>;
  onAccountDeletion: () => Promise<void>;
  onDataExport: () => Promise<void>;
  onDataRefresh: () => Promise<void>;
}

interface AccountSettingsData {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  dateFormat: string;
  numberFormat: string;
  autoSave: boolean;
  notifications: {
    email: boolean;
    browser: boolean;
    mobile: boolean;
    marketing: boolean;
    security: boolean;
  };
  privacy: {
    profileVisibility: 'public' | 'private' | 'friends';
    showActivity: boolean;
    showEmail: boolean;
    allowDataCollection: boolean;
  };
  performance: {
    highQualityImages: boolean;
    animations: boolean;
    autoPlayMedia: boolean;
    preloadData: boolean;
  };
}

const AccountSettings: React.FC<AccountSettingsProps> = ({
  user,
  onSettingsUpdate,
  onAccountDeletion,
  onDataExport,
  onDataRefresh,
}) => {
  const [settings, setSettings] = useState<AccountSettingsData>({
    theme: 'light',
    language: user.language || 'en',
    timezone: user.timezone || 'UTC',
    dateFormat: 'MM/DD/YYYY',
    numberFormat: '1,234.56',
    autoSave: true,
    notifications: {
      email: true,
      browser: true,
      mobile: true,
      marketing: false,
      security: true,
    },
    privacy: {
      profileVisibility: 'private',
      showActivity: false,
      showEmail: false,
      allowDataCollection: true,
    },
    performance: {
      highQualityImages: true,
      animations: true,
      autoPlayMedia: false,
      preloadData: true,
    },
  });

  const [isLoading, setIsLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    // Load saved settings from user data or localStorage
    const savedSettings = localStorage.getItem('accountSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error('Failed to load saved settings:', error);
      }
    }
  }, []);

  const handleSettingsChange = (section: keyof AccountSettingsData, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
    setHasChanges(true);
  };

  const handleDirectSettingChange = (field: keyof AccountSettingsData, value: any) => {
    setSettings(prev => ({
      ...prev,
      [field]: value,
    }));
    setHasChanges(true);
  };

  const handleSaveSettings = async () => {
    setIsLoading(true);
    try {
      await onSettingsUpdate(settings);
      localStorage.setItem('accountSettings', JSON.stringify(settings));
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSettings = () => {
    setSettings({
      theme: 'light',
      language: user.language || 'en',
      timezone: user.timezone || 'UTC',
      dateFormat: 'MM/DD/YYYY',
      numberFormat: '1,234.56',
      autoSave: true,
      notifications: {
        email: true,
        browser: true,
        mobile: true,
        marketing: false,
        security: true,
      },
      privacy: {
        profileVisibility: 'private',
        showActivity: false,
        showEmail: false,
        allowDataCollection: true,
      },
      performance: {
        highQualityImages: true,
        animations: true,
        autoPlayMedia: false,
        preloadData: true,
      },
    });
    setHasChanges(true);
  };

  const handleDeleteAccount = async () => {
    setIsLoading(true);
    try {
      await onAccountDeletion();
    } catch (error) {
      console.error('Failed to delete account:', error);
    } finally {
      setIsLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  const languageOptions = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Español' },
    { value: 'fr', label: 'Français' },
    { value: 'de', label: 'Deutsch' },
    { value: 'it', label: 'Italiano' },
    { value: 'pt', label: 'Português' },
    { value: 'zh', label: '中文' },
    { value: 'ja', label: '日本語' },
  ];

  const timezoneOptions = [
    { value: 'UTC', label: 'UTC' },
    { value: 'EST', label: 'Eastern Time (EST)' },
    { value: 'CST', label: 'Central Time (CST)' },
    { value: 'MST', label: 'Mountain Time (MST)' },
    { value: 'PST', label: 'Pacific Time (PST)' },
    { value: 'GMT', label: 'Greenwich Mean Time (GMT)' },
    { value: 'CET', label: 'Central European Time (CET)' },
    { value: 'AEST', label: 'Australian Eastern Time (AEST)' },
  ];

  const dateFormatOptions = [
    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
    { value: 'MMMM D, YYYY', label: 'January 1, 2024' },
    { value: 'D MMMM YYYY', label: '1 January 2024' },
  ];

  const numberFormatOptions = [
    { value: '1,234.56', label: '1,234.56 (English)' },
    { value: '1.234,56', label: '1.234,56 (European)' },
    { value: '1 234,56', label: '1 234,56 (French)' },
    { value: '1,234.56', label: '1,234.56 (German)' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Account Settings</h2>
          <p className="text-gray-600 mt-1">
            Customize your account preferences and privacy settings
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {hasChanges && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetSettings}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          )}
          <Button
            onClick={handleSaveSettings}
            disabled={!hasChanges || isLoading}
          >
            <Save className="h-4 w-4 mr-2" />
            Save Settings
          </Button>
        </div>
      </div>

      {/* General Settings */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Settings className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900">General Settings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Theme
            </label>
            <Select
              value={settings.theme}
              onValueChange={(value: 'light' | 'dark' | 'auto') =>
                handleDirectSettingChange('theme', value)
              }
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto (System)</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language
            </label>
            <Select
              value={settings.language}
              onValueChange={(value) =>
                handleDirectSettingChange('language', value)
              }
            >
              {languageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Timezone
            </label>
            <Select
              value={settings.timezone}
              onValueChange={(value) =>
                handleDirectSettingChange('timezone', value)
              }
            >
              {timezoneOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Format
            </label>
            <Select
              value={settings.dateFormat}
              onValueChange={(value) =>
                handleDirectSettingChange('dateFormat', value)
              }
            >
              {dateFormatOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number Format
            </label>
            <Select
              value={settings.numberFormat}
              onValueChange={(value) =>
                handleDirectSettingChange('numberFormat', value)
              }
            >
              {numberFormatOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="autoSave"
              checked={settings.autoSave}
              onChange={(e) =>
                handleDirectSettingChange('autoSave', e.target.checked)
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="autoSave" className="text-sm font-medium text-gray-700">
              Enable Auto-save
            </label>
          </div>
        </div>
      </Card>

      {/* Notification Settings */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Bell className="h-5 w-5 text-green-600" />
          <h3 className="text-lg font-medium text-gray-900">Notification Preferences</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Email Notifications</div>
                <div className="text-xs text-gray-500">Receive updates via email</div>
              </div>
              <input
                type="checkbox"
                checked={settings.notifications.email}
                onChange={(e) =>
                  handleSettingsChange('notifications', 'email', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Browser Notifications</div>
                <div className="text-xs text-gray-500">Desktop notifications in browser</div>
              </div>
              <input
                type="checkbox"
                checked={settings.notifications.browser}
                onChange={(e) =>
                  handleSettingsChange('notifications', 'browser', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Mobile Notifications</div>
                <div className="text-xs text-gray-500">Push notifications on mobile</div>
              </div>
              <input
                type="checkbox"
                checked={settings.notifications.mobile}
                onChange={(e) =>
                  handleSettingsChange('notifications', 'mobile', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Marketing Updates</div>
                <div className="text-xs text-gray-500">Product news and features</div>
              </div>
              <input
                type="checkbox"
                checked={settings.notifications.marketing}
                onChange={(e) =>
                  handleSettingsChange('notifications', 'marketing', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Security Alerts</div>
                <div className="text-xs text-gray-500">Important security notifications</div>
              </div>
              <input
                type="checkbox"
                checked={settings.notifications.security}
                onChange={(e) =>
                  handleSettingsChange('notifications', 'security', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Privacy Settings */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Shield className="h-5 w-5 text-purple-600" />
          <h3 className="text-lg font-medium text-gray-900">Privacy Settings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Visibility
            </label>
            <Select
              value={settings.privacy.profileVisibility}
              onValueChange={(value: 'public' | 'private' | 'friends') =>
                handleSettingsChange('privacy', 'profileVisibility', value)
              }
            >
              <option value="public">Public</option>
              <option value="private">Private</option>
              <option value="friends">Friends Only</option>
            </Select>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Show Activity</div>
                <div className="text-xs text-gray-500">Display your recent activity</div>
              </div>
              <input
                type="checkbox"
                checked={settings.privacy.showActivity}
                onChange={(e) =>
                  handleSettingsChange('privacy', 'showActivity', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Show Email</div>
                <div className="text-xs text-gray-500">Display email address publicly</div>
              </div>
              <input
                type="checkbox"
                checked={settings.privacy.showEmail}
                onChange={(e) =>
                  handleSettingsChange('privacy', 'showEmail', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Data Collection</div>
                <div className="text-xs text-gray-500">Allow analytics and improvement</div>
              </div>
              <input
                type="checkbox"
                checked={settings.privacy.allowDataCollection}
                onChange={(e) =>
                  handleSettingsChange('privacy', 'allowDataCollection', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Performance Settings */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Monitor className="h-5 w-5 text-orange-600" />
          <h3 className="text-lg font-medium text-gray-900">Performance Settings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">High Quality Images</div>
                <div className="text-xs text-gray-500">Load high resolution images</div>
              </div>
              <input
                type="checkbox"
                checked={settings.performance.highQualityImages}
                onChange={(e) =>
                  handleSettingsChange('performance', 'highQualityImages', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Animations</div>
                <div className="text-xs text-gray-500">Enable UI animations</div>
              </div>
              <input
                type="checkbox"
                checked={settings.performance.animations}
                onChange={(e) =>
                  handleSettingsChange('performance', 'animations', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Auto-play Media</div>
                <div className="text-xs text-gray-500">Automatically play videos</div>
              </div>
              <input
                type="checkbox"
                checked={settings.performance.autoPlayMedia}
                onChange={(e) =>
                  handleSettingsChange('performance', 'autoPlayMedia', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Preload Data</div>
                <div className="text-xs text-gray-500">Preload data for faster access</div>
              </div>
              <input
                type="checkbox"
                checked={settings.performance.preloadData}
                onChange={(e) =>
                  handleSettingsChange('performance', 'preloadData', e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Data Management */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Database className="h-5 w-5 text-red-600" />
          <h3 className="text-lg font-medium text-gray-900">Data Management</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            variant="outline"
            className="justify-start"
            onClick={onDataExport}
            disabled={isLoading}
          >
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>

          <Button
            variant="outline"
            className="justify-start"
            onClick={onDataRefresh}
            disabled={isLoading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Cache
          </Button>

          <Button
            variant="destructive"
            className="justify-start"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={isLoading}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Account
          </Button>
        </div>

        {showDeleteConfirm && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Trash2 className="h-5 w-5 text-red-600" />
              <h4 className="text-lg font-medium text-red-900">Delete Account</h4>
            </div>
            <p className="text-sm text-red-700 mb-4">
              This action cannot be undone. All your data will be permanently deleted.
            </p>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDeleteConfirm(false)}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeleteAccount}
                disabled={isLoading}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Account
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AccountSettings;