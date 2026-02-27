# CC-Assistant Specification

Self-hosted scheduling assistant that works via email (Gmail/Calendar).

## Architecture
- **Tech Stack:** Next.js 15 (App Router), TypeScript, ShadCN UI, Bun.
- **Standards:** Ultracite (oxfmt/oxlint), JSDoc, explicit types.
- **APIs:** Gmail/Calendar (lightweight fetch preferred), Gemini 1.5 Flash.
- **Trigger:** Pub/Sub listener for new emails.
- **Workflow:**
  1. Authorized user CCs the assistant.
  2. Assistant scans thread and availability.
  3. Assistant creates a "Draft Reply" for the Owner.
  4. Owner receives a notification/URL to review.
  5. UI allows Owner to: Release (send), Edit times, Tweak text, or Cancel.

## Phase 1: Foundation
- Project scaffolding (Next.js + ShadCN + Ultracite).
- Lightweight Google API fetch wrappers (Gmail/Calendar).
- Auth logic (Authorized email domain/list).

## Phase 2: Intelligence
- Gemini Flash prompt engineering for extraction and scheduling logic.
- Drafting logic.

## Phase 3: UI & Release Flow
- Simple dashboard for the Owner to manage pending drafts.
- Deployment to Vercel.
