import { randomUUID } from 'node:crypto';
import type { MediaStorage, UploadRequest, UploadResult } from '../contracts';

export function createMemoryMediaStorage(): MediaStorage {
  const uploads = new Map<string, Uint8Array>();

  return {
    async upload(input: UploadRequest): Promise<UploadResult> {
      const ext = input.fileName.includes('.') ? input.fileName.split('.').pop() : 'bin';
      const fileName = `${input.kind}-${randomUUID()}.${ext}`;
      uploads.set(fileName, input.bytes);
      return {
        url: `https://example.com/uploads/${fileName}`,
        fileName,
      };
    },
  };
}
