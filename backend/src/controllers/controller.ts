import { Request, Response } from 'express';
import { askQuestion } from '../model/query';
import { ingest } from '../model/ingest';

interface QuestionRequest {
  question: string;
}

interface AIResponse {
  success: boolean;
  response: string;
  timestamp: Date;
}

class Controller {
  constructor() {
    // Bind methods to preserve 'this' context
    this.GetResponse = this.GetResponse.bind(this);
    this.generateAIResponse = this.generateAIResponse.bind(this);
  }

  async GetResponse(req: Request, res: Response): Promise<Response> {
    try {
      const { question }: QuestionRequest = req.body;

      if (!question || typeof question !== 'string' || question.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Question is required and must be a non-empty string',
          timestamp: new Date(),
        });
      }

      const aiResponse = await this.generateAIResponse(question.trim());

      const response: AIResponse = {
        success: true,
        response: aiResponse,
        timestamp: new Date(),
      };

      return res.status(200).json(response);
    } catch (error) {
      console.error('Error in GetResponse:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error while generating response',
        timestamp: new Date(),
      });
    }
  }

  private async generateAIResponse(question: string): Promise<string> {
    try {
      const response = await askQuestion(question);
      return response || 'I apologize, but I could not generate a response to your question. Please try rephrasing or asking something else.';
    } catch (error) {
      console.error('Error generating AI response:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  async uploadDocuments(req: Request, res: Response): Promise<Response> {
    try {
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'No files uploaded',
          timestamp: new Date(),
        });
      }

      const uploadedFiles = files.map((file) => ({
        originalName: file.originalname,
        filename: file.filename,
        size: file.size,
        path: file.path,
      }));

      console.log(
        `Successfully uploaded ${files.length} file(s):`,
        uploadedFiles.map((f) => f.originalName),
      );

      const uploadedPaths = files.map((file) => file.path);
      setImmediate(() => {
        ingest(uploadedPaths).catch((ingestError) => {
          console.error('Background ingest failed:', ingestError);
        });
      });

      return res.status(200).json({
        success: true,
        message: `Successfully uploaded ${files.length} file(s). Background chunking started.`,
        files: uploadedFiles,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error('Error uploading files:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to upload files',
        timestamp: new Date(),
      });
    }
  }
}

export default new Controller();
