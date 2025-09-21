import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import {
  CreditCard,
  TrendingUp,
  BarChart3,
  Calendar,
  Users,
  FileText,
  Database,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Download,
  HelpCircle,
  Star,
  Zap,
  Shield,
  Crown
} from 'lucide-react';

interface SubscriptionData {
  plan: 'free' | 'pro' | 'business' | 'enterprise';
  status: 'active' | 'trial' | 'cancelled' | 'expired';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  trialEnd?: string;
  cancelAtPeriodEnd: boolean;
  usage: {
    documents: number;
    documentsLimit: number;
    storage: number;
    storageLimit: number;
    apiCalls: number;
    apiCallsLimit: number;
    teamMembers: number;
    teamMembersLimit: number;
  };
  billing: {
    amount: number;
    currency: string;
    interval: 'monthly' | 'yearly';
    nextPaymentDate: string;
    paymentMethod: string;
    lastPaymentDate?: string;
  };
  history: Array<{
    id: string;
    date: string;
    amount: number;
    currency: string;
    status: 'success' | 'failed' | 'pending';
    description: string;
  }>;
}

interface SubscriptionManagerProps {
  subscription: SubscriptionData;
  onUpgradePlan: (plan: 'pro' | 'business' | 'enterprise') => Promise<void>;
  onDowngradePlan: (plan: 'free' | 'pro' | 'business') => Promise<void>;
  onCancelSubscription: () => Promise<void>;
  onReinstateSubscription: () => Promise<void>;
  onUpdatePaymentMethod: () => Promise<void>;
  onDownloadInvoice: (invoiceId: string) => Promise<void>;
}

