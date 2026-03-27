import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApp } from './app';
import type { CmsStore, MediaStorage } from './contracts';
import { createInMemoryCmsStore } from './testing/inMemoryCmsStore';
import { AzureBlobMediaStorage, LocalMediaStorage } from './azureBlobMediaStorage';
import { createPostgresCmsStore } from './postgresCmsStore';
import { initializeTelemetry } from './telemetry';

function readIndexHtmlTemplate() {
  const distPath = path.resolve('dist/index.html');
  if (existsSync(distPath)) {
    return readFileSync(distPath, 'utf8');
  }
  return readFileSync(path.resolve('index.html'), 'utf8');
}

function createStore(): CmsStore {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.warn('DATABASE_URL is not set. Falling back to in-memory CMS store.');
    return createInMemoryCmsStore();
  }
  return createPostgresCmsStore(databaseUrl);
}

function createMediaStorage(): MediaStorage {
  const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME?.trim();
  const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME?.trim();

  if (accountName && containerName) {
    return new AzureBlobMediaStorage(accountName, containerName);
  }

  console.warn(
    'Azure Blob configuration is incomplete. Falling back to local media storage under storage/uploads.',
  );
  return new LocalMediaStorage();
}

initializeTelemetry();

const port = Number(process.env.PORT || 3000);
const appBaseUrl = process.env.APP_BASE_URL?.trim() || `http://localhost:${port}`;
const cmsApp = createApp({
  store: createStore(),
  mediaStorage: createMediaStorage(),
  indexHtmlTemplate: readIndexHtmlTemplate(),
  appBaseUrl,
  sessionCookieSecret: process.env.SESSION_COOKIE_SECRET?.trim(),
});

const app = new Hono();

app.use(
  '/uploads/*',
  serveStatic({
    root: '.',
    rewriteRequestPath: (requestPath) => `storage${requestPath}`,
  }),
);

app.use(
  '*',
  serveStatic({
    root: './dist',
    onNotFound: async (_path, _c) => {},
  }),
);

app.route('/', cmsApp);

serve({
  fetch: app.fetch,
  port,
});

console.log(`CMS server listening on ${appBaseUrl}`);
