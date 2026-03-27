# Azure Setup Guide

This guide explains how to provision and configure the Azure services required for this app.

The app is designed to run as:

- One **Azure App Service** Linux Web App serving both the React frontend and the Node backend
- One **Azure Database for PostgreSQL Flexible Server** for CMS data and admin accounts
- One **Azure Storage Account** with Blob Storage for uploads
- One **Azure Key Vault** for secrets
- One **Application Insights** resource for telemetry

This repo no longer depends on Supabase or Cloudflare for runtime behavior.

## 1. Architecture

Use this target layout:

| Service | Purpose | Required |
| --- | --- | --- |
| Azure App Service Plan | Compute plan for the web app | Yes |
| Azure App Service (Linux Web App) | Hosts the Node server and built frontend | Yes |
| Azure Database for PostgreSQL Flexible Server | Stores admin users, sessions, content, settings, and pages | Yes |
| Azure Storage Account | Stores uploaded media in Blob Storage | Yes |
| Blob Container | Holds uploaded files | Yes |
| Azure Key Vault | Stores secrets like `DATABASE_URL` and `SESSION_COOKIE_SECRET` | Strongly recommended |
| Application Insights | Collects telemetry and errors | Strongly recommended |
| Managed Identity on the Web App | Lets the app access Key Vault and Blob Storage securely | Strongly recommended |

Important design note:

- This app should stay on **App Service**, not Azure Static Web Apps, because the Node server is responsible for:
  - same-origin `/api/*`
  - cookie-backed auth
  - dynamic Open Graph/Twitter metadata for public URLs

## 2. What This App Expects

The runtime entrypoint is:

- [server/index.ts](/mnt/c/App/Web-CMS/server/index.ts)

The app reads these environment variables:

- `DATABASE_URL`
- `AZURE_STORAGE_ACCOUNT_NAME`
- `AZURE_STORAGE_CONTAINER_NAME`
- `SESSION_COOKIE_SECRET`
- `APP_BASE_URL`
- `APPLICATIONINSIGHTS_CONNECTION_STRING`

Optional:

- `AZURE_STORAGE_CONNECTION_STRING`

Notes:

- If `DATABASE_URL` is missing, the app falls back to an in-memory store. Do not use that in production.
- If Blob settings are incomplete, uploads fall back to local disk under `storage/uploads`. Do not rely on that in production.
- If `AZURE_STORAGE_CONNECTION_STRING` is not set, the app uses **managed identity** for Blob access.

## 3. Prerequisites

Before starting:

- An Azure subscription
- Permission to create resource groups, App Service, PostgreSQL, Storage, Key Vault, and role assignments
- A GitHub repo or another deployment source for this codebase
- A custom domain ready if you plan to use one

Recommended local prerequisites:

- Upgrade your local Node version to a current LTS. Azure App Service for Linux supports current Node runtimes, and this repo is better aligned with Node 20+ than Node 18.

## 4. Recommended Naming

Pick one short environment prefix and use it consistently.

Example:

- Resource group: `rg-webcms-prod`
- App Service plan: `asp-webcms-prod`
- Web app: `app-webcms-prod`
- PostgreSQL server: `psql-webcms-prod`
- Database: `webcms`
- Storage account: `stwebcmsprod`
- Blob container: `site-assets`
- Key Vault: `kv-webcms-prod`
- Application Insights: `appi-webcms-prod`

## 5. Create the Resource Group

Azure Portal:

1. Open **Resource groups**
2. Select **Create**
3. Choose subscription
4. Set the resource group name
5. Choose the Azure region
6. Create

Azure CLI:

```bash
az group create \
  --name rg-webcms-prod \
  --location westeurope
```

## 6. Create PostgreSQL Flexible Server

Portal steps:

1. Open **Azure Database for PostgreSQL flexible servers**
2. Select **Create**
3. Choose:
   - subscription
   - resource group
   - server name
   - region
   - PostgreSQL version
   - workload type
4. Create an admin username and password
5. Create a database named `webcms`
6. Networking:
   - simplest setup: public access with firewall rules
   - better setup later: private access with VNet integration
7. Review and create

Initial recommendation:

- Start with public access plus firewall rules if you want the fastest path to a working deployment.
- Restrict network access later once the app is stable.

