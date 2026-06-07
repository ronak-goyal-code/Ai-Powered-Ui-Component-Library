# AI-Powered Component Library & UI Generation System

An AI-powered platform that converts natural language UI requirements into production-ready React TypeScript components while enforcing a predefined design system. The system generates structured UI schemas, creates reusable React code, provides a live preview environment, and stores components for future reuse.

---

## Features

### Natural Language to UI

Describe a component in plain English and generate:

* Structured JSON UI schema
* React TypeScript component code
* Live rendered preview

### Design System Enforcement

Generated components follow a predefined design system:

* Tailwind CSS utility classes
* Consistent spacing and typography
* Standardized color palette
* Shadcn UI component usage

### Live Preview Environment

* Dynamic TSX rendering inside a sandboxed iframe
* Babel Standalone based compilation
* Instant preview of generated components
* Safe execution environment

### Component Library

* Save generated components to PostgreSQL
* Search and reuse previously generated components
* Maintain a growing internal component library

### AI-Powered Generation

* Converts user requirements into structured UI schemas
* Generates React + TypeScript code
* Produces reusable and editable components

---

## Architecture

```text
User Prompt
     │
     ▼
Backend API
     │
     ▼
LLM (Gemini)
     │
     ├── JSON Schema Generation
     │
     └── React TSX Generation
     │
     ▼
PostgreSQL Storage
     │
     ▼
Frontend Playground
     ├── Live Preview
     └── Code Editor
```

---

## Tech Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* Shadcn UI
* React Query
* React Router
* Monaco Editor

### Backend

* Node.js
* Express.js
* TypeScript
* Prisma ORM
* PostgreSQL
* Zod

### AI Layer

* Groq API

---

## Prerequisites

* Node.js v18+
* PostgreSQL
* Groq API Key

---

## Environment Variables

### Backend (.env)

```env
PORT=3001

DATABASE_URL="postgresql://username:password@localhost:5432/ui_generator?schema=public"

Groq_API_KEY="your_groq_api_key"
```

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd project
```

### Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE ui_generator;
```

### Backend Setup

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run dev
```

Backend runs on:

```text
http://localhost:3001
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```text
http://localhost:3000
```

---

## Usage

### Generate Component

Example prompt:

```text
Create a pricing card with plan name, price, features list and CTA button.
```

The system will:

1. Generate a JSON schema
2. Generate React TypeScript code
3. Render a live preview
4. Save the component to the library

### Playground

* View generated component
* Inspect generated code
* Test live rendering

### Library

* Browse saved components
* Reuse previous generations
* Manage component history

---

## Database Schema

Main entity:

```text
Component
├── id
├── prompt
├── schema
├── generatedCode
├── createdAt
└── updatedAt
```


