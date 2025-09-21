import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { asyncHandler } from './errorHandler';

export const validate = (schema: Joi.ObjectSchema) => {
  return asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
      allowUnknown: false
    });

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');

      res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: errorMessage,
        timestamp: new Date()
      });
      return;
    }

    next();
  });
};

export const validateParams = (schema: Joi.ObjectSchema) => {
  return asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.params, {
      abortEarly: false,
      allowUnknown: false
    });

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');

      res.status(400).json({
        success: false,
        message: 'Parameter validation failed',
        error: errorMessage,
        timestamp: new Date()
      });
      return;
    }

    next();
  });
};

export const validateQuery = (schema: Joi.ObjectSchema) => {
  return asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
      convert: true
    });

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');

      res.status(400).json({
        success: false,
        message: 'Query validation failed',
        error: errorMessage,
        timestamp: new Date()
      });
      return;
    }

    next();
  });
};