Connection string format:

```text
postgresql://<user>:<password>@<server>.postgres.database.azure.com:5432/webcms?sslmode=require
```

Example:

```text
postgresql://cmsadmin:YOUR_PASSWORD@psql-webcms-prod.postgres.database.azure.com:5432/webcms?sslmode=require
```

Notes for this app:

- [server/postgresCmsStore.ts](/mnt/c/App/Web-CMS/server/postgresCmsStore.ts) creates the required tables automatically on first boot.
- You do not need a separate migration step for the initial deployment.

Docs:

- PostgreSQL Flexible Server quickstart: https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/quickstart-create-server
- Firewall guidance: https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-firewall-rules

## 7. Create the Storage Account and Blob Container

Portal steps:

1. Open **Storage accounts**
2. Select **Create**
3. Choose:
   - subscription
   - resource group
   - storage account name
   - region
   - standard performance
   - LRS unless you need higher redundancy
4. Create the account
5. Open the storage account
6. Go to **Containers**
7. Create a container named `site-assets`

Container access:

- Do not make the container wide-open unless you explicitly want anonymous public blobs.
- The current app uploads through the backend and returns direct blob URLs.
- If you keep the container private, you will need to adjust delivery strategy later.
- For the current code path, the simplest production setup is to allow blob-level public access or to front blob URLs differently.

Practical recommendation for this repo as-is:

- Use a dedicated container for site assets and allow the app to upload there.
- If you want the returned Blob URLs to be directly browser-viewable without extra code changes, configure blob access accordingly.

Docs:

- Blob quickstart (portal): https://learn.microsoft.com/en-us/azure/storage/blobs/storage-quickstart-blobs-portal

## 8. Create Key Vault

Portal steps:

1. Open **Key Vaults**
2. Select **Create**
3. Choose:
   - subscription
   - resource group
   - vault name
   - region
   - pricing tier
4. Create

Add these secrets:

- `DATABASE-URL`
- `SESSION-COOKIE-SECRET`
- `APPLICATIONINSIGHTS-CONNECTION-STRING`

Optional:

- `AZURE-STORAGE-CONNECTION-STRING`

Generate a strong session secret, for example:

```bash
openssl rand -base64 48
```

Docs:

- Key Vault references in App Service: https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references

## 9. Create Application Insights

Portal steps:

1. Open **Application Insights**
2. Select **Create**
3. Choose:
   - resource group
   - name
   - region
   - workspace-based mode
4. Create
5. Copy the **connection string**
6. Store it in Key Vault as `APPLICATIONINSIGHTS-CONNECTION-STRING`

Docs:

- Application Insights resource creation: https://learn.microsoft.com/en-us/azure/azure-monitor/app/create-workspace-resource

## 10. Create the App Service Plan and Web App

Portal steps:

1. Open **App Services**
2. Select **Create**
3. Choose:
   - resource group
   - web app name
   - publish: **Code**
   - runtime stack: **Node**
   - operating system: **Linux**
   - region
4. Create or attach an App Service Plan

Runtime recommendation:

- Use a current supported Node runtime on App Service Linux.
- Prefer a current LTS runtime rather than Node 18.

After creation:

1. Open the Web App
2. Go to **Configuration**
3. Set the startup command to:

```text
npm start
```

4. Under **General settings**, confirm the selected Node stack/runtime version

Docs:

- Configure Node.js on App Service: https://learn.microsoft.com/en-us/azure/app-service/configure-language-nodejs
- App settings and startup command: https://learn.microsoft.com/en-us/azure/app-service/configure-common

## 11. Enable Managed Identity on the Web App

Portal steps:

1. Open the Web App
2. Go to **Identity**
3. Enable **System assigned**
4. Save

This identity will be used for:

- reading secrets from Key Vault
- authenticating to Blob Storage if you do not use a storage connection string

Docs:

- Managed identity overview for App Service: https://learn.microsoft.com/en-us/azure/app-service/overview-managed-identity

## 12. Grant Access to Key Vault

If your Key Vault uses Azure RBAC:

1. Open the Key Vault
2. Go to **Access control (IAM)**
3. Add role assignment
4. Assign **Key Vault Secrets User**
5. Scope it to the Web App managed identity

