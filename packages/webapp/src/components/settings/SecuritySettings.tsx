import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import {
  Shield,
  Lock,
  Key,
  Smartphone,
  Monitor,
  AlertTriangle,
  CheckCircle,
  Clock,
  Copy,
  RefreshCw,
  Eye,
  EyeOff,
  Fingerprint,
  Mail,
  Phone,
  Globe
} from 'lucide-react';

interface SecuritySettingsProps {
  user: {
    id: string;
    email: string;
    hasTwoFactor: boolean;
    lastPasswordChange?: string;
    sessionTimeout?: number;
  };
  onPasswordChange: (currentPassword: string, newPassword: string) => Promise<void>;
  onEnable2FA: (method: 'app' | 'sms' | 'email') => Promise<{ secret: string; qrCode?: string }>;
  onDisable2FA: (code: string) => Promise<void>;
  onVerify2FA: (code: string) => Promise<void>;
  onUpdateSessionTimeout: (timeout: number) => Promise<void>;
  onRevokeSession: (sessionId: string) => Promise<void>;
  onRevokeAllSessions: () => Promise<void>;
}

interface ActiveSession {
  id: string;
  device: string;
  browser: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

const SecuritySettings: React.FC<SecuritySettingsProps> = ({
  user,
  onPasswordChange,
  onEnable2FA,
  onDisable2FA,
  onVerify2FA,
  onUpdateSessionTimeout,
  onRevokeSession,
  onRevokeAllSessions,
}) => {
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [twoFactorSetup, setTwoFactorSetup] = useState<{
    step: 'disabled' | 'method' | 'setup' | 'verify';
    method: 'app' | 'sms' | 'email';
    secret: string;
    qrCode?: string;
    verificationCode: string;
  }>({
    step: 'disabled',
    method: 'app',
    secret: '',
    verificationCode: '',
  });

  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);
  const [sessionTimeout, setSessionTimeout] = useState(user.sessionTimeout || 30);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Mock active sessions data
    setActiveSessions([
      {
        id: 'current',
        device: 'MacBook Pro',
        browser: 'Chrome',
        location: 'San Francisco, CA',
        lastActive: new Date().toISOString(),
        isCurrent: true,
      },
      {
        id: 'session-1',
        device: 'iPhone 13',
        browser: 'Safari',
        location: 'San Francisco, CA',
        lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        isCurrent: false,
      },
      {
        id: 'session-2',
        device: 'Windows PC',
        browser: 'Firefox',
        location: 'New York, NY',
        lastActive: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        isCurrent: false,
      },
    ]);
  }, []);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      alert('Password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);
    try {
      await onPasswordChange(passwordForm.currentPassword, passwordForm.newPassword);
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
      setIsLoading(false);
    }
  };

  const handleEnable2FA = async (method: 'app' | 'sms' | 'email') => {
    setIsLoading(true);
    try {
      const result = await onEnable2FA(method);
      setTwoFactorSetup({
        step: 'setup',
        method,
        secret: result.secret,
        qrCode: result.qrCode,
        verificationCode: '',
      });
    } catch (error) {
      console.error('Failed to enable 2FA:', error);
      alert('Failed to enable two-factor authentication');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify2FA = async () => {
    if (twoFactorSetup.verificationCode.length !== 6) {
      alert('Please enter a valid 6-digit code');
      return;
    }

    setIsLoading(true);
    try {
      await onVerify2FA(twoFactorSetup.verificationCode);
      setTwoFactorSetup({
        step: 'disabled',
        method: 'app',
        secret: '',
        verificationCode: '',
      });
      alert('Two-factor authentication enabled successfully');
    } catch (error) {
      console.error('Failed to verify 2FA:', error);
      alert('Invalid verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisable2FA = async () => {
    const code = prompt('Enter your 2FA code to disable:');
    if (!code || code.length !== 6) {
      alert('Please enter a valid 6-digit code');
      return;
    }

    setIsLoading(true);
    try {
      await onDisable2FA(code);
      alert('Two-factor authentication disabled');
    } catch (error) {
      console.error('Failed to disable 2FA:', error);
      alert('Failed to disable two-factor authentication');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSessionTimeoutUpdate = async () => {
    setIsLoading(true);
    try {
      await onUpdateSessionTimeout(sessionTimeout);
      alert('Session timeout updated successfully');
    } catch (error) {
      console.error('Failed to update session timeout:', error);
      alert('Failed to update session timeout');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    if (sessionId === 'current') {
      alert('Cannot revoke current session');
      return;
    }

    setIsLoading(true);
    try {
      await onRevokeSession(sessionId);
      setActiveSessions(prev => prev.filter(session => session.id !== sessionId));
      alert('Session revoked successfully');
    } catch (error) {
      console.error('Failed to revoke session:', error);
      alert('Failed to revoke session');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokeAllSessions = async () => {
    if (!confirm('This will log you out of all devices except the current one. Continue?')) {
      return;
    }

    setIsLoading(true);
    try {
      await onRevokeAllSessions();
      setActiveSessions(prev => prev.filter(session => session.isCurrent));
      alert('All other sessions revoked successfully');
    } catch (error) {
      console.error('Failed to revoke sessions:', error);
      alert('Failed to revoke sessions');
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    return strength;
  };

  const getPasswordStrengthText = (strength: number) => {
    if (strength < 2) return 'Weak';
    if (strength < 4) return 'Fair';
    if (strength < 5) return 'Good';
    return 'Strong';
  };

  const getPasswordStrengthColor = (strength: number) => {
    if (strength < 2) return 'text-red-600';
    if (strength < 4) return 'text-yellow-600';
    if (strength < 5) return 'text-green-600';
    return 'text-green-600';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getSessionAge = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${Math.floor(diffHours / 24)} days ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Security Settings</h2>
          <p className="text-gray-600 mt-1">
            Manage your account security and authentication preferences
          </p>
        </div>
      </div>

      {/* Password Change */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Lock className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900">Password</h3>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Password
              </label>
              <div className="relative">
                <Input
                  type={showPasswords.current ? 'text' : 'password'}
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm(prev => ({
                    ...prev,
                    currentPassword: e.target.value
                  }))}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({
                    ...prev,
                    current: !prev.current
                  }))}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Password
              </label>
              <div className="relative">
                <Input
                  type={showPasswords.new ? 'text' : 'password'}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm(prev => ({
                    ...prev,
                    newPassword: e.target.value
                  }))}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({
                    ...prev,
                    new: !prev.new
                  }))}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordForm.newPassword && (
                <div className="mt-1">
                  <span className={`text-xs font-medium ${getPasswordStrengthColor(getPasswordStrength(passwordForm.newPassword))}`}>
                    {getPasswordStrengthText(getPasswordStrength(passwordForm.newPassword))}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <Input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm(prev => ({
                    ...prev,
                    confirmPassword: e.target.value
                  }))}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({
                    ...prev,
                    confirm: !prev.confirm
                  }))}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {user.lastPasswordChange && (
                <span>Last changed: {formatDate(user.lastPasswordChange)}</span>
              )}
            </div>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Changing Password...' : 'Change Password'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Two-Factor Authentication */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Shield className="h-5 w-5 text-green-600" />
          <h3 className="text-lg font-medium text-gray-900">Two-Factor Authentication</h3>
        </div>

        {!user.hasTwoFactor && twoFactorSetup.step === 'disabled' ? (
          <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <span className="text-sm font-medium text-yellow-800">
                  Add an extra layer of security to your account
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => handleEnable2FA('app')}
                disabled={isLoading}
              >
                <Smartphone className="h-4 w-4 mr-2" />
                Authenticator App
              </Button>

              <Button
                variant="outline"
                className="justify-start"
                onClick={() => handleEnable2FA('sms')}
                disabled={isLoading}
              >
                <Phone className="h-4 w-4 mr-2" />
                SMS Code
              </Button>

              <Button
                variant="outline"
                className="justify-start"
                onClick={() => handleEnable2FA('email')}
                disabled={isLoading}
              >
                <Mail className="h-4 w-4 mr-2" />
                Email Code
              </Button>
            </div>
          </div>
        ) : twoFactorSetup.step === 'setup' ? (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Key className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  Set up {twoFactorSetup.method === 'app' ? 'Authenticator App' : twoFactorSetup.method === 'sms' ? 'SMS' : 'Email'} 2FA
                </span>
              </div>
            </div>

            {twoFactorSetup.method === 'app' && twoFactorSetup.qrCode && (
              <div className="text-center">
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    Scan this QR code with your authenticator app
                  </p>
                  <div className="inline-block p-4 bg-white border rounded-lg">
                    <div className="w-32 h-32 bg-gray-200 flex items-center justify-center">
                      <span className="text-xs text-gray-500">QR Code</span>
                    </div>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  <p>Or enter this code manually:</p>
                  <div className="font-mono bg-gray-100 rounded px-2 py-1 inline-block">
                    {twoFactorSetup.secret}
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(twoFactorSetup.secret)}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  >
                    <Copy className="h-4 w-4 inline" />
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter the 6-digit code
              </label>
              <Input
                type="text"
                maxLength={6}
                value={twoFactorSetup.verificationCode}
                onChange={(e) => setTwoFactorSetup(prev => ({
                  ...prev,
                  verificationCode: e.target.value
                }))}
                placeholder="123456"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Button onClick={handleVerify2FA} disabled={isLoading}>
                Verify and Enable
              </Button>
              <Button
                variant="outline"
                onClick={() => setTwoFactorSetup({
                  step: 'disabled',
                  method: 'app',
                  secret: '',
                  verificationCode: '',
                })}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-green-800">
                Two-factor authentication is enabled
              </span>
            </div>

            <Button
              variant="outline"
              onClick={handleDisable2FA}
              disabled={isLoading}
            >
              Disable 2FA
            </Button>
          </div>
        )}
      </Card>

      {/* Active Sessions */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Monitor className="h-5 w-5 text-purple-600" />
          <h3 className="text-lg font-medium text-gray-900">Active Sessions</h3>
        </div>

        <div className="space-y-4">
          {activeSessions.map((session) => (
            <div key={session.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {session.device}
                    {session.isCurrent && (
                      <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {session.browser} • {session.location}
                  </div>
                  <div className="text-xs text-gray-400">
                    Last active: {getSessionAge(session.lastActive)}
                  </div>
                </div>
              </div>

              {!session.isCurrent && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRevokeSession(session.id)}
                  disabled={isLoading}
                >
                  Revoke
                </Button>
              )}
            </div>
          ))}

          <div className="flex items-center justify-between pt-4 border-t">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Session Timeout
              </label>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  min="5"
                  max="1440"
                  value={sessionTimeout}
                  onChange={(e) => setSessionTimeout(parseInt(e.target.value) || 30)}
                  className="w-20"
                />
                <span className="text-sm text-gray-600">minutes</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSessionTimeoutUpdate}
                disabled={isLoading}
              >
                Update Timeout
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRevokeAllSessions}
                disabled={isLoading}
              >
                Revoke All Others
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Security Tips */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Fingerprint className="h-5 w-5 text-orange-600" />
          <h3 className="text-lg font-medium text-gray-900">Security Tips</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start space-x-3">
            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-900">Use Strong Passwords</div>
              <div className="text-xs text-gray-600">Create unique passwords for each account</div>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-900">Enable 2FA</div>
              <div className="text-xs text-gray-600">Add an extra layer of security</div>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-900">Monitor Sessions</div>
              <div className="text-xs text-gray-600">Regularly review active sessions</div>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-900">Keep Software Updated</div>
              <div className="text-xs text-gray-600">Use updated browsers and apps</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SecuritySettings;