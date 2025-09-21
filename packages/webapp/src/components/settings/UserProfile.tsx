import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Select } from '../ui/Select';
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Save,
  X,
  Camera,
  Globe,
  Briefcase,
  Users
} from 'lucide-react';

interface UserProfileProps {
  user: User;
  onUserUpdate: (updates: Partial<User>) => Promise<void>;
  onAvatarUpload: (file: File) => Promise<string>;
}

interface EditableField {
  label: string;
  value: string;
  field: keyof User;
  type?: 'text' | 'email' | 'tel' | 'select';
  options?: { value: string; label: string }[];
  icon: React.ReactNode;
  required?: boolean;
}

const UserProfile: React.FC<UserProfileProps> = ({
  user,
  onUserUpdate,
  onAvatarUpload,
}) => {
  const [editingField, setEditingField] = useState<keyof User | null>(null);
  const [editValue, setEditValue] = useState('');
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [localUser, setLocalUser] = useState<User>(user);

  useEffect(() => {
    setLocalUser(user);
  }, [user]);

  const editableFields: EditableField[] = [
    {
      label: 'Full Name',
      value: localUser.name,
      field: 'name',
      icon: <UserIcon className="h-4 w-4" />,
      required: true,
    },
    {
      label: 'Email Address',
      value: localUser.email,
      field: 'email',
      type: 'email',
      icon: <Mail className="h-4 w-4" />,
      required: true,
    },
    {
      label: 'Phone Number',
      value: localUser.phone || '',
      field: 'phone',
      type: 'tel',
      icon: <Phone className="h-4 w-4" />,
    },
    {
      label: 'Location',
      value: localUser.location || '',
      field: 'location',
      icon: <MapPin className="h-4 w-4" />,
    },
    {
      label: 'Timezone',
      value: localUser.timezone || 'UTC',
      field: 'timezone',
      type: 'select',
      options: [
        { value: 'UTC', label: 'UTC' },
        { value: 'EST', label: 'Eastern Time (EST)' },
        { value: 'CST', label: 'Central Time (CST)' },
        { value: 'MST', label: 'Mountain Time (MST)' },
        { value: 'PST', label: 'Pacific Time (PST)' },
        { value: 'GMT', label: 'Greenwich Mean Time (GMT)' },
        { value: 'CET', label: 'Central European Time (CET)' },
        { value: 'AEST', label: 'Australian Eastern Time (AEST)' },
      ],
      icon: <Globe className="h-4 w-4" />,
    },
    {
      label: 'Language',
      value: localUser.language || 'en',
      field: 'language',
      type: 'select',
      options: [
        { value: 'en', label: 'English' },
        { value: 'es', label: 'Español' },
        { value: 'fr', label: 'Français' },
        { value: 'de', label: 'Deutsch' },
        { value: 'it', label: 'Italiano' },
        { value: 'pt', label: 'Português' },
        { value: 'zh', label: '中文' },
        { value: 'ja', label: '日本語' },
      ],
      icon: <Globe className="h-4 w-4" />,
    },
  ];

  const handleEditStart = (field: keyof User, value: string) => {
    setEditingField(field);
    setEditValue(value);
  };

  const handleEditCancel = () => {
    setEditingField(null);
    setEditValue('');
  };

  const handleEditSave = async () => {
    if (!editingField) return;

    setIsLoading(true);
    try {
      await onUserUpdate({ [editingField]: editValue });
      setEditingField(null);
      setEditValue('');
    } catch (error) {
      console.error('Failed to update user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type and size
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB
      alert('Image must be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewAvatar(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    try {
      setIsLoading(true);
      const avatarUrl = await onAvatarUpload(file);
      await onUserUpdate({ avatar: avatarUrl });
      setPreviewAvatar(null);
    } catch (error) {
      console.error('Failed to upload avatar:', error);
      setPreviewAvatar(null);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getAccountAge = () => {
    const created = new Date(localUser.createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - created.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 30) return `${diffDays} days`;
    if (diffDays < 365) return `${Math.round(diffDays / 30)} months`;
    return `${Math.round(diffDays / 365)} years`;
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>
            <p className="text-gray-600 mt-1">
              Manage your personal information and account preferences
            </p>
          </div>
        </div>

        {/* Avatar Section */}
        <div className="flex items-center space-x-6 mb-8">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden">
              {previewAvatar ? (
                <img
                  src={previewAvatar}
                  alt="Avatar preview"
                  className="w-full h-full object-cover"
                />
              ) : localUser.avatar ? (
                <img
                  src={localUser.avatar}
                  alt={localUser.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-100">
                  <UserIcon className="h-12 w-12 text-blue-600" />
                </div>
              )}
            </div>

            <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
              <Camera className="h-4 w-4" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
                disabled={isLoading}
              />
            </label>
          </div>

          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900">
              {localUser.name}
            </h3>
            <p className="text-gray-600">{localUser.email}</p>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <Calendar className="h-4 w-4" />
                <span>Member for {getAccountAge()}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Briefcase className="h-4 w-4" />
                <span>{localUser.plan || 'Free'} Plan</span>
              </div>
            </div>
          </div>
        </div>

        {/* Account Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">Account Type</span>
            </div>
            <div className="mt-1">
              <span className="text-2xl font-bold text-gray-900">
                {localUser.plan || 'Free'}
              </span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Member Since</span>
            </div>
            <div className="mt-1">
              <span className="text-lg font-bold text-gray-900">
                {formatDate(localUser.createdAt)}
              </span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">Location</span>
            </div>
            <div className="mt-1">
              <span className="text-lg font-bold text-gray-900">
                {localUser.location || 'Not set'}
              </span>
            </div>
          </div>
        </div>

        {/* Editable Fields */}
        <div className="space-y-4">
          {editableFields.map((field) => (
            <div key={field.field} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3 flex-1">
                <div className="text-gray-500">
                  {field.icon}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-700">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </div>
                  {editingField === field.field ? (
                    field.type === 'select' ? (
                      <Select
                        value={editValue}
                        onValueChange={setEditValue}
                        className="mt-1"
                      >
                        {field.options?.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        type={field.type}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="mt-1"
                        required={field.required}
                      />
                    )
                  ) : (
                    <div className="mt-1">
                      <span className="text-gray-900">
                        {field.value || <span className="text-gray-400">Not set</span>}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {editingField === field.field ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleEditCancel}
                      disabled={isLoading}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleEditSave}
                      disabled={isLoading || !editValue.trim() || (field.required && !editValue.trim())}
                    >
                      <Save className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditStart(field.field, field.value)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Actions */}
      <Card className="p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Button
            variant="outline"
            className="justify-start"
            onClick={() => {
              // Navigate to security settings
              alert('Navigate to security settings');
            }}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Security Settings
          </Button>

          <Button
            variant="outline"
            className="justify-start"
            onClick={() => {
              // Navigate to notification settings
              alert('Navigate to notification settings');
            }}
          >
            <Mail className="h-4 w-4 mr-2" />
            Notification Preferences
          </Button>

          <Button
            variant="outline"
            className="justify-start"
            onClick={() => {
              // Export account data
              alert('Export account data');
            }}
          >
            <Users className="h-4 w-4 mr-2" />
            Export Data
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default UserProfile;