If your Key Vault uses access policies instead:

1. Open **Access policies**
2. Add the Web App identity
3. Grant **Get** on secrets

Then configure App Service settings using Key Vault references.

Example App Service setting values:

```text
DATABASE_URL=@Microsoft.KeyVault(SecretUri=https://kv-webcms-prod.vault.azure.net/secrets/DATABASE-URL/<version>)
SESSION_COOKIE_SECRET=@Microsoft.KeyVault(SecretUri=https://kv-webcms-prod.vault.azure.net/secrets/SESSION-COOKIE-SECRET/<version>)
APPLICATIONINSIGHTS_CONNECTION_STRING=@Microsoft.KeyVault(SecretUri=https://kv-webcms-prod.vault.azure.net/secrets/APPLICATIONINSIGHTS-CONNECTION-STRING/<version>)
```

You can omit the secret version if you want automatic rotation to pick up the latest version.

Docs:

- Key Vault references: https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references

## 13. Grant Access to Blob Storage

If you want the app to use managed identity for Blob access:

1. Open the storage account
2. Go to **Access control (IAM)**
3. Add role assignment
4. Assign **Storage Blob Data Contributor**
5. Scope it to:
   - the storage account, or
   - the target container
6. Choose the Web App managed identity

Then set these App Service settings:

- `AZURE_STORAGE_ACCOUNT_NAME`
- `AZURE_STORAGE_CONTAINER_NAME`

Do not set `AZURE_STORAGE_CONNECTION_STRING` if you want the code to use managed identity.

Current code path:

- [server/azureBlobMediaStorage.ts](/mnt/c/App/Web-CMS/server/azureBlobMediaStorage.ts)

If you prefer to use a storage connection string instead:

1. Get the connection string from the storage account
2. Store it in Key Vault
3. Add `AZURE_STORAGE_CONNECTION_STRING` as an App Service setting

Managed identity is the better long-term setup.

Docs:

- Blob authorization with Microsoft Entra ID: https://learn.microsoft.com/en-us/azure/storage/blobs/authorize-access-azure-active-directory

## 14. Configure App Service Settings

In **App Service > Configuration > Application settings**, add:

| Setting | Example value |
| --- | --- |
| `APP_BASE_URL` | `https://www.example.com` |
| `DATABASE_URL` | Key Vault reference |
| `SESSION_COOKIE_SECRET` | Key Vault reference |
| `APPLICATIONINSIGHTS_CONNECTION_STRING` | Key Vault reference |
| `AZURE_STORAGE_ACCOUNT_NAME` | `stwebcmsprod` |
| `AZURE_STORAGE_CONTAINER_NAME` | `site-assets` |
| `SCM_DO_BUILD_DURING_DEPLOYMENT` | `true` |

Optional:

| Setting | When to use |
| --- | --- |
| `AZURE_STORAGE_CONNECTION_STRING` | Only if not using managed identity for Blob Storage |

Notes:

- `APP_BASE_URL` must match the real public URL. This is used for cookie and metadata generation.
- Mark secrets as slot settings if you later use deployment slots.

## 15. Deploy the App

### Option A: Deployment Center with GitHub

This is the easiest path.

1. Push this repo to GitHub
2. Open the Web App
3. Go to **Deployment Center**
4. Choose **GitHub**
5. Authorize Azure
6. Select the repo and branch
7. Save

Make sure:

- App Service builds the project
- `npm start` is the startup command
- `SCM_DO_BUILD_DURING_DEPLOYMENT=true` is set

### Option B: Zip Deploy

You can also deploy by zip package, but GitHub-based deployment is simpler for ongoing changes.

## 16. Post-Deploy Checks

After the first deployment:

1. Open the app root URL
2. Open:

```text
https://your-domain/api/health
```

Expected:

```json
{"status":"ok"}
```

3. Open:

```text
https://your-domain/setup
```

4. Create the first admin user
5. Log in at:

```text
https://your-domain/login
```

6. Open the admin pages and verify:

- article CRUD
- event CRUD
- media CRUD
- page builder save/publish
- settings save
- image upload

7. Test public page meta previews by opening page source for:

