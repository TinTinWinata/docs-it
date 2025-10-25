import { Router } from 'express';
import Joi from 'joi';
import { AuthService } from '../services/AuthService';
import { asyncHandler, validate, authenticateToken } from '../middleware';
import {
  CreateUserRequest,
  LoginRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
  AuthenticatedRequest
} from '../types';

const router: Router = Router();
const authService = new AuthService();

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d@$!%*?&]{8,}$')).required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    }),
  plan: Joi.string().valid('free', 'pro').optional(),
  profile: Joi.object({
    firstName: Joi.string().max(50).optional(),
    lastName: Joi.string().max(50).optional()
  }).optional()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required()
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required()
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d@$!%*?&]{8,}$')).required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    })
});

const verifyEmailSchema = Joi.object({
  token: Joi.string().required()
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d@$!%*?&]{8,}$')).required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    })
});

// Register endpoint
router.post('/register', validate(registerSchema), asyncHandler(async (req: any, res: any) => {
  const userData: CreateUserRequest = req.body;

  const result = await authService.register(userData);

  res.status(201).json({
    success: true,
    data: result,
    message: 'User registered successfully',
    timestamp: new Date()
  });
}));

// Login endpoint
router.post('/login', validate(loginSchema), asyncHandler(async (req: any, res: any) => {
  const credentials: LoginRequest = req.body;

  const result = await authService.login(credentials);

  res.json({
    success: true,
    data: result,
    message: 'Login successful',
    timestamp: new Date()
  });
}));

// Refresh token endpoint
router.post('/refresh', validate(refreshTokenSchema), asyncHandler(async (req: any, res: any) => {
  const { refreshToken } = req.body;

  const result = await authService.refreshToken(refreshToken);

  res.json({
    success: true,
    data: result,
    message: 'Token refreshed successfully',
    timestamp: new Date()
  });
}));

// Logout endpoint
router.post('/logout', authenticateToken, asyncHandler(async (req: any, res: any) => {
  await authService.logout((req as AuthenticatedRequest).user.id);
  res.json({
    success: true,
    message: 'Logout successful',
    timestamp: new Date()
  });
}));

// Forgot password endpoint
router.post('/forgot-password', validate(forgotPasswordSchema), asyncHandler(async (req: any, res: any) => {
  const requestData: ForgotPasswordRequest = req.body;
  const result = await authService.forgotPassword(requestData);

  res.json({
    success: true,
    data: result,
    message: 'Password reset request processed',
    timestamp: new Date()
  });
}));

// Reset password endpoint
router.post('/reset-password', validate(resetPasswordSchema), asyncHandler(async (req: any, res: any) => {
  const requestData: ResetPasswordRequest = req.body;
  const result = await authService.resetPassword(requestData);

  res.json({
    success: true,
    data: result,
    message: 'Password reset successful',
    timestamp: new Date()
  });
}));

// Verify email endpoint
router.post('/verify-email', validate(verifyEmailSchema), asyncHandler(async (req: any, res: any) => {
  const requestData: VerifyEmailRequest = req.body;
  const result = await authService.verifyEmail(requestData);

  res.json({
    success: true,
    data: result,
    message: 'Email verification successful',
    timestamp: new Date()
  });
}));

// Resend verification email endpoint
router.post('/resend-verification', validate(forgotPasswordSchema), asyncHandler(async (req: any, res: any) => {
  const { email } = req.body;
  const result = await authService.resendVerificationEmail(email);

  res.json({
    success: true,
    data: result,
    message: 'Verification email resent',
    timestamp: new Date()
  });
}));

