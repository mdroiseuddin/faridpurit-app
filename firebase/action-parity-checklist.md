# Faridpur IT App — Action Parity Checklist

Rule: no action/module switches from Apps Script to Firebase until its row is
checked against the live system with the same input, same role, and same
expected output. UI, route, Bengali/English text, receipt/ID-card output and
public links must stay unchanged.

## Verified action groups from Apps Script inspection
Full 143 action names must be extracted from source before cutover.

### Public / guest
- [ ] get_all_dashboard_data (guest response audited field-by-field)
- [ ] login
- [ ] verify_session
- [ ] register_student
- [ ] submit_lead
- [ ] submit_job_application
- [ ] marketplace_order
- [ ] verify_payment
- [ ] track_order
- [ ] ai_chat
- [ ] get_public_gig
- [ ] get_public_portfolio
- [ ] get_public_course
- [ ] get_public_marketplace
- [ ] get_public_hub
- [ ] get_public_jobs
- [ ] get_public_notice
- [ ] get_public_profile
- [ ] get_public_receipt
- [ ] get_public_certificate
- [ ] get_public_id_card
- [ ] get_public_invoice
- [ ] submit_review
- [ ] submit_contact
- [ ] submit_support_ticket
- [ ] check_coupon
- [ ] apply_coupon
- [ ] get_referral_info
- [ ] claim_referral
- [ ] join_waitlist
- [ ] book_demo_class
- [ ] submit_feedback
- [ ] report_content
- [ ] get_system_status
- [ ] ping

### Strict admin
- [ ] delete_user
- [ ] update_settings
- [ ] manage_roles
- [ ] clear_trash
- [ ] restore_trash
- [ ] export_data
- [ ] import_data
- [ ] reset_system
- [ ] manage_api_keys
- [ ] view_audit_logs
- [ ] manage_backups

### Admin / manager
- [ ] add_student
- [ ] update_student
- [ ] delete_student
- [ ] add_transaction
- [ ] update_transaction
- [ ] delete_transaction
- [ ] add_expense
- [ ] update_expense
- [ ] delete_expense
- [ ] manage_leads
- [ ] manage_clients
- [ ] manage_staff
- [ ] manage_courses
- [ ] manage_notices
- [ ] approve_payment
- [ ] reject_payment
- [ ] manage_orders
- [ ] manage_marketplace
- [ ] manage_jobs
- [ ] send_notification
- [ ] manage_coupons
- [ ] manage_affiliates
- [ ] manage_wallet
- [ ] process_withdrawal

### Remaining actions
- [ ] Extract every remaining action name from Database.gs (143 total comparisons)
- [ ] Map each action to module, role, Sheet tab, Firestore collection, public/private
- [ ] Mark each action: keep Apps Script / Firestore read / Firestore write / server-only

## Module parity tests
For each module: Admin, Manager, Trainer, Team, Student, guest;
create, read, update, delete, search/filter, pagination, offline save,
reconnect sync, realtime update on second device, count/amount reconciliation.

- [ ] Dashboard
- [ ] Marketplace
- [ ] Job Board
- [ ] City Hub
- [ ] Notice Board
- [ ] My Profile
- [ ] My Portfolio
- [ ] Wallet
- [ ] My Orders
- [ ] My Earnings
- [ ] Affiliate
- [ ] My Courses
- [ ] All Courses
- [ ] Classes / Attendance
- [ ] Student Portal
- [ ] CRM Leads
- [ ] Students
- [ ] Transactions
- [ ] Expenses
- [ ] Finance
- [ ] Clients
- [ ] Orders
- [ ] Staff
- [ ] Settings
- [ ] Receipts / Invoices / ID cards / Certificates
- [ ] Public gig / portfolio / course / marketplace / hub / jobs links

## Data reconciliation
- [ ] 42 tabs: headers and row counts recorded
- [ ] Students vs StudentsMaster relationship confirmed
- [ ] IDs preserved as Firestore document IDs
- [ ] Bengali text encoding preserved
- [ ] Asia/Dhaka timestamps preserved
- [ ] Receipt/invoice numbers preserved
- [ ] Users.password never copied to Firestore
- [ ] Drive image/file links still open
