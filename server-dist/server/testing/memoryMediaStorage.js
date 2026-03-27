import { randomUUID } from 'node:crypto';
export function createMemoryMediaStorage() {
    const uploads = new Map();
    return {
        async upload(input) {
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
