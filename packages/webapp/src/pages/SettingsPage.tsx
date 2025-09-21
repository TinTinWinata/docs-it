import React, { useState } from 'react';
import { useUser } from '../hooks/useApi';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import UserProfile from '../components/settings/UserProfile';
import AccountSettings from '../components/settings/AccountSettings';
import SecuritySettings from '../components/settings/SecuritySettings';
import SubscriptionManager from '../components/settings/SubscriptionManager';

const SettingsPage: React.FC = () => {
  const { data: user, loading, error, refetch } = useUser();
  const { updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'profile' | 'account' | 'security' | 'subscription'>('profile');

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    avatar: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  React.useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.profile.firstName || '',
        lastName: user.profile.lastName || '',
        avatar: user.profile.avatar || '',
      });
    }
  }, [user]);

  // Handler functions for the new components
  const handleUserUpdate = async (updates: Partial<any>) => {
    try {
      const { apiService } = await import('../services/api');
      const updatedUser = await apiService.updateUser(updates);
      updateUser(updatedUser);
      refetch();
    } catch (error) {
      console.error('Failed to update user:', error);
      throw error;
    }
  };

  const handleAvatarUpload = async (file: File) => {
    // This would implement actual file upload to get URL
    return new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSettingsUpdate = async (settings: any) => {
    try {
      const { apiService } = await import('../services/api');
      await apiService.updateSettings(settings);
      // Update local state or refresh user data
    } catch (error) {
      console.error('Failed to update settings:', error);
      throw error;
    }
  };

  const handlePasswordChange = async (currentPassword: string, newPassword: string) => {
    try {
      const { apiService } = await import('../services/api');
      await apiService.changePassword(currentPassword, newPassword);
      refetch();
    } catch (error) {
      console.error('Failed to change password:', error);
      throw error;
    }
  };

  const handleEnable2FA = async (method: 'app' | 'sms' | 'email') => {
    // Mock 2FA setup response
    return {
      secret: 'ABCDEFGHIJKLMNOP',
      qrCode: 'data:image/png;base64,mock_qr_code'
    };
  };

  const handleDisable2FA = async (code: string) => {
    // Mock 2FA disable
  };

  const handleVerify2FA = async (code: string) => {
    // Mock 2FA verification
  };

  const handleSessionTimeoutUpdate = async (timeout: number) => {
    // Mock session timeout update
  };

  const handleRevokeSession = async (sessionId: string) => {
    // Mock session revocation
  };

  const handleRevokeAllSessions = async () => {
    // Mock revoke all sessions
  };

  const handleAccountDeletion = async () => {
    // Mock account deletion
  };

  const handleDataExport = async () => {
    // Mock data export
  };

  const handleDataRefresh = async () => {
    // Mock data refresh
  };

  // Subscription handlers
  const mockSubscriptionData = {
    plan: 'pro' as const,
    status: 'active' as const,
    currentPeriodStart: new Date().toISOString(),
    currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    cancelAtPeriodEnd: false,
    usage: {
      documents: 45,
      documentsLimit: 1000,
      storage: 5120,
      storageLimit: 10240,
      apiCalls: 12500,
      apiCallsLimit: 50000,
      teamMembers: 3,
      teamMembersLimit: 10,
    },
    billing: {
      amount: 9,
      currency: 'USD',
      interval: 'monthly' as const,
      nextPaymentDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      paymentMethod: 'Credit Card (****1234)',
      lastPaymentDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    history: [
      {
        id: 'inv-1',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        amount: 9,
        currency: 'USD',
        status: 'success' as const,
        description: 'Monthly Pro Plan',
      },
    ],
  };

  const handleUpgradePlan = async (plan: 'pro' | 'business' | 'enterprise') => {
    // Mock plan upgrade
  };

  const handleDowngradePlan = async (plan: 'free' | 'pro' | 'business') => {
    // Mock plan downgrade
  };

  const handleCancelSubscription = async () => {
    // Mock subscription cancellation
  };

  const handleReinstateSubscription = async () => {
    // Mock subscription reinstatement
  };

  const handleUpdatePaymentMethod = async () => {
    // Mock payment method update
  };

  const handleDownloadInvoice = async (invoiceId: string) => {
    // Mock invoice download
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const { apiService } = await import('../services/api');
      const updatedUser = await apiService.updateUserProfile(profileForm);
      updateUser(updatedUser);
      setIsEditProfileOpen(false);
      refetch();
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      alert('Password must be at least 8 characters long');
      return;
    }

    setIsSaving(true);

    try {
      const { apiService } = await import('../services/api');
      await apiService.changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword
      );
      setIsChangePasswordOpen(false);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      alert('Password changed successfully');
    } catch (error) {
      console.error('Failed to change password:', error);
      alert('Failed to change password. Please check your current password and try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h3 className="text-lg font-medium text-red-800 mb-2">Error loading settings</h3>
        <p className="text-red-700">{error.message}</p>
      </div>
    );
  }

  if (!user) {
    return <div>No user data available</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-2">
          Manage your account settings and preferences
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'profile'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'account'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
            onClick={() => setActiveTab('account')}
          >
            Account
          </button>
          <button
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'security'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
            onClick={() => setActiveTab('security')}
          >
            Security
          </button>
          <button
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'subscription'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
            onClick={() => setActiveTab('subscription')}
          >
            Subscription
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'profile' && user && (
          <UserProfile
            user={user}
            onUserUpdate={handleUserUpdate}
            onAvatarUpload={handleAvatarUpload}
          />
        )}

        {activeTab === 'account' && user && (
          <AccountSettings
            user={user}
            onSettingsUpdate={handleSettingsUpdate}
            onAccountDeletion={handleAccountDeletion}
            onDataExport={handleDataExport}
            onDataRefresh={handleDataRefresh}
          />
        )}

        {activeTab === 'security' && user && (
          <SecuritySettings
            user={{
              id: user.id,
              email: user.email,
              hasTwoFactor: false,
              lastPasswordChange: undefined,
              sessionTimeout: 30,
            }}
            onPasswordChange={handlePasswordChange}
            onEnable2FA={handleEnable2FA}
            onDisable2FA={handleDisable2FA}
            onVerify2FA={handleVerify2FA}
            onUpdateSessionTimeout={handleSessionTimeoutUpdate}
            onRevokeSession={handleRevokeSession}
            onRevokeAllSessions={handleRevokeAllSessions}
          />
        )}

        {activeTab === 'subscription' && (
          <SubscriptionManager
            subscription={mockSubscriptionData}
            onUpgradePlan={handleUpgradePlan}
            onDowngradePlan={handleDowngradePlan}
            onCancelSubscription={handleCancelSubscription}
            onReinstateSubscription={handleReinstateSubscription}
            onUpdatePaymentMethod={handleUpdatePaymentMethod}
            onDownloadInvoice={handleDownloadInvoice}
          />
        )}
      </div>

      {/* Legacy content for backward compatibility (keeping modals) */}
      <div className="hidden">
        {/* Profile Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Information */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Profile Information</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditProfileOpen(true)}
              >
                Edit Profile
              </Button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white text-xl font-medium">
                  {user.profile.firstName?.[0] || user.profile.lastName?.[0] || user.email[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {user.profile.firstName && user.profile.lastName
                      ? `${user.profile.firstName} ${user.profile.lastName}`
                      : 'Your Name'}
                  </h3>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">First Name</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {user.profile.firstName || 'Not set'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Last Name</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {user.profile.lastName || 'Not set'}
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">Email Address</label>
                <p className="mt-1 text-sm text-gray-900">{user.email}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">Account Status</label>
                <p className="mt-1">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.isVerified
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {user.isVerified ? 'Verified' : 'Pending Verification'}
                  </span>
                </p>
              </div>
            </div>
          </Card>

          {/* Security */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Security</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsChangePasswordOpen(true)}
              >
                Change Password
              </Button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Password</h3>
                  <p className="text-sm text-gray-600">Last changed recently</p>
                </div>
                <Button variant="outline" size="sm">
                  Change
                </Button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Two-Factor Authentication</h3>
                  <p className="text-sm text-gray-600">Add an extra layer of security</p>
                </div>
                <Button variant="outline" size="sm">
                  Enable
                </Button>
              </div>
            </div>
          </Card>

          {/* Notifications */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Notifications</h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Email Notifications</h3>
                  <p className="text-sm text-gray-600">Receive email updates</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={user.settings.notifications}
                    onChange={async (e) => {
                      try {
                        const { apiService } = await import('../services/api');
                        await apiService.updateSettings({
                          notifications: e.target.checked,
                        });
                        updateUser({
                          ...user,
                          settings: {
                            ...user.settings,
                            notifications: e.target.checked,
                          },
                        });
                      } catch (error) {
                        console.error('Failed to update notification settings:', error);
                      }
                    }}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="space-y-3 ml-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={user.settings.emailPreferences.newsletter}
                    onChange={async (e) => {
                      try {
                        const { apiService } = await import('../services/api');
                        await apiService.updateSettings({
                          emailPreferences: {
                            ...user.settings.emailPreferences,
                            newsletter: e.target.checked,
                          },
                        });
                        updateUser({
                          ...user,
                          settings: {
                            ...user.settings,
                            emailPreferences: {
                              ...user.settings.emailPreferences,
                              newsletter: e.target.checked,
                            },
                          },
                        });
                      } catch (error) {
                        console.error('Failed to update email preferences:', error);
                      }
                    }}
                  />
                  <span className="ml-2 text-sm text-gray-700">Newsletter and updates</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={user.settings.emailPreferences.updates}
                    onChange={async (e) => {
                      try {
                        const { apiService } = await import('../services/api');
                        await apiService.updateSettings({
                          emailPreferences: {
                            ...user.settings.emailPreferences,
                            updates: e.target.checked,
                          },
                        });
                        updateUser({
                          ...user,
                          settings: {
                            ...user.settings,
                            emailPreferences: {
                              ...user.settings.emailPreferences,
                              updates: e.target.checked,
                            },
                          },
                        });
                      } catch (error) {
                        console.error('Failed to update email preferences:', error);
                      }
                    }}
                  />
                  <span className="ml-2 text-sm text-gray-700">Important account updates</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={user.settings.emailPreferences.marketing}
                    onChange={async (e) => {
                      try {
                        const { apiService } = await import('../services/api');
                        await apiService.updateSettings({
                          emailPreferences: {
                            ...user.settings.emailPreferences,
                            marketing: e.target.checked,
                          },
                        });
                        updateUser({
                          ...user,
                          settings: {
                            ...user.settings,
                            emailPreferences: {
                              ...user.settings.emailPreferences,
                              marketing: e.target.checked,
                            },
                          },
                        });
                      } catch (error) {
                        console.error('Failed to update email preferences:', error);
                      }
                    }}
                  />
                  <span className="ml-2 text-sm text-gray-700">Marketing and promotional emails</span>
                </label>
              </div>
            </div>
          </Card>
        </div>

        {/* Subscription Info */}
        <div>
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Subscription</h2>
            <div className="space-y-4">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                  <span className="text-2xl">⭐</span>
                </div>
                <h3 className="text-lg font-medium text-gray-900 uppercase">
                  {user.subscription.plan} Plan
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {user.subscription.status === 'active' ? 'Active' : user.subscription.status}
                </p>
              </div>

              {user.subscription.currentPeriodEnd && (
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    Renews on {new Date(user.subscription.currentPeriodEnd).toLocaleDateString()}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                {user.subscription.plan === 'free' && (
                  <Button className="w-full">
                    Upgrade to Pro
                  </Button>
                )}
                <Button variant="outline" className="w-full">
                  Billing History
                </Button>
                {user.subscription.plan === 'pro' && (
                  <Button variant="outline" className="w-full">
                    Cancel Subscription
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {/* Danger Zone */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-red-600 mb-4">Danger Zone</h2>
            <div className="space-y-4">
              <div className="p-4 bg-red-50 rounded-lg">
                <h3 className="text-sm font-medium text-red-800 mb-2">Delete Account</h3>
                <p className="text-sm text-red-700 mb-3">
                  Permanently delete your account and all data
                </p>
                <Button variant="destructive" size="sm">
                  Delete Account
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        title="Edit Profile"
      >
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
              First Name
            </label>
            <Input
              id="firstName"
              type="text"
              value={profileForm.firstName}
              onChange={(e) =>
                setProfileForm({ ...profileForm, firstName: e.target.value })
              }
              placeholder="Enter your first name"
            />
          </div>

          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
              Last Name
            </label>
            <Input
              id="lastName"
              type="text"
              value={profileForm.lastName}
              onChange={(e) =>
                setProfileForm({ ...profileForm, lastName: e.target.value })
              }
              placeholder="Enter your last name"
            />
          </div>

          <div>
            <label htmlFor="avatar" className="block text-sm font-medium text-gray-700 mb-1">
              Avatar URL
            </label>
            <Input
              id="avatar"
              type="url"
              value={profileForm.avatar}
              onChange={(e) =>
                setProfileForm({ ...profileForm, avatar: e.target.value })
              }
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditProfileOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        title="Change Password"
      >
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Current Password
            </label>
            <Input
              id="currentPassword"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
              }
              placeholder="Enter current password"
              required
            />
          </div>

          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
              New Password
            </label>
            <Input
              id="newPassword"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, newPassword: e.target.value })
              }
              placeholder="Enter new password"
              required
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm New Password
            </label>
            <Input
              id="confirmPassword"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
              }
              placeholder="Confirm new password"
              required
            />
          </div>

          <div className="text-xs text-gray-500">
            Password must be at least 8 characters long and contain uppercase, lowercase, and numbers.
          </div>

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsChangePasswordOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Changing...' : 'Change Password'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SettingsPage;