import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import SidebarNavigation from './SidebarNavigation';
import { Button } from '../ui/Button';
import { Menu, Bell, Search, HelpCircle, FileText, FolderOpen, BarChart3, Settings } from 'lucide-react';

interface ResponsiveLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  showSearch?: boolean;
}

const ResponsiveLayout: React.FC<ResponsiveLayoutProps> = ({
  children,
  title,
  subtitle,
  actions,
  showSearch = false
}) => {
  const { user, logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showSearchMobile, setShowSearchMobile] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white border-b border-gray-200">
        <div className="flex items-center justify-between h-16 px-4">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </Button>
            <div className="ml-4 flex items-center">
              <div className="h-8 w-8 bg-blue-600 rounded-md flex items-center justify-center">
                <span className="text-white text-lg font-bold">D</span>
              </div>
              <span className="ml-2 text-lg font-semibold text-gray-900">Docs-it</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {showSearch && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSearchMobile(!showSearchMobile)}
              >
                <Search className="h-5 w-5" />
              </Button>
            )}
            <Button variant="ghost" size="sm">
              <Bell className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {showSearchMobile && (
          <div className="px-4 pb-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search documents..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>
        )}

        {/* Mobile Page Title */}
        {(title || subtitle) && (
          <div className="px-4 pb-4 border-b border-gray-100">
            {title && (
              <h1 className="text-xl font-bold text-gray-900">{title}</h1>
            )}
            {subtitle && (
              <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
            )}
          </div>
        )}
      </div>

      <div className="flex">
        {/* Desktop Sidebar */}
        <SidebarNavigation
          user={user ? {
            name: user.profile.firstName && user.profile.lastName
              ? `${user.profile.firstName} ${user.profile.lastName}`
              : user.email.split('@')[0],
            email: user.email,
            avatar: user.profile.avatar,
            plan: user.subscription?.plan
          } : undefined}
          onLogout={logout}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Desktop Header */}
          <div className="hidden lg:flex bg-white border-b border-gray-200">
            <div className="flex-1 flex items-center justify-between px-6 py-4">
              <div className="flex-1">
                {title && (
                  <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
                )}
                {subtitle && (
                  <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
                )}
              </div>

              <div className="flex items-center space-x-4">
                {/* Search */}
                {showSearch && (
                  <div className="hidden md:block">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search documents..."
                        className="w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                )}

                {/* Actions */}
                {actions && (
                  <div className="hidden lg:flex items-center space-x-2">
                    {actions}
                  </div>
                )}

                {/* Notifications */}
                <Button variant="ghost" size="sm">
                  <Bell className="h-5 w-5" />
                </Button>

                {/* Help */}
                <Button variant="ghost" size="sm">
                  <HelpCircle className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile Actions */}
          {actions && (
            <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3">
              <div className="flex flex-wrap gap-2">
                {actions}
              </div>
            </div>
          )}

          {/* Page Content */}
          <main className="overflow-y-scroll h-[calc(100vh-89px)]">
            <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* Mobile Navigation Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="grid grid-cols-5 gap-1 p-2">
          <button className="flex flex-col items-center p-2 text-gray-600 hover:text-gray-900 rounded-lg">
            <div className="h-6 w-6">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <span className="text-xs mt-1">Home</span>
          </button>

          <button className="flex flex-col items-center p-2 text-gray-600 hover:text-gray-900 rounded-lg">
            <div className="h-6 w-6">
              <FileText className="h-6 w-6" />
            </div>
            <span className="text-xs mt-1">Docs</span>
          </button>

          <button className="flex flex-col items-center p-2 text-gray-600 hover:text-gray-900 rounded-lg">
            <div className="h-6 w-6">
              <FolderOpen className="h-6 w-6" />
            </div>
            <span className="text-xs mt-1">Files</span>
          </button>

          <button className="flex flex-col items-center p-2 text-gray-600 hover:text-gray-900 rounded-lg">
            <div className="h-6 w-6">
              <BarChart3 className="h-6 w-6" />
            </div>
            <span className="text-xs mt-1">Stats</span>
          </button>

          <button className="flex flex-col items-center p-2 text-gray-600 hover:text-gray-900 rounded-lg">
            <div className="h-6 w-6">
              <Settings className="h-6 w-6" />
            </div>
            <span className="text-xs mt-1">Settings</span>
          </button>
        </div>
      </div>

      {/* Mobile bottom padding for bottom navigation */}
      <div className="lg:hidden h-16"></div>
    </div>
  );
};

export default ResponsiveLayout;