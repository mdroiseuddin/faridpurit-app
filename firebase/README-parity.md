# Faridpur IT App — Firebase Migration Plan

Date: 2027-01-01
Status: Phase 0/1 complete. No live code/data cutover yet.

## Verified current system
- Frontend: Blogger app theme (ID 7360338846151152533) shell loading pinned jsDelivr `app.min.js` from `mdroiseuddin/faridpurit-app`.
- Source: single-file React `app.jsx` (2.97 MB), built `app.min.js` (1.47 MB) by GitHub Actions/esbuild. New builds go live only after manually updating the pinned commit hash in the Blogger theme preload + script tags.
- Backend: Apps Script container-bound to the FIT APP spreadsheet. One file, `Database.gs`, about 9,370 lines, `SCRIPT_VERSION = '3.5'`. Active Web app Version 215 (9 Dec 2026), execute as owner, access Anyone.
- Data: one spreadsheet, 42 tabs, whole-sheet reads dominant, 143 action comparisons in dispatch.
- Auth today: custom session token, CacheService + Script Properties, live Users-sheet recheck, login rate limit.
- Files: Drive uploads folder `FaridpurIT_Chat_Uploads`; Drive links/base64-style payloads in rows.
- External: Gemini API via UrlFetchApp, MailApp notifications, manual bKash/Nagad/Binance TrxID verification.

## Firebase created
- Project: Faridpur IT App
- Project ID: `faridpur-it-app`
- Plan: Spark, no billing/payment method
- Firestore: Standard edition, `(default)`, `asia-south1`, production locked rules (`allow read, write: if false`)
- Authentication: Email/Password enabled, email-link off, phone off, no users imported yet
- Web app: registered as `app.faridpurit.com`
- Storage: not enabled yet

## Urgent security remediation before cutover
1. Restrict FIT APP spreadsheet sharing from “Anyone with the link” to named institute accounts only. Verify the app still works after restriction because Apps Script executes as owner.
2. Rotate all hard-coded Gemini API keys and move replacements to Script Properties / server-side secret storage. Never commit keys to GitHub, Blogger theme, or app.jsx.
3. Stop plaintext password storage. Firebase Auth migration must force password reset or securely re-credential users; do not import plaintext passwords into Firestore.
4. Fix RBAC default-allow: unknown/unlisted actions must deny by default.
5. Audit public/guest `get_all_dashboard_data` response field-by-field; public projections must contain only publishable fields.
6. Rate-limit and validate public submit actions; add audit logging for privileged actions.
7. Fix or disable the failing daily admin briefing trigger after checking its error.

## Owner requirements (2027-01-01)
- As few files as possible for easy management and one-click backup.
- Final runtime structure stays close to today: one `app.jsx` source (+ built `app.min.js`), one `Database.gs`, one Blogger app theme XML, plus only Firebase-required `firestore.rules`.
- Firebase adapter code merges into `app.jsx`; sync code merges into `Database.gs`. No separate runtime adapter/sync files in the final structure.
- Super-fast realtime: chat/text and payment updates must appear on another logged-in computer almost instantly via Firestore listeners, replacing the current roughly 15-second Sheet polling.
- One-click backup must cover app commit, Blogger app theme XML, Database.gs, Sheet copy/structure, Firestore export/rules, and Firebase config identifiers without secrets.
- Nothing omitted or shortened: all 143 actions, 42 tabs, modules, receipts/ID cards and public links stay in parity scope.

## Target architecture
- Firestore is the primary live database.
- Google Sheets remains as a synced reporting/backup copy, not a second source of truth, unless the owner explicitly chooses two-way editing.
- Blogger shell, React UI, routes, receipts, ID cards, public gig/portfolio/course/marketplace/hub/jobs links stay the same.
- Firebase Auth replaces custom password login. Roles: Admin, Manager, Trainer, Team, Student, plus public/guest read-only projections.
- Firestore Security Rules default-deny, role + ownership based, tested per role before any module cutover.
- Privileged calculations/actions stay server-side: role assignment, wallet/earnings, order transitions, receipt numbering, AI proxy, Sheets sync.
- Offline persistence replaces the current localStorage offline DB gradually, behind a feature flag.

