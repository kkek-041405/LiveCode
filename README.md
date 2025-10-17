This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

# LiveCode

This project is a Next.js app scaffolded for live collaborative coding using:

- Frontend: Monaco Editor (client-side React component)
- Styling: Tailwind CSS
- Database: Firebase Firestore
- Authentication: Firebase Auth (frontend helper)
- Real-time collaboration: Socket.IO

Quick start

1. Copy `.env.example` to `.env.local` and set your Firebase + socket values.

```powershell
npm install
```

2. Start development (runs Next.js and the Socket.IO server):

```powershell
npm run dev
```

3. Open http://localhost:3000/editor to try the editor.

Notes

- The Socket.IO server is at `server/socket-server.ts` and runs on port 4000 by default.
- Firebase helper is in `src/lib/firebase.ts` for client-side Auth and Firestore usage.
- Monaco Editor component is `src/components/MonacoEditor.tsx` (client-only).

Next steps I can do for you (pick any):

- Run npm install and start the dev servers here in the workspace.
- Add Firestore-backed syncing for documents and example auth UI.
- Add unit tests and TypeScript types for the server and client.
