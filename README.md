# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Environment

Set these variables for the staffing site integrations:

- `VITE_API_BASE_URL`: frontend API base URL.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `ADMIN_TOKEN_SECRET`: backend admin auth configuration.
- `CORS_ALLOWED_ORIGINS`: optional comma-separated list of additional allowed origins for the backend.
- `PUBLIC_BASE_URL`: optional backend public base URL override for absolute upload links.
- `VITE_WHATSAPP_NUMBER`: WhatsApp destination number in digits with country code, for example `919876543210`.
- `VITE_WHATSAPP_DISPLAY_NUMBER`: optional formatted label shown in the UI.
- `VITE_WHATSAPP_DEFAULT_MESSAGE`: optional default prefilled WhatsApp message.

## Vercel Deployment

- The app can now run as a single Vercel project with the frontend and backend under the same domain.
- Use `.env.vercel.example` as the source for your Vercel environment variables and set `VITE_API_BASE_URL=/api`.
- `vercel.json` is configured to preserve Vercel API routes and still fall back to `index.html` for client-side routing.
- The current backend uses JSON files and uploaded files on the local filesystem. On Vercel, those are stored under `/tmp`, which is writable but not durable across cold starts or deployments.
- For production persistence, move the store and uploaded resumes to a real database and object storage service.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
