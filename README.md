# OROVA AI

Orova AI is an innovative frontend project designed to integrate artificial intelligence into web applications. This project aims to provide users with intelligent, responsive, and interactive features powered by AI technologies. Orova AI focuses on enhancing user experience by leveraging cutting-edge AI tools and frameworks, making it a versatile solution for modern web development needs.

## Features
- **AI-Powered Interactions**: Orova AI incorporates artificial intelligence to deliver smarter and more intuitive user interactions.
- **Customizable Frontend**: The project is designed with flexibility in mind, allowing developers to tailor the UI/UX to specific requirements.
- **Scalable Architecture**: Built to handle growth, Orova AI ensures seamless performance even as user demands increase.
- **Modern Technologies**: Utilizes the latest frontend frameworks and libraries to ensure compatibility and performance.

## Use Cases
- Intelligent chatbots and virtual assistants.
- Personalized user experiences based on AI-driven insights.
- Dynamic content generation and recommendation systems.
- Enhanced accessibility features powered by AI.

## Getting Started
To get started with Orova AI, follow the setup instructions provided in the repository. Ensure you have the necessary dependencies installed and configured before running the project.

## Contribution
Contributions to Orova AI are welcome! Feel free to submit issues, feature requests, or pull requests to help improve the project.

## License
This project is licensed under the [appropriate license]. Please refer to the LICENSE file for more details.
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
  ## About the Project

  Orova AI Landing Page is a modern, responsive web application built using Next.js 16. It serves as the front-facing interface for Orova AI, designed to reflect the aesthetics and functionality outlined in the Figma design file (Landing page / Desktop). The project emphasizes clean design, performance, and maintainability.

  ### Features

  - **Next.js Framework**: Utilizes the latest features of Next.js 16 for server-side rendering and static site generation.
  - **Design System Integration**: Implements design tokens from the Figma design system as CSS variables for consistent styling.
  - **Interactive Components**: Modular and reusable components for interactive elements.
  - **Demo Command Console**: A simulated console with sample figures for demonstration purposes.
  - **Developer Contact Form**: A functional form that integrates with a webhook for forwarding messages.

  ### Getting Started

  To run the project locally:

  ```bash
  npm install
  npm run dev
  ```

  ### Project Structure

  - `app/page.tsx`: Contains the main page sections.
  - `components/`: Houses interactive and reusable components.
  - `app/globals.css`: Includes global styles and design tokens.
  - `public/`: Stores images and icons exported from Figma.
  - `lib/commands.ts`: Contains the logic for the demo command console.
  - `.env.example`: Provides an example environment configuration for setting up the contact form webhook.

  ### Contact Form Behavior

  The developer contact form posts to `/api/contact`, which forwards messages to the `CONTACT_WEBHOOK_URL`. If the webhook URL is not configured, the form will notify the user that the message was not sent.

  ### Technical Note

  This project uses TypeScript for type safety and improved developer experience. Ensure you have TypeScript installed and properly configured in your development environment.

## Deploying to Cloudflare Pages

The site is a static export (`output: "export"` in `next.config.ts`). `npm run build` writes it to `out/`.
The contact form's server code is a Pages Function in `functions/api/contact.ts`, which Pages deploys
automatically at `/api/contact`.

### Pages project settings

In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**, then set:

- **Framework preset:** None
- **Build command:** `npm run build`
- **Build output directory:** `out`
- **Root directory:** leave empty (this `package.json` is at the repo root)

### Contact form secret

Add `CONTACT_WEBHOOK_URL` as a secret in **your Pages project → Settings → Variables and Secrets**
(Production), then redeploy. Until it is set, the form tells visitors their message didn't send.

### Local commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server. The contact form can't send here, because `/api/contact` only exists on Pages. |
| `npm run build` | Builds the static site into `out/` |
| `npm run preview` | Builds, then serves `out/` with the Pages runtime on port 8788, including the contact function. Put `CONTACT_WEBHOOK_URL` in `.dev.vars` (see `.dev.vars.example`) to test sending. |
