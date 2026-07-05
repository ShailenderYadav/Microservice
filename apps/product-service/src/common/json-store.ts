import { promises as fs } from 'fs';
import { dirname } from 'path';

export class JsonStore<T extends { id: string }> {
  constructor(private readonly filePath: string) {}

  async findAll(): Promise<T[]> {
    await this.ensureFile();
    const content = await fs.readFile(this.filePath, 'utf8');
    return JSON.parse(content) as T[];
  }

  async saveAll(records: T[]): Promise<void> {
    await this.ensureFile();
    await fs.writeFile(this.filePath, JSON.stringify(records, null, 2));
  }

  private async ensureFile(): Promise<void> {
    await fs.mkdir(dirname(this.filePath), { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, '[]');
    }
  }
}
