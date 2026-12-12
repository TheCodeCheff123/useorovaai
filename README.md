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

## Deploying to Cloudflare Workers

The site runs on Cloudflare Workers through the [OpenNext adapter](https://opennext.js.org/cloudflare),
so the contact form's `/api/contact` route keeps working. Config lives in `wrangler.jsonc` and
`open-next.config.ts`. The build output is `.open-next/` (the Worker is `.open-next/worker.js`, static
files are `.open-next/assets`); you never set it by hand.

| Command | What it does |
| --- | --- |
| `npm run dev` | Normal Next.js dev server |
| `npm run preview` | Builds for Cloudflare and runs it locally in the Workers runtime (port 8787) |
| `npm run deploy` | Builds and deploys to Cloudflare (run `npx wrangler login` once first) |

### Deploy from GitHub (Workers Builds)

In the Cloudflare dashboard: **Workers & Pages → Create → Import a repository**, then set:

- **Root directory:** the folder that holds this `package.json` (for example `orova-ai`) if it isn't the repo root
- **Build command:** `npx @opennextjs/cloudflare build`
- **Deploy command:** `npx @opennextjs/cloudflare deploy`

The Worker name in the dashboard must match `"name"` in `wrangler.jsonc` (`orova-ai`).

### Contact form secret

Set `CONTACT_WEBHOOK_URL` as a secret in **your Worker → Settings → Variables and Secrets**, or run:

```bash
npx wrangler secret put CONTACT_WEBHOOK_URL
```

For local `npm run preview`, put it in `.dev.vars` (gitignored; see `.dev.vars.example`).