// Chrome extension login endpoint
router.get('/chrome-login', asyncHandler(async (req: any, res: any) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Chrome Extension Login</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 400px; margin: 50px auto; padding: 20px; }
        .form-group { margin-bottom: 15px; }
        label { display: block; margin-bottom: 5px; }
        input { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
        button { background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; }
        button:hover { background: #0056b3; }
        .error { color: red; margin-top: 10px; }
        .success { color: green; margin-top: 10px; }
      </style>
    </head>
    <body>
      <h1>Login to Docs-IT</h1>
      <form id="loginForm">
        <div class="form-group">
          <label for="email">Email:</label>
          <input type="email" id="email" name="email" required>
        </div>
        <div class="form-group">
          <label for="password">Password:</label>
          <input type="password" id="password" name="password" required>
        </div>
        <button type="submit">Login</button>
      </form>
      <div id="error" class="error"></div>
      <div id="success" class="success"></div>

      <script>
        document.getElementById('loginForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errorDiv = document.getElementById('error');
          const successDiv = document.getElementById('success');
          errorDiv.textContent = '';
          successDiv.textContent = '';

          try {
            const response = await fetch('/api/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: document.getElementById('email').value,
                password: document.getElementById('password').value
              })
            });

            const data = await response.json();

            if (data.success) {
              // Store auth data in localStorage for extension to pick up
              localStorage.setItem('chrome_extension_auth', JSON.stringify({
                type: 'LOGIN_SUCCESS',
                data: data.data,
                timestamp: Date.now()
              }));

              successDiv.textContent = 'Login successful! You can close this window.';

              // Try to communicate with extension if available
              if (typeof chrome !== 'undefined' && chrome.runtime) {
                // Send message to all extensions that might be listening
                window.postMessage({
                  type: 'LOGIN_SUCCESS',
                  data: data.data
                }, '*');
              }

              // Close the window after successful login
              setTimeout(() => window.close(), 2000);
            } else {
              errorDiv.textContent = data.message || 'Login failed';
            }
          } catch (error) {
            errorDiv.textContent = 'Network error. Please try again.';
          }
        });

        // Listen for messages from extension
        window.addEventListener('message', (event) => {
          if (event.data.type === 'EXTENSION_READY') {
            const authData = localStorage.getItem('chrome_extension_auth');
            if (authData) {
              const parsed = JSON.parse(authData);
              if (Date.now() - parsed.timestamp < 30000) { // 30 seconds expiry
                event.source.postMessage(parsed, event.origin);
              }
            }
          }
        });
      </script>
    </body>
    </html>
  `);
}));

// Chrome extension signup endpoint
router.get('/chrome-signup', asyncHandler(async (req: any, res: any) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Chrome Extension Signup</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 400px; margin: 50px auto; padding: 20px; }
        .form-group { margin-bottom: 15px; }
        label { display: block; margin-bottom: 5px; }
        input { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
        button { background: #28a745; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; }
        button:hover { background: #1e7e34; }
        .error { color: red; margin-top: 10px; }
        .success { color: green; margin-top: 10px; }
      </style>
    </head>
    <body>
      <h1>Sign Up for Docs-IT</h1>
      <form id="signupForm">
        <div class="form-group">
          <label for="email">Email:</label>
          <input type="email" id="email" name="email" required>
        </div>
        <div class="form-group">
          <label for="password">Password:</label>
          <input type="password" id="password" name="password" required>
          <small>Must be at least 8 characters with uppercase, lowercase, and number</small>
        </div>
        <button type="submit">Sign Up</button>
      </form>
      <div id="error" class="error"></div>
      <div id="success" class="success"></div>

      <script>
        document.getElementById('signupForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errorDiv = document.getElementById('error');
          const successDiv = document.getElementById('success');
          errorDiv.textContent = '';
          successDiv.textContent = '';

          try {
            const response = await fetch('/api/auth/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: document.getElementById('email').value,
                password: document.getElementById('password').value
              })
            });

            const data = await response.json();

            if (data.success) {
              // Store auth data in localStorage for extension to pick up
              localStorage.setItem('chrome_extension_auth', JSON.stringify({
                type: 'SIGNUP_SUCCESS',
                data: data.data,
                timestamp: Date.now()
              }));

              successDiv.textContent = 'Signup successful! You can close this window.';

              // Try to communicate with extension if available
              if (typeof chrome !== 'undefined' && chrome.runtime) {
                // Send message to all extensions that might be listening
                window.postMessage({
                  type: 'SIGNUP_SUCCESS',
                  data: data.data
                }, '*');
              }

              // Close the window after successful signup
              setTimeout(() => window.close(), 2000);
            } else {
              errorDiv.textContent = data.message || 'Signup failed';
            }
          } catch (error) {
            errorDiv.textContent = 'Network error. Please try again.';
          }
        });

        // Listen for messages from extension
        window.addEventListener('message', (event) => {
          if (event.data.type === 'EXTENSION_READY') {
            const authData = localStorage.getItem('chrome_extension_auth');
            if (authData) {
              const parsed = JSON.parse(authData);
              if (Date.now() - parsed.timestamp < 30000) { // 30 seconds expiry
                event.source.postMessage(parsed, event.origin);
              }
            }
          }
        });
      </script>
    </body>
    </html>
  `);
}));

export default router;