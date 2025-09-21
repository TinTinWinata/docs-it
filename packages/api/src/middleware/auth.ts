import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, TokenPayload } from '../types';
import { UserRepository } from '../repositories';
import { config } from '../config';

export const authenticateToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token required',
        timestamp: new Date()
      });
      return;
    }

    const decoded = jwt.verify(token, config.jwt.secret) as TokenPayload;

    const userRepo = new UserRepository();
    const user = await userRepo.findById(decoded.userId);

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid token - user not found',
        timestamp: new Date()
      });
      return;
    }

    // Check if subscription is active
    if (user.subscription.status !== 'active') {
      res.status(403).json({
        success: false,
        message: 'Subscription is not active',
        timestamp: new Date()
      });
      return;
    }

    (req as AuthenticatedRequest).user = {
      id: user._id.toString(),
      email: user.email,
      subscription: user.subscription
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        message: 'Invalid token',
        timestamp: new Date()
      });
      return;
    }

    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        message: 'Token expired',
        timestamp: new Date()
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Authentication error',
      timestamp: new Date()
    });
  }
};

export const optionalAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      next();
      return;
    }

    const decoded = jwt.verify(token, config.jwt.secret) as TokenPayload;

    const userRepo = new UserRepository();
    const user = await userRepo.findById(decoded.userId);

    if (user) {
      (req as AuthenticatedRequest).user = {
        id: user._id.toString(),
        email: user.email,
        subscription: user.subscription
      };
    }

    next();
  } catch (error) {
    // Continue without authentication for optional auth
    next();
  }
};