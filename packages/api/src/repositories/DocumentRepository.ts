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
}