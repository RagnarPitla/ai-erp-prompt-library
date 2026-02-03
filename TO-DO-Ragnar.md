# Azure Static Web Apps Deployment Guide

## ✅ Setup Complete

The following files have been created for your project:

- `swa-cli.config.json` - SWA CLI configuration (auto-detected Vite settings)
- `.github/workflows/azure-static-web-apps.yml` - GitHub Actions workflow for CI/CD

---

## 🚀 Steps to Deploy

### Step 1: Create the Static Web App in Azure Portal

1. Go to [Azure Portal](https://portal.azure.com)
2. Click **"Create a resource"**
3. Search for **"Static Web App"** and select it
4. Click **"Create"**
5. Fill in the details:
   - **Subscription**: Select your Azure subscription
   - **Resource Group**: Create new or select existing
   - **Name**: `agent-ai-builder` (or your preferred name)
   - **Region**: Choose the closest region to you
   - **Deployment source**: Select **"Other"**
6. Click **"Review + Create"** then **"Create"**
7. Once created, go to the resource

### Step 2: Get the Deployment Token

1. In your Static Web App resource, go to **Settings → Manage deployment token**
2. Click **"Copy"** to copy the deployment token
3. Keep this token safe - you'll need it in the next step

### Step 3: Add the Secret to GitHub

1. Go to your GitHub repository
2. Navigate to **Settings → Secrets and variables → Actions**
3. Click **"New repository secret"**
4. Fill in:
   - **Name**: `AZURE_STATIC_WEB_APPS_API_TOKEN`
   - **Secret**: Paste the deployment token from Step 2
5. Click **"Add secret"**

### Step 4: Push and Deploy

Run these commands in your terminal:

```bash
git add .
git commit -m "Add Azure Static Web Apps deployment"
git push origin main
```

The GitHub Actions workflow will automatically:

- Build your Vite React app
- Deploy it to Azure Static Web Apps

### Step 5: View Your Deployed App

1. Go back to your Static Web App in Azure Portal
2. Find the **URL** on the overview page (e.g., `https://your-app-name.azurestaticapps.net`)
3. Click it to see your live app! 🎉

---

## 🧪 Local Testing (Optional)

Before deploying, you can test locally with the SWA emulator:

```bash
# Build the app
swa build

# Run locally with SWA emulator
swa start
```

---

## 📝 Notes

- Every push to the `main` branch will trigger an automatic deployment
- Pull requests will create preview environments automatically
- The workflow handles both deployment and cleanup of PR environments

## Change site visibility

When a site is ready to go live, set the site visibility to public. Change the site visibility back to private anytime so only the makers of the site and selected users have access.

When you change the site visibility, the website restarts. It can take a few minutes to reflect the change.

1. Sign in to [Power Pages](https://make.powerpages.microsoft.com/) and edit your site.
2. In the left panel, select **Security** .
3. Under **Manage** , select **Site visibility** .
4. On the **This site is** card, select **Public** or **Private** .

[](https://learn.microsoft.com/en-us/power-pages/security/site-visibility?tabs=new#grant-access-to-a-private-site)## Grant access to a private site

If your site is private, use the site visibility page to grant access to up to 50 organization users. Users with the [System administrator role](https://learn.microsoft.com/en-us/power-platform/admin/security-roles-privileges) in your site's environment already have permissions to view the site by default, so you don't need to grant them access.

1. Sign in to [Power Pages](https://make.powerpages.microsoft.com/) and edit your site.
2. In the left side panel, select **Security** .
3. In the **Manage** section, select **Site visibility** .
4. In the **Grant site access** card, enter the names or email addresses of the users you want to grant access to.
5. Select **Share** .

---

## 🔗 Useful Links

- [Azure Static Web Apps Documentation](https://docs.microsoft.com/azure/static-web-apps/)
- [SWA CLI Documentation](https://azure.github.io/static-web-apps-cli/)
- [GitHub Actions for SWA](https://github.com/Azure/static-web-apps-deploy)