## Actual Sheet tab to Firestore collection map (verified 2027-01-01)

- StudentsMaster -> studentsMaster (~175 rows)
- Users -> users (~62 rows)
- PublicChatLogs -> publicChatLogs (~65 rows)
- CityListings -> cityListings (~2 rows)
- HubInquiries -> hubInquiries (~0 rows)
- Jobs -> jobs (~2 rows)
- JobApplications -> jobApplications (~0 rows)
- PreBookingCourses -> preBookingCourses (~7 rows)
- PreAdmissions -> preAdmissions (~0 rows)
- RoutineTasks -> routineTasks (~22 rows)
- RoutineLogs -> routineLogs (~369 rows)
- UserPortfolios -> userPortfolios (~0 rows)
- MarketplaceGigs -> marketplaceGigs (~11 rows)
- ExamResults -> examResults (~383 rows)
- ExamQuestionBank -> examQuestionBank (~1220 rows)
- Trash -> trash (~19 rows)
- Incomes -> incomes (~18 rows)
- CommunityChat -> communityChat (~121 rows)
- ActivityLogs -> activityLogs (~4982 rows)
- WorkspaceLinks -> workspaceLinks (~3 rows)
- Assignments -> assignments (~278 rows)
- Payouts -> payouts (~0 rows)
- PaymentMethods -> paymentMethods (~0 rows)
- NetworkList -> networkList (~0 rows)
- SeatConfig -> seatConfig (~1 rows)
- Videos -> videos (~114 rows)
- PendingUsers -> pendingUsers (~0 rows)
- Sheet1 -> sheet1 (~53 rows)
- Groups -> groups (~12 rows)
- Resources -> resources (~16 rows)
- Modules -> modules (~85 rows)
- CourseAssignments -> courseAssignments (~93 rows)
- Services -> services (~5 rows)
- DailyTasks -> dailyTasks (~31 rows)
- Courses -> courses (~8 rows)
- Orders -> orders (~0 rows)
- Transactions -> transactions (~38 rows)
- Expenses -> expenses (~91 rows)
- Notes -> notes (~28 rows)
- Batches -> batches (~17 rows)
- ClientLeads -> clientLeads (~203 rows)
- Projects -> projects (~26 rows)

Keep existing IDs and field names first. Normalise only after parity is proven.

## Phased rollout
Phase 0: Full source extraction — all 143 actions, sheet headers, row counts, deployed-version parity, backup of Database.gs, theme XML, and spreadsheet structure.
Phase 1: Firebase project/Auth/Firestore locked setup. Done.
Phase 2: Security remediation above; test accounts per role; Firestore rules emulator tests.
Phase 3: Read-only mirror Sheets -> Firestore; shadow-read comparison; no user-facing change.
Phase 4: Low-risk cutover — notices, public marketplace/jobs/hub/course/portfolio reads.
Phase 5: CRM leads, students, courses/classes/attendance.
Phase 6: Orders, wallet/earnings, transactions/expenses/finance last, with dual-run reconciliation.
Phase 7: Firestore -> Sheets reporting sync; retire Apps Script write actions gradually; keep rollback path until parity holds.

## Acceptance checks per module
- Same UI, route, Bengali/English text, receipt/ID-card output, and public links.
- Role matrix test: Admin, Manager, Trainer, Team, Student, guest.
- Create/update/delete, search/filter, pagination, offline save/reconnect, realtime update on a second device.
- Count and amount reconciliation against Sheets before and after cutover.
- Rollback by feature flag / pinned theme version without data loss.

## Decisions needed from owner
1. Restrict FIT APP sheet sharing now?
2. Sheets report/backup only, or must staff keep editing Sheets directly?
3. Username-only users: synthetic email domain for Firebase Auth, or require real email?
4. Approve Gemini key rotation and forced password reset during Auth migration?
# FIT App — Extracted Action & Sheet Map

- app.jsx action strings: 119 unique backend actions (step markers excluded)
- Apps Script dispatch comparisons reported: 143 (includes aliases/duplicates; Database.gs source extraction still required)
- Polling found in app.jsx: CommunityChat fetchMessages every 3000ms; dashboard fetchOrders autoSync every 30000ms; badges every 20000ms; affiliate clicks every 15000ms
- Realtime targets: chatMessages, transactions, expenses, incomes, orders, studentsMaster, clientLeads, dailyTasks, projects, notices/public collections

