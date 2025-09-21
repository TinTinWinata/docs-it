import { Router } from 'express';
import Joi from 'joi';
import { DocumentRepository } from '../repositories';
import { authenticateToken, asyncHandler, validate, validateParams, validateQuery } from '../middleware';
import { AuthenticatedRequest, CreateDocumentRequest, UpdateDocumentRequest, PaginationOptions } from '../types';

const router = Router();
const documentRepo = new DocumentRepository();

// Validation schemas
const createDocumentSchema = Joi.object({
  title: Joi.string().trim().max(200).required()
});

const updateDocumentSchema = Joi.object({
  title: Joi.string().trim().max(200),
  status: Joi.string().valid('draft', 'processing', 'ready', 'failed')
}).min(1);

const documentIdSchema = Joi.object({
  id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required()
});

const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sort: Joi.string().default('createdAt'),
  order: Joi.string().valid('asc', 'desc').default('desc')
});

const searchSchema = Joi.object({
  q: Joi.string().trim().min(1).required(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

// Get all documents for current user
router.get('/', authenticateToken, validateQuery(paginationSchema), asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const options: PaginationOptions = {
    page: parseInt(req.query.page as string) || 1,
    limit: parseInt(req.query.limit as string) || 10,
    sort: req.query.sort as string || 'createdAt',
    order: (req.query.order as 'asc' | 'desc') || 'desc'
  };

  const result = await documentRepo.findByUserId(req.user.id, options);

  res.json({
    success: true,
    data: result,
    timestamp: new Date()
  });
}));

// Search documents
router.get('/search', authenticateToken, validateQuery(searchSchema), asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const query = req.query.q as string;
  const options: PaginationOptions = {
    page: parseInt(req.query.page as string) || 1,
    limit: parseInt(req.query.limit as string) || 10
  };

  const result = await documentRepo.search(req.user.id, query, options);

  res.json({
    success: true,
    data: result,
    timestamp: new Date()
  });
}));

// Create new document
router.post('/', authenticateToken, validate(createDocumentSchema), asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const documentData: CreateDocumentRequest = req.body;

  const document = await documentRepo.create(req.user.id, documentData);

  // Update user usage
  await new (require('../repositories').UserRepository)().incrementUsage(req.user.id, 'documentsCreated');
  await new (require('../repositories').UserRepository)().incrementUsage(req.user.id, 'currentPeriodUsage');

  res.status(201).json({
    success: true,
    data: {
      id: document._id.toString(),
      title: document.title,
      status: document.status,
      steps: document.steps,
      screenshots: document.screenshots,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt
    },
    message: 'Document created successfully',
    timestamp: new Date()
  });
}));

// Get specific document
router.get('/:id', authenticateToken, validateParams(documentIdSchema), asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const document = await documentRepo.findByUserIdAndId(req.user.id, req.params.id);

  if (!document) {
    res.status(404).json({
      success: false,
      message: 'Document not found',
      timestamp: new Date()
    });
    return;
  }

  res.json({
    success: true,
    data: {
      id: document._id.toString(),
      title: document.title,
      status: document.status,
      steps: document.steps,
      screenshots: document.screenshots,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt
    },
    timestamp: new Date()
  });
}));

// Update document
router.put('/:id', authenticateToken, validateParams(documentIdSchema), validate(updateDocumentSchema), asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const updates: UpdateDocumentRequest = req.body;

  const document = await documentRepo.update(req.params.id, updates);

  if (!document) {
    res.status(404).json({
      success: false,
      message: 'Document not found',
      timestamp: new Date()
    });
    return;
  }

  res.json({
    success: true,
    data: {
      id: document._id.toString(),
      title: document.title,
      status: document.status,
      steps: document.steps,
      screenshots: document.screenshots,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt
    },
    message: 'Document updated successfully',
    timestamp: new Date()
  });
}));

// Delete document
router.delete('/:id', authenticateToken, validateParams(documentIdSchema), asyncHandler(async (req: AuthenticatedRequest, res: any) => {
  const deleted = await documentRepo.delete(req.params.id);

  if (!deleted) {
    res.status(404).json({
      success: false,
      message: 'Document not found',
      timestamp: new Date()
    });
    return;
  }

  res.json({
    success: true,
    message: 'Document deleted successfully',
    timestamp: new Date()
  });
}));

export default router;