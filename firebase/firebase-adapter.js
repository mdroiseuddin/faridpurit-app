/*
 * Faridpur IT App — Firebase integration adapter (foundation)
 *
 * Safety contract:
 * - Disabled by default. Existing Apps Script actions remain the live path.
 * - No module switches to Firebase unless its flag is explicitly enabled
 *   after parity tests for that module pass.
 * - This file does not change UI, routes, receipts, or public links.
 * - Firebase web config is injected by the Blogger app theme at deploy time.
 *   Never put service-account keys, API secrets, or passwords here.
 */
(function () {
  'use strict';

  var DEFAULT_FLAGS = {
    enabled: false,
    auth: false,
    notices: false,
    marketplacePublic: false,
    jobsPublic: false,
    hubPublic: false,
    coursesPublic: false,
    portfolioPublic: false,
    gigsPublic: false,
    crm: false,
    students: false,
    classes: false,
    orders: false,
    wallet: false,
    finance: false
  };

  var COLLECTIONS = {
    users: 'users',
    courses: 'courses',
    services: 'services',
    students: 'students',
    studentsMaster: 'studentsMaster',
    leads: 'leads',
    transactions: 'transactions',
    expenses: 'expenses',
    clients: 'clients',
    staff: 'staff',
    settings: 'settings',
    notices: 'notices',
    marketplace: 'marketplaceItems',
    marketplaceOrders: 'marketplaceOrders',
    jobs: 'jobs',
    jobApplications: 'jobApplications',
    hubPosts: 'hubPosts',
    portfolio: 'portfolios',
    gigs: 'gigs',
    wallet: 'wallets',
    withdrawals: 'withdrawals',
    affiliates: 'affiliates',
    coupons: 'coupons',
    reviews: 'reviews',
    supportTickets: 'supportTickets',
    chatMessages: 'chatMessages',
    notifications: 'notifications',
    classes: 'classes',
    attendance: 'attendance',
    certificates: 'certificates',
    receipts: 'receipts',
    invoices: 'invoices',
    trash: 'trash',
    auditLogs: 'auditLogs',
    systemConfig: 'systemConfig',
    emailQueue: 'emailQueue',
    referrals: 'referrals',
    waitlist: 'waitlist',
    demoBookings: 'demoBookings',
    feedback: 'feedback',
    reports: 'reports',
    backups: 'backups'
  };

  function mergeFlags(flags) {
    var out = {};
    Object.keys(DEFAULT_FLAGS).forEach(function (key) {
      out[key] = !!(flags && flags[key]);
    });
    return out;
  }

  function createAdapter(options) {
    options = options || {};
    var flags = mergeFlags(options.flags || window.FIT_FIREBASE_FLAGS);
    var config = options.config || window.FIT_FIREBASE_CONFIG || null;
    var app = null;
    var auth = null;
    var db = null;

    function isEnabled(moduleName) {
      if (!flags.enabled) return false;
      if (!moduleName) return true;
      return !!flags[moduleName];
    }

    function init() {
      if (!flags.enabled) {
        return { ok: false, reason: 'firebase-disabled' };
      }
      if (!config || !config.projectId) {
        return { ok: false, reason: 'missing-firebase-config' };
      }
      if (!window.firebase || !window.firebase.initializeApp) {
        return { ok: false, reason: 'firebase-sdk-not-loaded' };
      }
      app = window.firebase.apps && window.firebase.apps.length
        ? window.firebase.app()
        : window.firebase.initializeApp(config);
      auth = window.firebase.auth ? window.firebase.auth() : null;
      db = window.firebase.firestore ? window.firebase.firestore() : null;
      return { ok: true, projectId: config.projectId };
    }

    function collection(name) {
      if (!db) throw new Error('Firestore is not initialised');
      return db.collection(COLLECTIONS[name] || name);
    }

    function listen(name, queryBuilder, onData, onError) {
      var ref = collection(name);
      var query = typeof queryBuilder === 'function' ? queryBuilder(ref) : ref;
      return query.onSnapshot(function (snapshot) {
        var rows = [];
        snapshot.forEach(function (doc) {
          var data = doc.data() || {};
          data.id = data.id || doc.id;
          rows.push(data);
        });
        onData(rows, snapshot);
      }, onError || function () {});
    }

    return {
      flags: flags,
      collections: COLLECTIONS,
      isEnabled: isEnabled,
      init: init,
      collection: collection,
      listen: listen,
      getAuth: function () { return auth; },
      getDb: function () { return db; },
      getApp: function () { return app; }
    };
  }

  window.FITFirebase = {
    createAdapter: createAdapter,
    DEFAULT_FLAGS: DEFAULT_FLAGS,
    COLLECTIONS: COLLECTIONS
  };
})();
