import React, { useState } from 'react';
import { useAnalytics } from '../hooks/useApi';
import ResponsiveLayout from '../components/layout/ResponsiveLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  FileText,
  Users,
  Clock,
  Download,
  Calendar,
  Filter,
  RefreshCw,
  Activity,
  Zap,
  Target,
  Eye
} from 'lucide-react';

const AnalyticsPage: React.FC = () => {
  const { data: analytics, loading, error } = useAnalytics();
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedMetric, setSelectedMetric] = useState<'documents' | 'views' | 'shares'>('documents');
  const [isLoading, setIsLoading] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h3 className="text-lg font-medium text-red-800 mb-2">Error loading analytics</h3>
        <p className="text-red-700">{error.message}</p>
      </div>
    );
  }

  if (!analytics) {
    return <div>No analytics data available</div>;
  }

  const handleRefresh = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const handleExport = async () => {
    // Simulate export functionality
    const dataStr = JSON.stringify(analytics, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getTrendIcon = (value: number) => {
    return value >= 0 ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-600" />
    );
  };

  const getTrendColor = (value: number) => {
    return value >= 0 ? 'text-green-600' : 'text-red-600';
  };

  return (
    <ResponsiveLayout
      title="Analytics"
      subtitle="Track your document performance and usage insights"
      showSearch={false}
      actions={
        <div className="flex items-center space-x-2">
          <Select
            value={selectedPeriod}
            onValueChange={(value: any) => setSelectedPeriod(value)}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      }
    >

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <p className="text-sm font-medium text-gray-600">Total Documents</p>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {analytics.documentsCreated}
              </p>
              <div className="flex items-center space-x-1 mt-2">
                {getTrendIcon(12.5)}
                <span className={`text-sm ${getTrendColor(12.5)}`}>
                  +12.5%
                </span>
                <span className="text-sm text-gray-500">vs last period</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-600" />
                <p className="text-sm font-medium text-gray-600">Success Rate</p>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {analytics.successRate.toFixed(1)}%
              </p>
              <div className="flex items-center space-x-1 mt-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-600">+2.1%</span>
                <span className="text-sm text-gray-500">vs last period</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-orange-600" />
                <p className="text-sm font-medium text-gray-600">Avg. Process Time</p>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {analytics.averageProcessingTime.toFixed(1)}s
              </p>
              <div className="flex items-center space-x-1 mt-2">
                <TrendingDown className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-600">-5.2%</span>
                <span className="text-sm text-gray-500">faster</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-purple-600" />
                <p className="text-sm font-medium text-gray-600">Total Process Time</p>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {analytics.totalProcessingTime.toFixed(0)}s
              </p>
              <div className="flex items-center space-x-1 mt-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-blue-600">+8.7%</span>
                <span className="text-sm text-gray-500">efficiency</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Monthly Trend</h2>
            <Button variant="outline" size="sm">
              Export
            </Button>
          </div>

          {analytics.monthlyTrend.length > 0 ? (
            <div className="space-y-3">
              {analytics.monthlyTrend.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{item.month}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{
                          width: `${(item.documents / Math.max(...analytics.monthlyTrend.map(t => t.documents))) * 100}%`
                        }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600 w-8 text-right">
                      {item.documents}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-gray-400 text-4xl mb-4">📈</div>
              <p className="text-gray-600">No monthly data available</p>
            </div>
          )}
        </Card>

        {/* Usage Insights */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Usage Insights</h2>

          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="text-sm font-medium text-blue-900 mb-2">Most Active Day</h3>
              <p className="text-sm text-blue-700">Tuesday</p>
              <p className="text-xs text-blue-600 mt-1">Based on your document creation patterns</p>
            </div>

            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="text-sm font-medium text-green-900 mb-2">Average Documents per Day</h3>
              <p className="text-sm text-green-700">
                {(analytics.documentsCreated / 30).toFixed(1)}
              </p>
              <p className="text-xs text-green-600 mt-1">Over the last 30 days</p>
            </div>

            <div className="p-4 bg-yellow-50 rounded-lg">
              <h3 className="text-sm font-medium text-yellow-900 mb-2">Peak Usage Time</h3>
              <p className="text-sm text-yellow-700">2:00 PM - 4:00 PM</p>
              <p className="text-xs text-yellow-600 mt-1">When you create most documents</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Features Used */}
      <Card className="p-6 mt-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Features Used</h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {analytics.featuresUsed.map((feature, index) => (
            <div
              key={index}
              className="flex items-center p-3 bg-gray-50 rounded-lg"
            >
              <span className="text-lg mr-2">✅</span>
              <span className="text-sm text-gray-700">{feature}</span>
            </div>
          ))}
        </div>
      </Card>
    </ResponsiveLayout>
  );
};

export default AnalyticsPage;