- `/`
- `/nyheter/<article-id>`
- `/kalender/<event-id>`

The `<title>` and OG tags should reflect the correct content.

## 17. Custom Domain and HTTPS

After the app is stable:

1. Add your custom domain in **App Service > Custom domains**
2. Bind HTTPS
3. Update `APP_BASE_URL` to the final public domain

Do not leave `APP_BASE_URL` on the default `azurewebsites.net` hostname if users will access the app through a custom domain.

## 18. Production Hardening

After you have a working deployment, tighten the platform:

- Move all secrets into Key Vault
- Use managed identity instead of storage connection strings
- Restrict PostgreSQL firewall rules
- Consider private networking for PostgreSQL and Key Vault
- Add daily backup/export policy checks
- Add deployment slots if you want safer releases
- Add Azure Front Door later if you want CDN and WAF

## 19. Troubleshooting

### The app boots but data is lost on restart

Cause:

- `DATABASE_URL` is missing, so the app used the in-memory store.

Fix:

- Set a real PostgreSQL `DATABASE_URL`
- Restart the Web App

### Uploads fail with authorization errors

Cause:

- The Web App identity does not have Blob permissions
- or Blob settings are incomplete

Fix:

- Confirm `AZURE_STORAGE_ACCOUNT_NAME`
- Confirm `AZURE_STORAGE_CONTAINER_NAME`
- Assign `Storage Blob Data Contributor`
- Restart the app

### Uploads go to local disk instead of Azure

Cause:

- Blob config is incomplete

Fix:

- Set Blob settings correctly
- or set `AZURE_STORAGE_CONNECTION_STRING`

### Login works but sessions do not persist

Cause:

- `SESSION_COOKIE_SECRET` is missing or changed unexpectedly
- `APP_BASE_URL` does not match the accessed host

Fix:

- Set a stable session secret
- Set `APP_BASE_URL` to the real domain

### The app starts but the site shows generic defaults

Cause:

- No CMS data exists yet

Fix:

- Complete `/setup`
- log in
- save site settings and page content from the admin area

## 20. Repo Files Relevant to Azure

These are the most important files for the Azure deployment:

- [package.json](/mnt/c/App/Web-CMS/package.json)
- [vite.config.ts](/mnt/c/App/Web-CMS/vite.config.ts)
- [server/index.ts](/mnt/c/App/Web-CMS/server/index.ts)
- [server/app.ts](/mnt/c/App/Web-CMS/server/app.ts)
- [server/postgresCmsStore.ts](/mnt/c/App/Web-CMS/server/postgresCmsStore.ts)
- [server/azureBlobMediaStorage.ts](/mnt/c/App/Web-CMS/server/azureBlobMediaStorage.ts)
- [server/telemetry.ts](/mnt/c/App/Web-CMS/server/telemetry.ts)

## 21. Suggested First Production Rollout

Recommended order:

1. Create all Azure resources
2. Configure PostgreSQL
3. Configure Blob Storage
4. Enable managed identity
5. Configure Key Vault and secret references
6. Configure Web App settings
7. Connect GitHub deployment
8. Deploy
9. Verify `/api/health`
10. Create first admin at `/setup`
11. Smoke test admin and public site
12. Add custom domain
13. Update `APP_BASE_URL`

## 22. Sources

Official Microsoft Learn sources used for this guide:

- App Service Node.js configuration: https://learn.microsoft.com/en-us/azure/app-service/configure-language-nodejs
- App Service common configuration: https://learn.microsoft.com/en-us/azure/app-service/configure-common
- App Service managed identity: https://learn.microsoft.com/en-us/azure/app-service/overview-managed-identity
- App Service Key Vault references: https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references
- PostgreSQL Flexible Server quickstart: https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/quickstart-create-server
- PostgreSQL firewall rules: https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-firewall-rules
- Blob Storage quickstart: https://learn.microsoft.com/en-us/azure/storage/blobs/storage-quickstart-blobs-portal
- Blob authorization with Microsoft Entra ID: https://learn.microsoft.com/en-us/azure/storage/blobs/authorize-access-azure-active-directory
- Application Insights resource creation: https://learn.microsoft.com/en-us/azure/azure-monitor/app/create-workspace-resource
