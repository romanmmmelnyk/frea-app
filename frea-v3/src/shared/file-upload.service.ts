import { Injectable, Logger } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs-extra';

@Injectable()
export class FileUploadService {
  private readonly logger = new Logger(FileUploadService.name);
  private readonly uploadDir = 'uploads/avatars';

  constructor() {
    // Ensure upload directory exists
    this.ensureUploadDir();
  }

  private ensureUploadDir() {
    try {
      if (!fs.existsSync(this.uploadDir)) {
        fs.mkdirpSync(this.uploadDir);
        this.logger.log(`Created upload directory: ${this.uploadDir}`);
      }
    } catch (error) {
      this.logger.error(`Failed to create upload directory: ${error.message}`);
      throw error;
    }
  }

  getAvatarStorage() {
    return diskStorage({
      destination: (req, file, cb) => {
        try {
          cb(null, this.uploadDir);
        } catch (error) {
          this.logger.error(`Error in destination callback: ${error.message}`);
          cb(error as Error, '');
        }
      },
      filename: (req, file, cb) => {
        try {
          // Generate unique filename with original extension
          const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
          this.logger.log(`Generated filename: ${uniqueName} for original: ${file.originalname}`);
          cb(null, uniqueName);
        } catch (error) {
          this.logger.error(`Error in filename callback: ${error.message}`);
          cb(error as Error, '');
        }
      },
    });
  }

  async deleteAvatar(filename: string): Promise<void> {
    try {
      if (!filename) {
        this.logger.warn('No filename provided for deletion');
        return;
      }

      const filePath = `${this.uploadDir}/${filename}`;
      if (fs.existsSync(filePath)) {
        await fs.remove(filePath);
        this.logger.log(`Deleted avatar file: ${filePath}`);
      } else {
        this.logger.warn(`Avatar file not found for deletion: ${filePath}`);
      }
    } catch (error) {
      this.logger.error(`Failed to delete avatar file ${filename}: ${error.message}`);
      // Don't throw error for deletion failures
    }
  }

  getAvatarUrl(filename: string): string {
    if (!filename) return '';
    return `/uploads/avatars/${filename}`;
  }

  getAvatarPath(filename: string): string {
    if (!filename) return '';
    return `${this.uploadDir}/${filename}`;
  }

  async validateFile(file: Express.Multer.File): Promise<boolean> {
    try {
      if (!file) {
        this.logger.error('No file provided for validation');
        return false;
      }

      // Check file size (5MB limit)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        this.logger.error(`File size ${file.size} exceeds limit ${maxSize}`);
        return false;
      }

      // Check file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.mimetype)) {
        this.logger.error(`File type ${file.mimetype} not allowed`);
        return false;
      }

      this.logger.log(`File validation passed: ${file.originalname}, size: ${file.size}, type: ${file.mimetype}`);
      return true;
    } catch (error) {
      this.logger.error(`File validation error: ${error.message}`);
      return false;
    }
  }
}
