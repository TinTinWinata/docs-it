import React from 'react';
import { Button } from '../ui';

interface TopNavProps {
  onMenuClick: () => void;
}

const TopNav: React.FC<TopNavProps> = ({ onMenuClick }) => {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onMenuClick}
          className="lg:hidden"
        >
          ☰
        </Button>

        {/* Breadcrumb / Page title */}
        <div className="flex-1">
          <h1 className="text-lg font-semibold text-gray-900">
            {/* This will be updated by individual pages */}
          </h1>
        </div>

        {/* Right side actions */}
        <div className="flex items-center space-x-4">
          {/* Help button */}
          <Button variant="ghost" size="sm">
            ❓
          </Button>

          {/* Notifications */}
          <Button variant="ghost" size="sm">
            🔔
          </Button>

          {/* User avatar */}
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
            U
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopNav;