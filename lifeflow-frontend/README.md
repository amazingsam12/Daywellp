# Daywell frontend prototype

A responsive Next.js frontend prototype for the personal life-management product discussed in ChatGPT.

## Included screens
- Overview dashboard
- My day task list
- Goals
- Habits
- Journal
- Focus space
- Shared goals
- Template marketplace
- Insights

## Prototype interactions
- Sidebar navigation (including mobile navigation)
- Mark tasks complete/incomplete
- Add a task
- Toggle daily habits
- Switch focus session state
- Goal category filters
- Sample shared-goal cards and leaderboard-oriented UI
- Template preview actions
- AI assistant prompt input (demo feedback only)

## Run locally
Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Important: frontend only
This is a UI prototype with sample/demo data. It does not yet include:
- Authentication or user accounts
- Database or API connections
- Real AI chat, research or roadmap generation
- Real notifications, alarms, voice input or Android app blocking
- Payment/subscription processing or trial enforcement
- Real invitation links, participant limits or shared-goal synchronization
- Real template uploads, imports or marketplace publishing
- Exportable reports or persistent journal records

Those features need backend services and, for app blocking/alarms, native Android functionality and permissions.

## Handoff to Google AI Studio
Upload this ZIP and ask it to preserve the existing Next.js structure, run the project, fix any build/type errors, and connect backend functionality only after the frontend has been reviewed. Keep demo data clearly separated from real API data.

The working product name "Daywell" is a placeholder and can be changed.
