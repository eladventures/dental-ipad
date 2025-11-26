# Intercom Setup Guide

## Configuration

To enable Intercom support chat in the mycure app, follow these steps:

### 1. Create a `.env` file

Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

### 2. Set your Intercom App ID

Edit the `.env` file and replace `your_intercom_app_id_here` with your actual Intercom App ID:

```env
VITE_APP_INTERCOM_APP_ID=your_actual_intercom_app_id
```

You can find your Intercom App ID in your Intercom settings:
1. Log in to your Intercom workspace
2. Go to Settings > Installation
3. Copy your App ID from the installation code snippet

### 3. Restart the development server

After updating the `.env` file, restart your development server for the changes to take effect:

```bash
nx serve mycure
```

## Features

Once configured, Intercom will:

- Automatically initialize when users sign in
- Track user information (ID, email, name, creation date)
- Clear user data on sign out
- Provide all standard Intercom features:
  - Live chat
  - Help articles
  - Product tours
  - Event tracking
  - Custom user attributes

## Troubleshooting

If you see the error "The App ID in your code snippet has not been set":
- Check that your `.env` file exists and contains the correct `VITE_APP_INTERCOM_APP_ID`
- Ensure the app ID is not the placeholder value `your_intercom_app_id_here`
- Verify the app ID matches what's shown in your Intercom settings
- Restart the development server after making changes

## Fallback to Desku

If Intercom is not configured (no app ID provided), the system will fall back to using Desku chat if configured with:
- `VITE_APP_DESKU_LC_ID`
- `VITE_APP_DESKU_LC_DC`