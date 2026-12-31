/**
 * Faridpur IT App — Sheets -> Firestore sync foundation.
 *
 * Safety contract:
 * - Disabled by default. Nothing runs on a trigger from this file.
 * - Live Apps Script deployment is unchanged until a new version is deployed
 *   after backup and parity tests.
 * - Users.password is never synced.
 * - Dry-run first: firebaseSyncDryRun() only counts tabs/rows/headers.
 *
 * Required before enabling writes:
 * 1. Script Property FIREBASE_PROJECT_ID = faridpur-it-app
 * 2. Script Property FIREBASE_SYNC_ENABLED = true (only after approval)
 * 3. OAuth scope for Firestore/Datastore added in appsscript.json and
 *    re-authorised by the owner.
 * 4. Firestore rules tested with role accounts.
 */

var FIREBASE_SYNC_COLLECTIONS = {
  Users: 'users',
  Courses: 'courses',
  Services: 'services',
  Students: 'students',
  StudentsMaster: 'studentsMaster',
  Leads: 'leads',
  Transactions: 'transactions',
  Expenses: 'expenses',
  Clients: 'clients',
  Staff: 'staff',
  Settings: 'settings',
  Notices: 'notices',
  Marketplace: 'marketplaceItems',
  MarketplaceOrders: 'marketplaceOrders',
  Jobs: 'jobs',
  JobApplications: 'jobApplications',
  HubPosts: 'hubPosts',
  Portfolio: 'portfolios',
  Gigs: 'gigs',
  Wallet: 'wallets',
  Withdrawals: 'withdrawals',
  Affiliates: 'affiliates',
  Coupons: 'coupons',
  Reviews: 'reviews',
  SupportTickets: 'supportTickets',
  ChatMessages: 'chatMessages',
  Notifications: 'notifications',
  Classes: 'classes',
  Attendance: 'attendance',
  Certificates: 'certificates',
  Receipts: 'receipts',
  Invoices: 'invoices',
  Trash: 'trash',
  AuditLogs: 'auditLogs',
  SystemConfig: 'systemConfig',
  EmailQueue: 'emailQueue',
  Referrals: 'referrals',
  Waitlist: 'waitlist',
  DemoBookings: 'demoBookings',
  Feedback: 'feedback',
  Reports: 'reports',
  Backups: 'backups'
};

var FIREBASE_SYNC_EXCLUDED_FIELDS = {
  Users: { password: true }
};

function firebaseSyncDryRun() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var result = { ok: true, tabs: [], totalRows: 0 };
  Object.keys(FIREBASE_SYNC_COLLECTIONS).forEach(function (tabName) {
    var sheet = ss.getSheetByName(tabName);
    if (!sheet) {
      result.tabs.push({ tab: tabName, exists: false, rows: 0, headers: [] });
      return;
    }
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    var headers = lastRow > 0 && lastCol > 0
      ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String)
      : [];
    var rows = Math.max(0, lastRow - 1);
    result.totalRows += rows;
    result.tabs.push({
      tab: tabName,
      collection: FIREBASE_SYNC_COLLECTIONS[tabName],
      exists: true,
      rows: rows,
      headers: headers
    });
  });
  Logger.log(JSON.stringify(result));
  return result;
}

function firebaseSyncEnabled_() {
  return PropertiesService.getScriptProperties()
    .getProperty('FIREBASE_SYNC_ENABLED') === 'true';
}

function firebaseProjectId_() {
  return PropertiesService.getScriptProperties()
    .getProperty('FIREBASE_PROJECT_ID') || 'faridpur-it-app';
}

function firebaseSyncTab(tabName, limit) {
  if (!firebaseSyncEnabled_()) {
    return { ok: false, reason: 'FIREBASE_SYNC_ENABLED is not true' };
  }
  var collection = FIREBASE_SYNC_COLLECTIONS[tabName];
  if (!collection) return { ok: false, reason: 'Unknown tab: ' + tabName };

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tabName);
  if (!sheet) return { ok: false, reason: 'Missing tab: ' + tabName };

  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return { ok: true, tab: tabName, written: 0 };

  var headers = values[0].map(String);
  var max = limit ? Math.min(values.length - 1, Number(limit)) : values.length - 1;
  var written = 0;

  for (var r = 1; r <= max; r++) {
    var row = values[r];
    var doc = rowToFirestoreDocument_(tabName, headers, row);
    if (!doc) continue;
    writeFirestoreDocument_(collection, doc.id, doc.fields);
    written++;
  }
  return { ok: true, tab: tabName, collection: collection, written: written };
}

function rowToFirestoreDocument_(tabName, headers, row) {
  var excluded = FIREBASE_SYNC_EXCLUDED_FIELDS[tabName] || {};
  var fields = {};
  var id = '';

  headers.forEach(function (header, index) {
    var key = String(header || '').trim();
    if (!key || excluded[key]) return;
    var value = row[index];
    if (value === '' || value === null || value === undefined) return;
    if (!id && /^(id|uid|userId|studentId|trxId|orderId)$/i.test(key)) {
      id = String(value);
    }
    fields[key] = toFirestoreValue_(value);
  });

  if (!id) return null;
  fields._sourceTab = { stringValue: tabName };
  fields._syncedAt = { timestampValue: new Date().toISOString() };
  return { id: sanitizeFirestoreId_(id), fields: fields };
}

function sanitizeFirestoreId_(id) {
  return String(id).replace(/[\/]/g, '_').slice(0, 500);
}

function toFirestoreValue_(value) {
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    return Number.isInteger(value)
      ? { integerValue: String(value) }
      : { doubleValue: value };
  }
  return { stringValue: String(value) };
}

function writeFirestoreDocument_(collection, documentId, fields) {
  var projectId = firebaseProjectId_();
  var url = 'https://firestore.googleapis.com/v1/projects/' +
    encodeURIComponent(projectId) +
    '/databases/(default)/documents/' +
    encodeURIComponent(collection) + '/' +
    encodeURIComponent(documentId);

  var response = UrlFetchApp.fetch(url, {
    method: 'patch',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    payload: JSON.stringify({ fields: fields }),
    muteHttpExceptions: true
  });

  var code = response.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error('Firestore write failed for ' + collection + '/' +
      documentId + ' HTTP ' + code);
  }
}
