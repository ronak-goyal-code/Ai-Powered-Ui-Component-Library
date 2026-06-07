# AI-Powered Component Library & UI Generation System

This is a complete production-grade application that converts natural language UI requirements into production-ready React TypeScript components while enforcing a predefined design system.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Shadcn UI, React Query, React Router, Monaco Editor.
- **Backend:** Node.js, Express, TypeScript, Zod, Prisma (PostgreSQL).
- **LLM:** Gemini API.

## Features

- **Prompt to UI:** Describe a component, and it generates the JSON schema and the corresponding React TypeScript code.
- **Design System Enforcement:** Uses a strict set of Tailwind classes ensuring consistent colors, spacing, and typography.
- **Live Preview:** Safely renders generated React TSX components dynamically inside an iframe using Babel standalone.
- **Component Library:** Saves all generated components in a PostgreSQL database for later reuse.

## Setup Instructions

### Prerequisites

- Node.js (v18+)
- PostgreSQL installed and running
- Gemini API Key

### 1. Database Setup

Ensure PostgreSQL is running. Create a database named \`ui_generator\`.

### 2. Backend Setup

1. Navigate to the backend directory:
   \`\`\`bash
   cd backend
   \`\`\`
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Create a \`.env\` file based on \`.env.example\` and fill in your details:
   \`\`\`env
   PORT=3001
   DATABASE_URL="postgresql://<username>:<password>@localhost:5432/ui_generator?schema=public"
   GEMINI_API_KEY="your_actual_gemini_api_key_here"
   \`\`\`
4. Run Prisma migrations to set up the database schema:
   \`\`\`bash
   npx prisma migrate dev --name init
   \`\`\`
5. Start the backend development server:
   \`\`\`bash
   npm run dev
   \`\`\`

### 3. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   \`\`\`bash
   cd frontend
   \`\`\`
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Start the frontend development server:
   \`\`\`bash
   npm run dev
   \`\`\`

## Usage

1. Open \`http://localhost:3000\` in your browser.
2. Navigate to **Generate** and describe a UI component (e.g., "Create a pricing card with plan name, price and CTA button").
3. Wait for the generation to complete. You will be redirected to the **Playground** where you can view the live preview and the generated React code.
4. Visit the **Library** to see previously generated components.