## Actions from app.jsx

- [ ] add_expense
- [ ] add_income
- [ ] add_note
- [ ] admin_edit_assignment
- [ ] ai_assistant_chat
- [ ] apply_job
- [ ] approve_pre_admission
- [ ] approve_user
- [ ] archive_students
- [ ] book_free_consultation
- [ ] bulk_grade_assignments
- [ ] bulk_update_status
- [ ] delete_assignment
- [ ] delete_batch
- [ ] delete_booking
- [ ] delete_city_listing
- [ ] delete_client_lead
- [ ] delete_community_chat
- [ ] delete_course_assignment
- [ ] delete_daily_task
- [ ] delete_expense
- [ ] delete_hub_inquiry
- [ ] delete_income
- [ ] delete_job
- [ ] delete_job_application
- [ ] delete_marketplace_gig
- [ ] delete_module
- [ ] delete_note
- [ ] delete_pre_admission
- [ ] delete_pre_course
- [ ] delete_project
- [ ] delete_resource
- [ ] delete_routine_task
- [ ] delete_student_lead
- [ ] delete_transaction
- [ ] delete_user
- [ ] delete_video
- [ ] delete_workspace_link
- [ ] edit_hub_inquiry
- [ ] edit_job_application
- [ ] edit_note
- [ ] empty_trash
- [ ] get_all_dashboard_data
- [ ] get_clicks_data
- [ ] get_community_chats
- [ ] get_email_targets
- [ ] get_exam_review
- [ ] get_live_badges
- [ ] get_public_city_hub
- [ ] get_public_course
- [ ] get_public_gig
- [ ] get_public_hub_item
- [ ] get_public_job_detail
- [ ] get_public_jobs
- [ ] get_public_marketplace
- [ ] get_public_portfolio
- [ ] global_omni_search
- [ ] grade_assignment
- [ ] login
- [ ] logout
- [ ] moderate_city_listing
- [ ] moderate_job
- [ ] permanent_delete_trash
- [ ] place_marketplace_order
- [ ] process_payout
- [ ] public_ai_chat
- [ ] record_installment
- [ ] register_public_user
- [ ] register_user
- [ ] reject_pre_admission
- [ ] reject_user
- [ ] request_payout
- [ ] restore_trash_item
- [ ] save_assignment
- [ ] save_batch
- [ ] save_booking
- [ ] save_city_listing
- [ ] save_client_lead
- [ ] save_course_assignment
- [ ] save_courses_list
- [ ] save_daily_task
- [ ] save_finance_config
- [ ] save_job
- [ ] save_marketplace_gig
- [ ] save_module
- [ ] save_payment_config
- [ ] save_payment_method
- [ ] save_pre_course
- [ ] save_project
- [ ] save_resource
- [ ] save_routine_task
- [ ] save_seat_config
- [ ] save_services_list
- [ ] save_student_attendance
- [ ] save_student_lead
- [ ] save_student_panel
- [ ] save_student_review
- [ ] save_transaction
- [ ] save_user_portfolio
- [ ] save_video
- [ ] save_video_progress
- [ ] save_workspace_link
- [ ] send_community_chat
- [ ] send_selected_emails
- [ ] set_community_msg_limit
- [ ] start_skill_exam
- [ ] student_self_checkin
- [ ] submit_hub_inquiry
- [ ] submit_pre_admission
- [ ] submit_skill_exam
- [ ] sync_groups
- [ ] toggle_routine_check
- [ ] update_chat_status
- [ ] update_hub_inquiry_status
- [ ] update_job_application_status
- [ ] update_module_confidence
- [ ] update_my_profile
- [ ] upload_chat_file
- [ ] verify_session

## Actual Sheet tabs, headers, approximate data rows

