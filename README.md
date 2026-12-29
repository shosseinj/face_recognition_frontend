# Attendance and room management

This Next.js interface connects staff records, rooms and attendance reports. The backend runs separately. The [URL configuration](src/app/config/urls.ts) and [authentication provider](src/app/providers/AuthProvider.tsx) define how the browser reaches it and manages the session.

## Source guide

| Workflow | Page |
| --- | --- |
| Sign in | [Login](src/app/auth/login/page.tsx) |
| Add a staff record | [Person form](src/app/create-person/page.tsx) |
| Organise rooms | [Areas](src/app/areas/page.tsx) · [Rooms](src/app/rooms/page.tsx) |
| Review attendance | [Attendance reports](src/app/attendance-reports/page.tsx) · [Reports](src/app/reports/page.tsx) |

## Local development

Use a test backend and synthetic records. Check the URL configuration before signing in. The development script listens on all interfaces on port 3000.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use `npm run lint` and `npm run build` to check the frontend. The [package scripts](package.json) also include `npm start` for serving a completed build.
