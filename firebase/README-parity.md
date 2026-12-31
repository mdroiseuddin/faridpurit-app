# Faridpur IT App — Firebase integration parity plan

Status: foundation only, disabled by default. Live app, GitHub main, Blogger app theme, Apps Script deployment Version 215, and Sheet data are unchanged.

## Minimal-file target structure

Keep management and one-click backup easy. Final runtime files stay as close as possible to today:

- app.jsx — single React source. Firebase adapter code (config, Auth, Firestore listeners, offline cache bridge) is merged into this file, not a separate runtime file.
- app.min.js — built file only (GitHub Actions esbuild from app.jsx).
- Database.gs — single Apps Script file. Any Sheets/Firestore sync or backup code is appended into this file after backup/version, not a separate FirebaseSync file.
- Blogger app theme XML — thin shell only, pinned app.min.js version.
- firebase/firestore.rules — only Firebase-required extra file.
- firebase/README-parity.md — this checklist/plan (documentation, not runtime).

No other new runtime files. Nothing omitted or shortened: all 143 Apps Script action comparisons, all 42 Sheet tabs, all modules, receipts/ID cards, and public links stay in scope.

## Firebase project (already created)

- Project: Faridpur IT App (faridpur-it-app), Spark plan, no billing.
- Firestore: asia-south1, production mode, default-deny rules until tested rules are deployed.
- Auth: Email/Password enabled. Phone auth off.
- Web app: app.faridpurit.com registered. Config values live in the Firebase console / app.jsx config section at integration time, never in this README.

## Realtime requirement (replaces 15-second polling)

Goal: chat/text, payment/transaction updates, dashboard totals, CRM, students, orders and notices update live on every signed-in device, with no 15s wait.

- ChatMessages to Firestore chatMessages listener: query by conversation/participants, orderBy createdAt, onSnapshot; optimistic local send, server timestamp reconciles.
- Transactions/Expenses/Wallet/Withdrawals to transactions, expenses, wallets, withdrawals listeners scoped by role/owner; dashboard totals recomputed from listener snapshots (or maintained aggregate docs updated in the same write batch).
- Students/StudentsMaster/Leads/Clients/Staff to role-scoped collection listeners; list views subscribe once, detail views subscribe to the single doc.
- MarketplaceOrders/Jobs/JobApplications/Notices/HubPosts to listeners for orders, applications, notices and hub feed; public pages use limited public queries only.
- get_all_dashboard_data is split into per-collection listeners; the initial load reads once, then onSnapshot keeps every module current. Offline cache (faridpurit_offline_db) remains as fallback; Firestore persistence must not break it.
- No module is done until a two-device / second-session realtime test passes: send chat on device A, see it on device B without refresh; update a payment on A, see dashboard/wallet totals change on B.

Current polling/refresh paths and chat/payment actions must be located in app.jsx + Database.gs during extraction and mapped one-to-one to the listeners above before cutover.

## Parity scope

- Actions: extract every unique action name from the 143 action comparisons in Database.gs, grouped public / strict-admin / admin-manager / other authenticated. Each action gets: current Sheet tab(s), Firestore collection/query or kept-on-Apps-Script decision, role rule, realtime listener or one-shot read, and a pass/fail test.
- Tabs (42): Users, Courses, Services, Students, StudentsMaster, Leads, Transactions, Expenses, Clients, Staff, Settings, Notices, Marketplace, MarketplaceOrders, Jobs, JobApplications, HubPosts, Portfolio, Gigs, Wallet, Withdrawals, Affiliates, Coupons, Reviews, SupportTickets, ChatMessages, Notifications, Classes, Attendance, Certificates, Receipts, Invoices, Trash, AuditLogs, SystemConfig, EmailQueue, Referrals, Waitlist, DemoBookings, Feedback, Reports, Backups. Headers and row counts are captured by dry-run before any sync write. Users.password is never synced; passwords move to Firebase Auth only.
- Modules: dashboard, marketplace, job board, city hub, notice board, profile, portfolio, wallet, orders, earnings, affiliate, courses, classes, student portal, CRM leads, students, transactions, expenses, finance, clients, staff, settings, receipts/ID cards, public gig/portfolio/course/marketplace/hub/jobs links.
- Auth: Firebase Email/Password replaces plaintext Sheet passwords; username-only users need an email mapping decision. Roles (Admin/Manager/Trainer/Team/Student) become Firestore rules + custom claims/profile doc, default-deny (fixing the current RBAC default-allow).

## One-click backup

One backup action, living in the app Settings (Admin only) backed by a function appended into Database.gs, plus a matching checklist entry here. One click exports/copies, with a timestamped folder name:

- app.jsx + app.min.js commit hash (GitHub) and the files themselves.
- Blogger app theme XML (app theme only).
- Database.gs source.
- Sheet structure + data copy (all 42 tabs).
- Firestore export + firestore.rules as deployed.
- Firebase config identifiers only (project ID, web app nickname; no secrets, keys or passwords).

Backup must be tested by restoring into a scratch copy before cutover. Backup runs before every deployment/theme publish/sync enable.

## Cutover gates

1. Backup taken and verified. 2. Full 143-action parity list signed off. 3. Rules tested per role (default-deny). 4. Dry-run tab/row/header counts match Sheet. 5. Dual-run: Apps Script stays live, Firestore listeners read-only comparison. 6. Two-device realtime tests pass for chat and payment. 7. Only then merge adapter into app.jsx, append sync into Database.gs, deploy new Apps Script version, and update the Blogger pinned build — in that order, each step reversible.