- StudentsMaster: ~175 rows; headers: ID, Name, Phone, Email, Info, Course, Status, NextContact, Paid, Due, StartDate, Duration, Attendance, SkillProgress, Review, ModuleData, Note, BatchID, SeatID, Timestamp, VideoProgress, ExamData
- Users: ~62 rows; headers: Username, Email, Password, Role, Course, Timestamp, LinkedIn, FbProfile, FbPage, Website, ModuleData
- PublicChatLogs: ~65 rows; headers: SessionID, Date & Time, Sender, Message
- CityListings: ~2 rows; headers: ID, Category, Title, Location, Price, Details, ImageURL, OwnerContact, PostedByID, PostedByName, Status, MetaJSON, Timestamp
- HubInquiries: ~0 rows; headers: ID, ListingID, ListingTitle, Category, OwnerContact, ClientName, ClientPhone, Note, Status, Timestamp
- Jobs: ~2 rows; headers: ID, Title, Company, JobType, Location, Salary, Description, Deadline, PostedByID, PostedByName, Status, Timestamp, CompanyLogo
- JobApplications: ~0 rows; headers: ID, JobID, JobTitle, ApplicantName, Phone, Email, PortfolioURL, Note, Status, Timestamp, CvURL
- PreBookingCourses: ~7 rows; headers: CourseID, Title, ThumbnailURL, Description, Duration, Mode, Fee, AdvanceAmount, Status, Serial, Timestamp
- PreAdmissions: ~0 rows; headers: ID, Name, Phone, Email, Course, TargetMonth, TargetDate, PreferredSlot, PaymentMethod, SenderPhone, TrxID, AdvanceAmount, CourseFee, Status, Note, Timestamp
- RoutineTasks: ~22 rows; headers: TaskID, Role, Title, TimeSlot, Description, Active, Timestamp
- RoutineLogs: ~369 rows; headers: LogKey, UserID, UserName, Role, DateYMD, CompletedIDsJSON, TotalTasks, CompletedCount, UpdatedAt
- UserPortfolios: ~0 rows; headers: OwnerID, OwnerName, ShortID, Tagline, Bio, SkillsJSON, PortfolioItemsJSON, UpdatedAt, MetaJSON
- MarketplaceGigs: ~11 rows; headers: GigID, OwnerID, OwnerName, Title, Category, Description, BannerURL, DemoURL, Tags, PackagesJSON, Status, OrdersCount, Timestamp
- ExamResults: ~383 rows; headers: ExamID, StudentID, StudentName, Course, ModuleID, ModuleSerial, ModuleTitle, ScorePct, Correct, Total, Grade, Passed, SkillAfterExam, WeakTopics, QuestionsAndAnswersJSON, Timestamp
- ExamQuestionBank: ~1220 rows; headers: ModuleID, Course, ModuleTitle, Question, OptionA, OptionB, OptionC, OptionD, CorrectIndex, CorrectAnswer, Topic, CreatedAt
- Trash: ~19 rows; headers: TrashID, OriginalSheet, ItemTitle, DeletedBy, DeletedByRole, DeletedAt, ExpiresAt, RowDataJSON, HeadersJSON
- Incomes: ~18 rows; headers: ID, Date, Category, Note, Amount, Timestamp
- CommunityChat: ~121 rows; headers: ID, SenderName, SenderID, SenderRole, Text, Timestamp, Status, ReplyToJSON, IsFile
- ActivityLogs: ~4982 rows; headers: Timestamp, User, Role, Action, Details
- WorkspaceLinks: ~3 rows; headers: ID, Title, URL, Description, Timestamp
- Assignments: ~278 rows; headers: ID, StudentName, StudentID, TaskTitle, Link, Status, Mark, Feedback, Timestamp
- Payouts: ~0 rows; headers: Timestamp, AffiliateCode, AmountPaid, TrxID, Note
- PaymentMethods: ~0 rows; headers: AffiliateCode, Provider, AccountNumber, AccountType, Timestamp
- NetworkList: ~0 rows; headers: Parent, Child, Status, Timestamp
- SeatConfig: ~1 rows; headers: TotalSeats
- Videos: ~114 rows; headers: ID, UrlID, Serial, Title, Course, Description, DurationHours, DurationMinutes, Timestamp
- PendingUsers: ~0 rows; headers: Username, Email, Password, Role, Course, Timestamp
- Sheet1: ~53 rows; headers: Name, Phone, Email, Website, Address, Category, Potential Service, Note (AI Strategy), Source, Date
- Groups: ~12 rows; headers: ID, Name, Course, StartDate, EndDate, StudentIDs, Timestamp
- Resources: ~16 rows; headers: ID, Serial, Title, Link, Course, Description, Timestamp
- Modules: ~85 rows; headers: ID, Serial, Title, Course, Topics, Timestamp
- CourseAssignments: ~93 rows; headers: ID, Serial, Course, Title, Description, Timestamp, RecommendedJSON
- Services: ~5 rows; headers: ServiceName, Timestamp
- DailyTasks: ~31 rows; headers: ID, Title, Date, StartTime, EndTime, BestSlot, Category, Priority, Status, Note, AssignedTo, Creator, Timestamp, Client, ClientPhone, Revenue, Paid, Due
- Courses: ~8 rows; headers: CourseName, Timestamp
- Orders: ~0 rows; headers: TrxID, CourseName, Amount, Name, Phone, Email, Address, PaymentMethod, Status, ReferralCode, Coupon, Timestamp
- Transactions: ~38 rows; headers: TrxID, Type, Name, Phone, Email, Service, Total, Paid, Due, Status, Method, Timestamp
- Expenses: ~91 rows; headers: Date, Category, Note, Amount, Timestamp
- Notes: ~28 rows; headers: ID, Content, Color, CreatorID, Role, Timestamp
- Batches: ~17 rows; headers: ID, Name, Days, StartTime, EndTime, Timestamp
- ClientLeads: ~203 rows; headers: ID, Name, Info, Email, Phone, Description, InterestedIn, Status, Contacted, StartDate, NextContact, Paid, Due, Timestamp
- Projects: ~26 rows; headers: ID, Name, Client, ClientPhone, ClientEmail, Description, Status, Priority, Progress, Deadline, Revenue, Paid, Team, DeliveryStatus, Timestamp