const SubscriptionManager: React.FC<SubscriptionManagerProps> = ({
  subscription,
  onUpgradePlan,
  onDowngradePlan,
  onCancelSubscription,
  onReinstateSubscription,
  onUpdatePaymentMethod,
  onDownloadInvoice,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showDowngradeConfirm, setShowDowngradeConfirm] = useState<string | null>(null);

  const planDetails = {
    free: {
      name: 'Free',
      price: '$0',
      description: 'Perfect for getting started',
      features: ['100 documents', '1GB storage', 'Basic features'],
      icon: <Star className="h-5 w-5" />,
      color: 'gray',
    },
    pro: {
      name: 'Pro',
      price: '$9',
      description: 'For professionals and small teams',
      features: ['Unlimited documents', '10GB storage', 'Advanced features', 'Priority support'],
      icon: <Zap className="h-5 w-5" />,
      color: 'blue',
    },
    business: {
      name: 'Business',
      price: '$29',
      description: 'For growing businesses',
      features: ['Everything in Pro', '100GB storage', 'Team management', 'API access'],
      icon: <Shield className="h-5 w-5" />,
      color: 'purple',
    },
    enterprise: {
      name: 'Enterprise',
      price: 'Custom',
      description: 'For large organizations',
      features: ['Everything in Business', 'Unlimited storage', 'SSO', 'Dedicated support'],
      icon: <Crown className="h-5 w-5" />,
      color: 'orange',
    },
  };

  const currentPlan = planDetails[subscription.plan];

  const getUsagePercentage = (used: number, limit: number) => {
    return Math.min((used / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getUsageBarColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleUpgrade = async (plan: 'pro' | 'business' | 'enterprise') => {
    setIsLoading(true);
    try {
      await onUpgradePlan(plan);
      alert(`Successfully upgraded to ${planDetails[plan].name} plan`);
    } catch (error) {
      console.error('Failed to upgrade plan:', error);
      alert('Failed to upgrade plan. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDowngrade = async (plan: 'free' | 'pro' | 'business') => {
    setShowDowngradeConfirm(plan);
  };

  const confirmDowngrade = async () => {
    if (!showDowngradeConfirm) return;

    setIsLoading(true);
    try {
      await onDowngradePlan(showDowngradeConfirm);
      alert(`Successfully downgraded to ${planDetails[showDowngradeConfirm].name} plan`);
      setShowDowngradeConfirm(null);
    } catch (error) {
      console.error('Failed to downgrade plan:', error);
      alert('Failed to downgrade plan. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    setIsLoading(true);
    try {
      await onCancelSubscription();
      alert('Subscription will be cancelled at the end of the current billing period');
      setShowCancelConfirm(false);
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
      alert('Failed to cancel subscription. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReinstate = async () => {
    setIsLoading(true);
    try {
      await onReinstateSubscription();
      alert('Subscription successfully reinstated');
    } catch (error) {
      console.error('Failed to reinstate subscription:', error);
      alert('Failed to reinstate subscription. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePayment = async () => {
    setIsLoading(true);
    try {
      await onUpdatePaymentMethod();
      alert('Payment method updated successfully');
    } catch (error) {
      console.error('Failed to update payment method:', error);
      alert('Failed to update payment method. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadInvoice = async (invoiceId: string) => {
    setIsLoading(true);
    try {
      await onDownloadInvoice(invoiceId);
      // PDF download would be handled by the browser
    } catch (error) {
      console.error('Failed to download invoice:', error);
      alert('Failed to download invoice. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Subscription & Billing</h2>
          <p className="text-gray-600 mt-1">
            Manage your subscription, usage, and billing information
          </p>
        </div>
      </div>

      {/* Current Plan Overview */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Current Plan</h3>
            <p className="text-gray-600">{currentPlan.description}</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              subscription.status === 'active' ? 'bg-green-100 text-green-800' :
              subscription.status === 'trial' ? 'bg-blue-100 text-blue-800' :
              subscription.status === 'cancelled' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
            </div>
            {subscription.cancelAtPeriodEnd && (
              <div className="flex items-center space-x-1 text-sm text-yellow-600">
                <AlertCircle className="h-4 w-4" />
                <span>Cancels {formatDate(subscription.currentPeriodEnd)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900">{currentPlan.price}</div>
            <div className="text-sm text-gray-600">
              {subscription.plan === 'free' ? 'Forever' : `/${subscription.billing.interval}`}
            </div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {subscription.billing.amount} {subscription.billing.currency}
            </div>
            <div className="text-sm text-gray-600">
              {subscription.plan === 'free' ? 'No billing' : `Next payment ${formatDate(subscription.billing.nextPaymentDate)}`}
            </div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {subscription.usage.documents}
            </div>
            <div className="text-sm text-gray-600">
              Documents used
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4 mt-6">
          {subscription.cancelAtPeriodEnd ? (
            <Button onClick={handleReinstate} disabled={isLoading}>
              Reinstate Subscription
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => setShowCancelConfirm(true)}
              disabled={subscription.plan === 'free' || isLoading}
            >
              Cancel Subscription
            </Button>
          )}
          <Button variant="outline" onClick={handleUpdatePayment} disabled={isLoading}>
            <CreditCard className="h-4 w-4 mr-2" />
            Update Payment Method
          </Button>
        </div>
      </Card>

      {/* Usage Tracking */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-6">
          <BarChart3 className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900">Usage Overview</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Documents</span>
              </div>
              <span className={`text-sm font-medium ${getUsageColor(getUsagePercentage(subscription.usage.documents, subscription.usage.documentsLimit))}`}>
                {subscription.usage.documents} / {subscription.usage.documentsLimit}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${getUsageBarColor(getUsagePercentage(subscription.usage.documents, subscription.usage.documentsLimit))}`}
                style={{ width: `${getUsagePercentage(subscription.usage.documents, subscription.usage.documentsLimit)}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Database className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Storage</span>
              </div>
              <span className={`text-sm font-medium ${getUsageColor(getUsagePercentage(subscription.usage.storage, subscription.usage.storageLimit))}`}>
                {Math.round(subscription.usage.storage / 1024)}GB / {Math.round(subscription.usage.storageLimit / 1024)}GB
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${getUsageBarColor(getUsagePercentage(subscription.usage.storage, subscription.usage.storageLimit))}`}
                style={{ width: `${getUsagePercentage(subscription.usage.storage, subscription.usage.storageLimit)}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">API Calls</span>
              </div>
              <span className={`text-sm font-medium ${getUsageColor(getUsagePercentage(subscription.usage.apiCalls, subscription.usage.apiCallsLimit))}`}>
                {subscription.usage.apiCalls.toLocaleString()} / {subscription.usage.apiCallsLimit.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${getUsageBarColor(getUsagePercentage(subscription.usage.apiCalls, subscription.usage.apiCallsLimit))}`}
                style={{ width: `${getUsagePercentage(subscription.usage.apiCalls, subscription.usage.apiCallsLimit)}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Team Members</span>
              </div>
              <span className={`text-sm font-medium ${getUsageColor(getUsagePercentage(subscription.usage.teamMembers, subscription.usage.teamMembersLimit))}`}>
                {subscription.usage.teamMembers} / {subscription.usage.teamMembersLimit}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${getUsageBarColor(getUsagePercentage(subscription.usage.teamMembers, subscription.usage.teamMembersLimit))}`}
                style={{ width: `${getUsagePercentage(subscription.usage.teamMembers, subscription.usage.teamMembersLimit)}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Billing Period</span>
              </div>
              <span className="text-sm font-medium text-gray-900">
                {formatDate(subscription.currentPeriodStart)} - {formatDate(subscription.currentPeriodEnd)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CreditCard className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Payment Method</span>
              </div>
              <span className="text-sm font-medium text-gray-900">
                {subscription.billing.paymentMethod}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Plan Options */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Star className="h-5 w-5 text-yellow-600" />
          <h3 className="text-lg font-medium text-gray-900">Available Plans</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.entries(planDetails).map(([planKey, plan]) => {
            const isCurrentPlan = planKey === subscription.plan;
            const isUpgrade = ['pro', 'business', 'enterprise'].includes(planKey) &&
                              !['pro', 'business', 'enterprise'].includes(subscription.plan);
            const isDowngrade = subscription.plan !== 'free' && planKey === 'free';

            return (
              <div
                key={planKey}
                className={`relative p-6 rounded-lg border-2 ${
                  isCurrentPlan ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                }`}
              >
                {isCurrentPlan && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-medium">
                    Current Plan
                  </div>
                )}

                <div className="text-center">
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg ${
                    plan.color === 'gray' ? 'bg-gray-100 text-gray-600' :
                    plan.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                    plan.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                    'bg-orange-100 text-orange-600'
                  }`}>
                    {plan.icon}
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mt-2">{plan.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{plan.description}</p>
                  <div className="text-2xl font-bold text-gray-900 mt-2">{plan.price}</div>
                  <div className="text-sm text-gray-600">
                    {planKey === 'free' ? 'Forever' : '/month'}
                  </div>
                </div>

                <ul className="mt-4 space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                {!isCurrentPlan && (
                  <div className="mt-4">
                    {isUpgrade && (
                      <Button
                        className="w-full"
                        onClick={() => handleUpgrade(planKey as 'pro' | 'business' | 'enterprise')}
                        disabled={isLoading}
                      >
                        Upgrade to {plan.name}
                      </Button>
                    )}
                    {isDowngrade && (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => handleDowngrade('free')}
                        disabled={isLoading}
                      >
                        Downgrade to {plan.name}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Billing History */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Calendar className="h-5 w-5 text-green-600" />
          <h3 className="text-lg font-medium text-gray-900">Billing History</h3>
        </div>

        <div className="space-y-4">
          {subscription.history.map((invoice) => (
            <div key={invoice.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div>
                  <div className="text-sm font-medium text-gray-900">{invoice.description}</div>
                  <div className="text-xs text-gray-500">{formatDate(invoice.date)}</div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {invoice.amount} {invoice.currency}
                  </div>
                  <div className={`text-xs ${
                    invoice.status === 'success' ? 'text-green-600' :
                    invoice.status === 'failed' ? 'text-red-600' :
                    'text-yellow-600'
                  }`}>
                    {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                  </div>
                </div>

                {invoice.status === 'success' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadInvoice(invoice.id)}
                    disabled={isLoading}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}

          {subscription.history.length === 0 && (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No billing history available</p>
            </div>
          )}
        </div>
      </Card>

      {/* Confirmation Modals */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Cancel Subscription</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to cancel your subscription? You will continue to have access until the end of your current billing period on {formatDate(subscription.currentPeriodEnd)}.
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={() => setShowCancelConfirm(false)}
              >
                Keep Subscription
              </Button>
              <Button
                variant="destructive"
                onClick={handleCancel}
                disabled={isLoading}
              >
                Cancel Subscription
              </Button>
            </div>
          </div>
        </div>
      )}

      {showDowngradeConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Downgrade Plan</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to downgrade to {planDetails[showDowngradeConfirm].name}? Some features may become unavailable.
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={() => setShowDowngradeConfirm(null)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDowngrade}
                disabled={isLoading}
              >
                Downgrade to {planDetails[showDowngradeConfirm].name}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManager;