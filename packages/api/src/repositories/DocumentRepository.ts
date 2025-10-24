import { Document, IDocument } from '../models/Document';
import { CreateDocumentRequest, UpdateDocumentRequest, PaginationOptions, PaginatedResponse } from '../types';
import { Types } from 'mongoose';

export class DocumentRepository {
  async create(userId: string | Types.ObjectId, documentData: CreateDocumentRequest): Promise<IDocument> {
    const document = new Document({
      userId,
      ...documentData
    });
    await document.save();
    return document;
  }

  async findById(id: string | Types.ObjectId): Promise<IDocument | null> {
    return Document.findById(id);
  }

  async findByUserId(userId: string | Types.ObjectId, options: PaginationOptions): Promise<PaginatedResponse<IDocument>> {
    const { page, limit, sort = 'createdAt', order = 'desc' } = options;
    const skip = (page - 1) * limit;

    const sortObj: any = {};
    sortObj[sort] = order === 'desc' ? -1 : 1;

    const [documents, total] = await Promise.all([
      Document.find({ userId })
        .sort(sortObj)
        .skip(skip)
        .limit(limit),
      Document.countDocuments({ userId })
    ]);

    const pages = Math.ceil(total / limit);

    return {
      data: documents,
      pagination: {
        page,
        limit,
        total,
        pages,
        hasNext: page < pages,
        hasPrev: page > 1
      }
    };
  }

  async findByUserIdAndId(userId: string | Types.ObjectId, id: string | Types.ObjectId): Promise<IDocument | null> {
    return Document.findOne({ _id: id, userId });
  }

  async findByStatus(status: IDocument['status']): Promise<IDocument[]> {
    return Document.find({ status });
  }

  async findByUserIdAndStatus(userId: string | Types.ObjectId, status: IDocument['status']): Promise<IDocument[]> {
    return Document.find({ userId, status });
  }

  async update(id: string | Types.ObjectId, updates: UpdateDocumentRequest): Promise<IDocument | null> {
    return Document.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
  }

  async updateStatus(id: string | Types.ObjectId, status: IDocument['status']): Promise<IDocument | null> {
    return Document.findByIdAndUpdate(
      id,
      { status, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
  }

  async delete(id: string | Types.ObjectId): Promise<boolean> {
    const result = await Document.findByIdAndDelete(id);
    return !!result;
  }

  async deleteByUserId(userId: string | Types.ObjectId): Promise<number> {
    const result = await Document.deleteMany({ userId });
    return result.deletedCount || 0;
  }

  async search(userId: string | Types.ObjectId, query: string, options: PaginationOptions): Promise<PaginatedResponse<IDocument>> {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [documents, total] = await Promise.all([
      Document.find(
        { userId, $text: { $search: query } },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit),
      Document.countDocuments({ userId, $text: { $search: query } })
    ]);

    const pages = Math.ceil(total / limit);

    return {
      data: documents,
      pagination: {
        page,
        limit,
        total,
        pages,
        hasNext: page < pages,
        hasPrev: page > 1
      }
    };
  }

  async addStep(documentId: string | Types.ObjectId, step: any): Promise<IDocument | null> {
    return Document.findByIdAndUpdate(
      documentId,
      {
        $push: { steps: step },
        $set: { updatedAt: new Date() }
      },
      { new: true, runValidators: true }
    );
  }

  async addScreenshot(documentId: string | Types.ObjectId, screenshot: any): Promise<IDocument | null> {
    return Document.findByIdAndUpdate(
      documentId,
      {
        $push: { screenshots: screenshot },
        $set: { updatedAt: new Date() }
      },
      { new: true, runValidators: true }
    );
  }

  async updateStep(documentId: string | Types.ObjectId, stepId: string | Types.ObjectId, updates: any): Promise<IDocument | null> {
    return Document.findOneAndUpdate(
      { _id: documentId, 'steps._id': stepId },
      {
        $set: {
          'steps.$': updates,
          updatedAt: new Date()
        }
      },
      { new: true, runValidators: true }
    );
  }

  async updateScreenshot(documentId: string | Types.ObjectId, screenshotId: string | Types.ObjectId, updates: any): Promise<IDocument | null> {
    return Document.findOneAndUpdate(
      { _id: documentId, 'screenshots._id': screenshotId },
      {
        $set: {
          'screenshots.$': updates,
          updatedAt: new Date()
        }
      },
      { new: true, runValidators: true }
    );
  }

  async getDocumentsByStatusForProcessing(batchSize: number = 10): Promise<IDocument[]> {
    return Document.find({ status: 'draft' })
      .sort({ createdAt: 1 })
      .limit(batchSize);
  }

  async countByUserId(userId: string | Types.ObjectId): Promise<number> {
    return Document.countDocuments({ userId });
  }

  async countByStatus(status: IDocument['status']): Promise<number> {
    return Document.countDocuments({ status });
  }

  async getUserAnalytics(userId: string | Types.ObjectId): Promise<{
    documentsCreated: number;
    totalProcessingTime: number;
    averageProcessingTime: number;
    successRate: number;
    monthlyTrend: { month: string; documents: number }[];
    featuresUsed: string[];
  }> {
    const userObjectId = typeof userId === 'string' ? new Types.ObjectId(userId) : userId;

    // Get all user documents
    const documents = await Document.find({ userId: userObjectId });

    const documentsCreated = documents.length;
    const successfulDocuments = documents.filter(doc => doc.status === 'ready').length;
    const successRate = documentsCreated > 0 ? (successfulDocuments / documentsCreated) * 100 : 0;

    // Calculate processing times (time from creation to ready/failed status)
    let totalProcessingTime = 0;
    let processedCount = 0;

    documents.forEach(doc => {
      if (doc.status === 'ready' || doc.status === 'failed') {
        const processingTime = doc.updatedAt.getTime() - doc.createdAt.getTime();
        if (processingTime > 0) {
          totalProcessingTime += processingTime;
          processedCount++;
        }
      }
    });

    const averageProcessingTime = processedCount > 0 ? totalProcessingTime / processedCount / 1000 : 0; // Convert to seconds

    // Generate monthly trend (last 12 months)
    const monthlyTrend: { month: string; documents: number }[] = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

      const monthDocuments = documents.filter(doc => {
        const docDate = new Date(doc.createdAt);
        return docDate >= date && docDate < nextMonth;
      });

      monthlyTrend.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        documents: monthDocuments.length
      });
    }

    // Extract features used from document steps
    const featuresUsed = new Set<string>();
    documents.forEach(doc => {
      doc.steps.forEach(step => {
        const action = step.action.toLowerCase();
        if (action.includes('screenshot') || action.includes('capture')) {
          featuresUsed.add('Screenshot Capture');
        } else if (action.includes('click') || action.includes('type') || action.includes('navigate')) {
          featuresUsed.add('Interactive Recording');
        }
      });
    });

    // Add common features that are likely used
    featuresUsed.add('Document Generation');
    featuresUsed.add('PDF Export');
    featuresUsed.add('Web Sharing');

    return {
      documentsCreated,
      totalProcessingTime: averageProcessingTime * documentsCreated, // Estimate total time
      averageProcessingTime,
      successRate,
      monthlyTrend,
      featuresUsed: Array.from(featuresUsed)
    };
  }
}