## Database.gs dispatch extraction (2027-01-01)
- 143 `action ===` comparisons stepped; 125 unique names; 18 duplicate comparisons.
- Backend-only vs app.jsx: edit_pending_user, add_user, update_user, request_network_join, update_network_status, step1, step2.
- App-only: get_clicks_data (called by affiliate clicks polling; no matching Database.gs comparison found — parity flag, do not remove).
- PUBLIC_ACTIONS (18): login, register_user, register_public_user, step1, step2, public_ai_chat, book_free_consultation, get_all_dashboard_data, get_public_portfolio, get_public_gig, get_public_marketplace, place_marketplace_order, submit_pre_admission, get_public_course, get_public_city_hub, get_public_hub_item, get_public_jobs, get_public_job_detail.
- strictAdminOnly (19): add_user, update_user, delete_user, add_expense, delete_expense, add_income, delete_income, save_finance_config, process_payout, update_network_status, delete_transaction, save_transaction, record_installment, bulk_update_status, restore_trash_item, permanent_delete_trash, empty_trash, save_routine_task, delete_routine_task.
- adminManager (40): approve_user, reject_user, edit_pending_user, approve_pre_admission, reject_pre_admission, delete_pre_admission, save_payment_config, save_pre_course, delete_pre_course, moderate_city_listing, update_hub_inquiry_status, edit_hub_inquiry, delete_hub_inquiry, moderate_job, delete_job, update_job_application_status, edit_job_application, delete_job_application, admin_edit_assignment, delete_assignment, save_courses_list, save_services_list, ai_assistant_chat, set_community_msg_limit, update_chat_status, delete_community_chat, get_email_targets, send_selected_emails, archive_students, sync_groups, save_seat_config, save_batch, delete_batch, save_booking, delete_booking, delete_client_lead, delete_student_lead, delete_project, save_workspace_link, delete_workspace_link.
- academyStaff (13): save_video, delete_video, save_module, delete_module, grade_assignment, bulk_grade_assignments, save_course_assignment, delete_course_assignment, save_resource, delete_resource, save_student_panel, save_student_review, save_student_attendance.
- teamStaff (2): save_daily_task, delete_daily_task.
- All other authenticated actions default-allow today; Firestore rules must explicitly map every action, not copy default-allow.
