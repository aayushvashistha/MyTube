
# React Firebase Video Platform Setup

This is a YouTube-style video sharing application built with React, TypeScript, Tailwind CSS, and Firebase.

## 1. Firebase Project Setup

1.  **Create a Firebase Project:**
    *   Go to the [Firebase Console](https://console.firebase.google.com/).
    *   Click "Add project" and follow the setup steps.

2.  **Create a Web App:**
    *   In your project's dashboard, click the Web icon (`</>`) to add a new web app.
    *   Register your app. You will be given a `firebaseConfig` object. **Copy these credentials.**

3.  **Enable Firebase Services:**
    *   **Authentication:**
        *   Go to "Authentication" in the left panel.
        *   Click "Get started".
        *   Under the "Sign-in method" tab, enable "Email/Password".
    *   **Firestore Database:**
        *   Go to "Firestore Database".
        *   Click "Create database".
        *   Start in **test mode** for initial development. You can secure it with the provided rules later.
        *   Choose a location for your database.
    *   **Storage:**
        *   Go to "Storage".
        *   Click "Get started".
        *   Follow the prompts, using the default security rules for now.

## 2. Local Project Setup

1.  **Clone/Download the Code:**
    *   Place the provided code files into a new project directory.

2.  **Install Dependencies:**
    *   Open a terminal in your project directory and run:
        ```bash
        npm install react react-dom react-router-dom firebase uuid
        npm install --save-dev @types/react @types/react-dom @types/uuid typescript
        ```
    *   This project uses Tailwind CSS, which is loaded via a CDN link in `index.html`, so no local installation is required for it.

3.  **Create Environment File:**
    *   In the root of your project, create a new file named `.env.local`.
    *   Add the `firebaseConfig` credentials you copied earlier. The keys **must** be prefixed with `VITE_`.

    ```
    # .env.local

    VITE_FIREBASE_API_KEY="your-api-key"
    VITE_FIREBASE_AUTH_DOMAIN="your-auth-domain"
    VITE_FIREBASE_PROJECT_ID="your-project-id"
    VITE_FIREBASE_STORAGE_BUCKET="your-storage-bucket"
    VITE_FIREBASE_MESSAGING_SENDER_ID="your-messaging-sender-id"
    VITE_FIREBASE_APP_ID="your-app-id"
    ```

## 3. Deploy Firebase Security Rules

1.  **Firestore Rules:**
    *   Go to "Firestore Database" -> "Rules" tab in the Firebase Console.
    *   Copy the content from `firestore.rules` and paste it into the editor.
    *   Click "Publish".

2.  **Storage Rules:**
    *   Go to "Storage" -> "Rules" tab in the Firebase Console.
    *   Copy the content from `storage.rules` and paste it into the editor.
    *   Click "Publish".

## 4. Run the Application

*   Start the development server:
    ```bash
    npm run dev  # (for Vite)
    # or
    npm start # (for Create React App)
    ```
*   Open your browser to `http://localhost:5173` (or the address provided in your terminal).

You should now be able to register an account, upload videos, and use the application.
