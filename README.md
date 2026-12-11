# Event Management & Registration Platform

A MERN application for organizations to create and publish free events, collect registrations, and manage participants.

## Stack
- React + Vite, React Router, Axios, Lucide React
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication and bcryptjs password hashing

## Features implemented
- Organization signup, login and logout
- Organization-scoped event access enforced by authenticated server routes
- Dashboard summary and event listing
- Create/edit events with event details, page sections, custom registration fields and free ticket categories
- Publish/unpublish events with a readable public slug
- Public event page and participant registration
- Required-field and basic email validation
- Capacity checks and registration closing after capacity is reached
- Participant list, search and CSV export

## Not implemented yet
Email delivery, QR tickets, drag-and-drop page builder, multiple themes/templates, file uploads, platform-owner admin panel, automated tests and deployment. These are intentionally listed rather than represented as complete.

## Requirements
Node.js 18+ and MongoDB (local or Atlas).

## Setup
1. Create a MongoDB database and copy its connection string.
2. In `server`, copy `.env.example` to `.env` and set `MONGODB_URI` and `JWT_SECRET`.
3. Install dependencies from the root:
   ```bash
   npm install
   npm run install:all
   ```
4. Start both applications:
   ```bash
   npm run dev
   ```
5. Frontend: http://localhost:5173
6. Backend health check: http://localhost:5000/api/health

## Environment
See `server/.env.example`. Never commit `.env`.

## Data model
- Organization: organization profile and password hash.
- Event: owner organization, event details, page sections, custom form fields, ticket categories, publication state and slug.
- Registration: event, ticket category, unique registration code and submitted answers.

## Demo
Create an organization account through the signup screen, create an event, add at least one ticket category, add registration fields, publish it, then open the public URL and register as a visitor.

## Important
This is an original starter implementation. Review and test the code, add your own design decisions and commit history, and document any changes before using it for an assessment.
