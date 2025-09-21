import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '../ui/Button';
import {
  Home,
  FileText,
  Settings,
  BarChart3,
  FolderOpen,
  Tag,
  Search,
  Menu,
  X,
  ChevronDown,
  User,
  HelpCircle,
  LogOut
} from 'lucide-react';

interface SidebarNavigationProps {
  user?: {
    name: string;
    email: string;
    avatar?: string;
    plan?: string;
  };
  onLogout?: () => void;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  description?: string;
  badge?: string;
  children?: NavItem[];
}

const SidebarNavigation: React.FC<SidebarNavigationProps> = ({
  user,
  onLogout
}) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const location = useLocation();

  const navigation: NavItem[] = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: <Home className="h-5 w-5" />,
      description: 'Overview and analytics'
    },
    {
      name: 'Documents',
      href: '/documents',
      icon: <FileText className="h-5 w-5" />,
      description: 'Manage your documents'
    },
    {
      name: 'Organization',
      href: '/organization',
      icon: <FolderOpen className="h-5 w-5" />,
      description: 'Folders and tags',
      children: [
        {
          name: 'Folders',
          href: '/organization/folders',
          icon: <FolderOpen className="h-4 w-4" />
        },
        {
          name: 'Tags',
          href: '/organization/tags',
          icon: <Tag className="h-4 w-4" />
        },
        {
          name: 'Collections',
          href: '/organization/collections',
          icon: <Search className="h-4 w-4" />
        }
      ]
    },
    {
      name: 'Analytics',
      href: '/analytics',
      icon: <BarChart3 className="h-5 w-5" />,
      description: 'Usage insights and reports'
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: <Settings className="h-5 w-5" />,
      description: 'Account preferences'
    }
  ];

  const secondaryNavigation: NavItem[] = [
    {
      name: 'Help & Support',
      href: '/help',
      icon: <HelpCircle className="h-5 w-5" />
    }
  ];

  const toggleExpanded = (itemName: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemName)) {
        newSet.delete(itemName);
      } else {
        newSet.add(itemName);
      }
      return newSet;
    });
  };

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return location.pathname === href;
    }
    return location.pathname.startsWith(href);
  };

  const NavItemComponent: React.FC<{ item: NavItem; level?: number }> = ({ item, level = 0 }) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.name);
    const active = isActive(item.href);

    return (
      <div className={`${level > 0 ? 'ml-4' : ''}`}>
        <Link
          to={item.href}
          className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
            active
              ? 'bg-blue-100 text-blue-700'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
          onClick={(e) => {
            if (hasChildren) {
              e.preventDefault();
              toggleExpanded(item.name);
            } else {
              setIsMobileOpen(false);
            }
          }}
        >
          <span className={`flex-shrink-0 ${active ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'}`}>
            {item.icon}
          </span>
          <span className="ml-3 flex-1">{item.name}</span>
          {item.badge && (
            <span className="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {item.badge}
            </span>
          )}
          {hasChildren && (
            <ChevronDown
              className={`ml-3 h-4 w-4 flex-shrink-0 transform transition-transform ${
                isExpanded ? 'rotate-180' : ''
              }`}
            />
          )}
        </Link>

        {hasChildren && isExpanded && (
          <div className="mt-1 space-y-1">
            {item.children?.map((child) => (
              <NavItemComponent key={child.href} item={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  // Mobile sidebar
  if (isMobileOpen) {
    return (
      <div className="fixed inset-0 z-50 lg:hidden">
        {/* Overlay */}
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75"
          onClick={() => setIsMobileOpen(false)}
        />

        {/* Sidebar */}
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white">
          {/* Header */}
          <div className="flex h-16 items-center justify-between px-4 border-b">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-blue-600 rounded-md flex items-center justify-center">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <span className="ml-2 text-lg font-semibold text-gray-900">Docs.it</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <div className="flex-1 flex flex-col overflow-y-auto pt-5 pb-4">
            <nav className="mt-5 flex-1 px-2 space-y-1">
              {navigation.map((item) => (
                <NavItemComponent key={item.href} item={item} />
              ))}
            </nav>

            <div className="px-2 space-y-1">
              {secondaryNavigation.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className="group flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  onClick={() => setIsMobileOpen(false)}
                >
                  <span className="text-gray-400 group-hover:text-gray-500">
                    {item.icon}
                  </span>
                  <span className="ml-3">{item.name}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* User Section */}
          {user && (
            <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  {user.avatar ? (
                    <img
                      className="h-8 w-8 rounded-full"
                      src={user.avatar}
                      alt={user.name}
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                      <User className="h-4 w-4 text-gray-600" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user.email}
                  </p>
                  {user.plan && (
                    <p className="text-xs text-blue-600">{user.plan} plan</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onLogout}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Desktop sidebar
  return (
    <div className="hidden lg:flex lg:flex-shrink-0">
      <div className="w-64 flex flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center px-4 border-b">
          <div className="flex items-center">
            <div className="h-8 w-8 bg-blue-600 rounded-md flex items-center justify-center">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <span className="ml-2 text-lg font-semibold text-gray-900">Docs.it</span>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 flex flex-col overflow-y-auto pt-5 pb-4">
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {navigation.map((item) => (
              <NavItemComponent key={item.href} item={item} />
            ))}
          </nav>

          <div className="px-2 space-y-1">
            {secondaryNavigation.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="group flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <span className="text-gray-400 group-hover:text-gray-500">
                  {item.icon}
                </span>
                <span className="ml-3">{item.name}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* User Section */}
        {user && (
          <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
            <div className="flex items-center space-x-3 w-full">
              <div className="flex-shrink-0">
                {user.avatar ? (
                  <img
                    className="h-8 w-8 rounded-full"
                    src={user.avatar}
                    alt={user.name}
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                    <User className="h-4 w-4 text-gray-600" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user.email}
                </p>
                {user.plan && (
                  <p className="text-xs text-blue-600">{user.plan} plan</p>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onLogout}
                className="text-gray-400 hover:text-gray-600 flex-shrink-0"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SidebarNavigation;