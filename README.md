# Orova AI landing page

Next.js 16 build of the landing page in the Orova AI Figma file (Landing page / Desktop).

```bash
npm install
npm run dev
```

- `app/page.tsx` holds the page sections; interactive parts live in `components/`.
- Design tokens from the Figma design system are CSS variables at the top of `app/globals.css`.
- Images and icons in `public/` are exported from Figma.
- The command console is a demo with sample figures (`lib/commands.ts`). No funds move.
- The developer contact form posts to `/api/contact`, which forwards to `CONTACT_WEBHOOK_URL`
  (see `.env.example`). Until that is set, the form tells the visitor it didn't send.
