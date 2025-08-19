import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class FileService {
  private readonly ESTIMATES_DIR: string =
    process.env.ESTIMATES_DIR || './data/estimates';
  checkIfFileExists(fileName: string): false | Record<string, any> {
    const fullPath = path.resolve(this.ESTIMATES_DIR, fileName);
    if (!fs.existsSync(fullPath)) {
      return false;
    }
    const content = fs.readFileSync(fullPath, 'utf8');
    return JSON.parse(content);
  }

  createJson(params: { filename: string; city: string }, data: any): boolean {
    const cityFolder = path.resolve(this.ESTIMATES_DIR, params.city);
    const fullPath = path.resolve(cityFolder, params.filename);
    const dir = path.dirname(fullPath);

    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf8');
      return true;
    } catch {
      return false;
    }
  }
}
