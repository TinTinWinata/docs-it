import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import {
  Save,
  X,
  Trash2,
  Download,
  RefreshCw,
  Database,
  Monitor
} from 'lucide-react';

interface AccountSettingsProps {
  user: User;
  onSettingsUpdate: (settings: AccountSettingsData) => Promise<void>;
  onAccountDeletion: () => Promise<void>;
  onDataExport: () => Promise<void>;
  onDataRefresh: () => Promise<void>;
}

interface AccountSettingsData {
  performance: {
    highQualityImages: boolean;
    animations: boolean;
    autoPlayMedia: boolean;
    preloadData: boolean;
  };
}

const AccountSettings: React.FC<AccountSettingsProps> = ({
  onSettingsUpdate,
  onAccountDeletion,
  onDataExport,
  onDataRefresh,
}) => {
  const [settings, setSettings] = useState<AccountSettingsData>({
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

  const handleSettingsChange = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      performance: {
        ...prev.performance,
        [field]: value,
      },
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


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Performance & Data</h2>
          <p className="text-gray-600 mt-1">
            Manage performance settings and data operations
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
                  handleSettingsChange('highQualityImages', e.target.checked)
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
                  handleSettingsChange('animations', e.target.checked)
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
                  handleSettingsChange('autoPlayMedia', e.target.checked)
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
                  handleSettingsChange('preloadData', e.target.checked)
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
            variant="outline"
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
                variant="outline"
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