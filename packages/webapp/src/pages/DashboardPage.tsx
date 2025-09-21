import React from 'react';
import { useDashboard } from '../hooks/useApi';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import ResponsiveLayout from '../components/layout/ResponsiveLayout';

const DashboardPage: React.FC = () => {
  const { data: dashboard, loading, error } = useDashboard();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h3 className="text-lg font-medium text-red-800 mb-2">Error loading dashboard</h3>
        <p className="text-red-700">{error.message}</p>
      </div>
    );
  }

  if (!dashboard) {
    return <div>No dashboard data available</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      case 'expired':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getUsagePercentage = () => {
    if (dashboard.subscriptionInfo.plan === 'pro') {
      return 0; // Pro users have unlimited usage
    }
    // Free users have limits (this could be configurable)
    const freeLimit = 50; // Example: 50 documents per month
    return Math.min((dashboard.usageStats.currentPeriodUsage / freeLimit) * 100, 100);
  };

  return (
    <ResponsiveLayout
      title="Dashboard"
      subtitle="Welcome back! Here's what's happening with your documents."
      showSearch={true}
      actions={
        <Button>
          Create Document
        </Button>
      }
    >

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-lg">📄</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Documents</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboard.totalDocuments}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-lg">✅</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Ready Documents</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboard.recentDocuments.filter(d => d.status === 'ready').length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-white text-lg">⚙️</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Processing</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboard.recentDocuments.filter(d => d.status === 'processing').length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white text-lg">📊</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboard.usageStats.currentPeriodUsage}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Documents */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Recent Documents</h2>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </div>

            {dashboard.recentDocuments.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-400 text-4xl mb-4">📄</div>
                <p className="text-gray-600 mb-4">No documents yet</p>
                <Button>Create Your First Document</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {dashboard.recentDocuments.slice(0, 5).map((document) => (
                  <div
                    key={document.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {document.title}
                      </h3>
                      <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                        <span>{document.steps.length} steps</span>
                        <span>{document.screenshots.length} screenshots</span>
                        <span>{new Date(document.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(document.status)}`}
                      >
                        {document.status}
                      </span>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Subscription & Usage */}
        <div className="space-y-6">
          {/* Subscription Status */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Subscription</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Plan</span>
                <span className="text-sm font-semibold text-gray-900 uppercase">
                  {dashboard.subscriptionInfo.plan}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Status</span>
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(dashboard.subscriptionInfo.status)}`}
                >
                  {dashboard.subscriptionInfo.status}
                </span>
              </div>
              {dashboard.subscriptionInfo.currentPeriodEnd && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Renews</span>
                  <span className="text-sm text-gray-900">
                    {new Date(dashboard.subscriptionInfo.currentPeriodEnd).toLocaleDateString()}
                  </span>
                </div>
              )}
              {dashboard.subscriptionInfo.plan === 'free' && (
                <Button className="w-full" size="sm">
                  Upgrade to Pro
                </Button>
              )}
            </div>
          </Card>

          {/* Usage Tracking */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Usage This Month</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Documents Created</span>
                <span className="text-sm font-semibold text-gray-900">
                  {dashboard.usageStats.currentPeriodUsage}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Total Created</span>
                <span className="text-sm font-semibold text-gray-900">
                  {dashboard.usageStats.documentsCreated}
                </span>
              </div>
              {dashboard.subscriptionInfo.plan === 'free' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Usage</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {getUsagePercentage().toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${getUsagePercentage()}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500">
                    {dashboard.usageStats.currentPeriodUsage} of 50 free documents used
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default DashboardPage;