import { Request, Response, NextFunction } from 'express';
import { DocumentRepository } from '../repositories';
import { AuthenticatedRequest } from '../types';

export const validateDocumentOwnership = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const documentId = req.params.id;
    const userId = req.user.id;

    const documentRepo = new DocumentRepository();
    const document = await documentRepo.findByUserIdAndId(userId, documentId);

    if (!document) {
      res.status(404).json({
        success: false,
        message: 'Document not found',
        timestamp: new Date()
      });
      return;
    }

    // Attach document to request for use in route handlers
    (req as any).document = document;
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error validating document ownership',
      timestamp: new Date()
    });
  }
};

export const optionalDocumentOwnership = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const documentId = req.params.id;
    const userId = req.user.id;

    const documentRepo = new DocumentRepository();
    const document = await documentRepo.findByUserIdAndId(userId, documentId);

    // Attach document to request if found, otherwise continue
    if (document) {
      (req as any).document = document;
    }
    next();
  } catch (error) {
    // Continue without document for optional access
    next();
  }
};