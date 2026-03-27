import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BlobServiceClient } from '@azure/storage-blob';
import { DefaultAzureCredential } from '@azure/identity';
function sanitizeFileName(value) {
    return value.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-');
}
export class AzureBlobMediaStorage {
    accountName;
    containerName;
    containerPromise = null;
    constructor(accountName, containerName) {
        this.accountName = accountName;
        this.containerName = containerName;
    }
    async getContainerClient() {
        if (!this.containerPromise) {
            const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING?.trim();
            const blobServiceClient = connectionString
                ? BlobServiceClient.fromConnectionString(connectionString)
                : new BlobServiceClient(`https://${this.accountName}.blob.core.windows.net`, new DefaultAzureCredential());
            this.containerPromise = (async () => {
                const container = blobServiceClient.getContainerClient(this.containerName);
                await container.createIfNotExists({ access: 'blob' });
                return container;
            })();
        }
        return this.containerPromise;
    }
    async upload(input) {
        const container = await this.getContainerClient();
        const stampedName = `${input.kind}/site-assets/${Date.now()}-${sanitizeFileName(input.fileName)}`;
        const blobClient = container.getBlockBlobClient(stampedName);
        await blobClient.uploadData(input.bytes, {
            blobHTTPHeaders: {
                blobContentType: input.contentType || 'application/octet-stream',
            },
        });
        return {
            url: blobClient.url,
            fileName: stampedName,
        };
    }
}
export class LocalMediaStorage {
    rootDir;
    constructor(rootDir = path.resolve('storage/uploads')) {
        this.rootDir = rootDir;
    }
    async upload(input) {
        const dir = path.join(this.rootDir, input.kind, 'site-assets');
        await mkdir(dir, { recursive: true });
        const fileName = `${Date.now()}-${sanitizeFileName(input.fileName)}`;
        const absolutePath = path.join(dir, fileName);
        await writeFile(absolutePath, input.bytes);
        return {
            url: `/uploads/${input.kind}/site-assets/${fileName}`,
            fileName: `${input.kind}/site-assets/${fileName}`,
        };
    }
}
