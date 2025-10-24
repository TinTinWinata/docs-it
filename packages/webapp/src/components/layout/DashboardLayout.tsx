import React from 'react';
import { Outlet } from 'react-router-dom';
import ResponsiveLayout from './ResponsiveLayout';
import { Button } from '../ui';

interface DashboardLayoutProps { 
  title: string;
  subtitle: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({title, subtitle}: DashboardLayoutProps) => {
  return (
    <ResponsiveLayout
        title={title}
        subtitle={subtitle}
        showSearch={true}
        actions={
          <Button>
            Create Document
          </Button>
        }
      >
      <div className="bg-gray-50 flex">
        <div className="flex-1 flex flex-col min-w-0">
          <main className="flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default DashboardLayout;