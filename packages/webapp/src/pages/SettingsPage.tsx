import React, { useState } from 'react';
import { useUser } from '../hooks/useApi';
import { useAuth } from '../contexts/AuthContext';
import UserProfile from '../components/settings/UserProfile';
import AccountSettings from '../components/settings/AccountSettings';
import SecuritySettings from '../components/settings/SecuritySettings';
import SubscriptionManager from '../components/settings/SubscriptionManager';

const SettingsPage: React.FC = () => {
  const { data: user, loading, error, refetch } = useUser();
  const { updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'profile' | 'account' | 'security' | 'subscription'>('profile');


  // Handler functions for the new components
  const handleUserUpdate = async (updates: Partial<any>) => {
    try {
      const { apiService } = await import('../services/api');
      const updatedUser = await apiService.updateUserProfile(updates);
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

  const handleUpgradePlan = async (_plan: 'pro' | 'business' | 'enterprise') => {
    // Mock plan upgrade
  };

  const handleDowngradePlan = async (_plan: 'free' | 'pro' | 'business') => {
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

  const handleDownloadInvoice = async (_invoiceId: string) => {
    // Mock invoice download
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
            onPasswordChange={handlePasswordChange}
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


    </div>
  );
};

export default SettingsPage;