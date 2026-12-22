// HomelessWilliams — Firebase Auth (Google Sign-In) & Real-Time Cloud Firestore Sync
// Data path: users/{uid}/plans/{planId} (strictly isolated per signed-in user via firestore.rules).
//
// Offline: every edit is saved on the device first (app.js) and marked here as unsynced. The layout
// is uploaded only while the server is reachable, and only over the version this device last saw. If
// another device changed it meanwhile, both versions are kept: one stays open, the other becomes a
// saved snapshot. Snapshots saved offline wait in Firestore's own on-device queue.

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  runTransaction,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const MAX_PLAN_JSON_LEN = 395000;
const SYNC_STATE_KEY = 'homelesswilliams_sync_state_v1';
const SAVE_DELAY_MS = 900;
const RETRY_MS = 15000;
const SERVER_WAIT_MS = 6000;

const isOffline = () => navigator.onLine === false;

// What this device last synced: { uid, base: updatedAt of that cloud version, dirty: edits since }.
function loadSyncState() {
  try {
    const s = JSON.parse(localStorage.getItem(SYNC_STATE_KEY));
    if (s && typeof s === 'object') return { uid: s.uid || null, base: Number(s.base) || 0, dirty: s.dirty === true };
  } catch {
    // Unreadable: treat as never synced
  }
  return { uid: null, base: 0, dirty: false };
}

function makeDeviceId() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return 'dev_' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function maskEmail(email) {
  if (!email || typeof email !== 'string' || !email.includes('@')) return '';
  const [local, domain] = email.split('@');
  const prefix = local.slice(0, 2);
  return `${prefix}***@${domain}`;
}

function clampString(val, minLen, maxLen, fallback) {
  const s = typeof val === 'string' ? val.trim() : '';
  if (s.length < minLen) return fallback;
  return s.slice(0, maxLen);
}

export class CloudSync {
  constructor(callbacks) {
    this.cb = callbacks;
    this.deviceId = makeDeviceId();
    this.user = null;
    this.status = 'signed_out'; // 'signed_out' | 'syncing' | 'synced' | 'offline' | 'error'
    this.lastError = '';
    this.unsubPlans = null;
    this.saveTimer = null;
    this.sync = loadSyncState();
    this.editCount = 0;
    this.pushing = null;
    this.serverReachable = false;
    this.waitingRemote = null;
    this.offlineTimer = null;
    this.cloudSnapshots = new Map(); // planId -> { id, name, summary, createdAt, updatedAt, plan }
    this.hasCompletedInitialSync = false;

    try {
      this.app = initializeApp(firebaseConfig);
      this.auth = getAuth(this.app);
      this.db = initializeFirestore(this.app, {
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
      });
      this.provider = new GoogleAuthProvider();
      this.provider.setCustomParameters({ prompt: 'select_account' });

      // Handle redirect result if mobile browser fell back to redirect sign-in
      getRedirectResult(this.auth).catch((err) => {
        this._handleAuthError(err);
      });

      // Signed in last time: checking the account can take a while on a weak connection.
      if (this.sync.uid) this._setStatus(isOffline() ? 'offline' : 'syncing');

      onAuthStateChanged(this.auth, (user) => {
        this._onAuthUserChanged(user);
      });
      window.addEventListener('offline', () => {
        this.serverReachable = false;
        if (this.user) this._setStatus('offline');
      });
      window.addEventListener('online', () => {
        if (this.user) this._waitForServer();
      });
    } catch {
      this.status = 'error';
      this.lastError = 'Could not initialize cloud sync.';
      this.cb.onStatusChange(this.status, this.user, this.lastError);
    }
  }

  _setStatus(status, error = '') {
    this.status = status;
    this.lastError = error;
    this.cb.onStatusChange(status, this.user, error);
  }

  _setSync(patch) {
    Object.assign(this.sync, patch);
    try {
      localStorage.setItem(SYNC_STATE_KEY, JSON.stringify(this.sync));
    } catch {
      // Private mode or storage full — still tracked while the app is open
    }
  }

  // "Syncing…" that turns into "Offline" if the server doesn't answer.
  _waitForServer() {
    this._setStatus(isOffline() ? 'offline' : 'syncing');
    clearTimeout(this.offlineTimer);
    this.offlineTimer = setTimeout(() => {
      if (this.user && !this.serverReachable && this.status === 'syncing') this._setStatus('offline');
    }, SERVER_WAIT_MS);
  }

  _onAuthUserChanged(user) {
    this._stopListener();
    this.user = user
      ? {
          uid: user.uid,
          displayName: clampString(user.displayName, 1, 40, 'Account'),
          maskedEmail: maskEmail(user.email || ''),
        }
      : null;
    this.cloudSnapshots.clear();
    this.hasCompletedInitialSync = false;

    if (!this.user) {
      this.status = 'signed_out';
      this.lastError = '';
      this.cb.onStatusChange(this.status, null, '');
      this.cb.onCloudSnapshotsChanged([]);
      return;
    }

    this._waitForServer();
    this._startListener();
  }

  _stopListener() {
    if (this.unsubPlans) {
      this.unsubPlans();
      this.unsubPlans = null;
    }
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    clearTimeout(this.offlineTimer);
    this.serverReachable = false;
    this.waitingRemote = null;
  }

  _startListener() {
    if (!this.user || !this.db) return;
    const plansCol = collection(this.db, 'users', this.user.uid, 'plans');
    this.unsubPlans = onSnapshot(
      plansCol,
      { includeMetadataChanges: true },
      (snap) => {
        const snapshots = [];
        let activeDoc = null;

        snap.forEach((docSnap) => {
          const data = docSnap.data();
          if (!data || typeof data.planJson !== 'string') return;
          let parsed = null;
          try {
            parsed = JSON.parse(data.planJson);
          } catch {
            return;
          }
          if (!this.cb.validatePlan(parsed)) return;

          if (docSnap.id === 'active' || data.isActive === true) {
            activeDoc = {
              id: 'active',
              name: data.name || 'My Plan',
              summary: data.summary || '',
              deviceId: data.deviceId || '',
              updatedAt: Number(data.updatedAt) || 0,
              plan: parsed,
            };
          } else {
            const item = {
              id: docSnap.id,
              name: data.name || 'Saved Plan',
              summary: data.summary || '',
              createdAt: Number(data.createdAt) || Date.now(),
              updatedAt: Number(data.updatedAt) || Date.now(),
              savedAt: new Date(Number(data.updatedAt) || Date.now()).toLocaleDateString(),
              plan: parsed,
              isCloud: true,
            };
            snapshots.push(item);
          }
        });

        snapshots.sort((a, b) => b.updatedAt - a.updatedAt);
        this.cloudSnapshots.clear();
        for (const s of snapshots) this.cloudSnapshots.set(s.id, s);
        this.cb.onCloudSnapshotsChanged(snapshots);

        // From this device's saved copy: fine for listing snapshots, but only the server knows
        // whether an active layout exists or which one is newest.
        if (snap.metadata.fromCache) {
          if (this.serverReachable) {
            this.serverReachable = false;
            this._waitForServer();
          }
          return;
        }
        this.serverReachable = true;

        if (activeDoc) {
          this._onServerActive(activeDoc);
        } else if (!this.hasCompletedInitialSync) {
          // First time this account uses HomelessWilliams — upload current local layout & snapshots!
          this.cb.onInitialCloudSeedNeeded();
        }

        this.hasCompletedInitialSync = true;
        if (!this.pushing && !this.sync.dirty) this._setStatus('synced');
      },
      (err) => {
        const code = err?.code || '';
        this.status = 'error';
        if (code === 'permission-denied') {
          this.lastError = 'Firestore permission denied — check security rules.';
        } else if (code === 'failed-precondition' || code === 'not-found') {
          this.lastError = 'Cloud Firestore database not enabled yet in Firebase Console.';
        } else {
          this.lastError = 'Cloud sync paused (offline or unavailable).';
        }
        this.cb.onStatusChange(this.status, this.user, this.lastError);
      }
    );
  }

  _onServerActive(remote) {
    if (this.pushing) {
      this.waitingRemote = remote; // looked at again once the upload finishes
      return;
    }
    if (remote.deviceId === this.deviceId) {
      if (remote.updatedAt > this.sync.base) this._setSync({ uid: this.user.uid, base: remote.updatedAt });
    } else if (!this.sync.dirty) {
      this._setSync({ uid: this.user.uid, base: remote.updatedAt });
      this.cb.onRemoteActivePlan(remote.plan, this.hasCompletedInitialSync);
    } else if (this.sync.uid === this.user.uid && this.sync.base !== remote.updatedAt) {
      this._keepBoth(remote);
      return;
    } else if (this.sync.uid !== this.user.uid) {
      this._openCloudVersion(remote);
      return;
    }
    if (this.sync.dirty && !this.saveTimer) this.pushActive();
  }

  // Edited here and on another device since the last sync: this device's layout stays open.
  _keepBoth(remote) {
    this.savePlanDoc(`other-${remote.updatedAt}`, remote.plan, `${remote.name.slice(0, 62)} (other device)`, remote.summary);
    this._setSync({ base: remote.updatedAt });
    this.cb.onNotify('Your changes are synced. The version from your other device is saved under Plans.', 6000);
    this.pushActive();
  }

  // First sign-in on this device: the account's layout opens and the one drawn here is kept.
  _openCloudVersion(remote) {
    const mine = this.cb.getActivePlan();
    this.savePlanDoc(`device-${Date.now()}`, mine.plan, `${mine.name.slice(0, 62)} (this device)`, mine.summary);
    this._setSync({ uid: this.user.uid, base: remote.updatedAt, dirty: false });
    this.cb.onRemoteActivePlan(remote.plan, false);
    this.cb.onNotify('Opened the layout from your account. The one you had here is saved under Plans.', 6000);
    this._setStatus('synced');
  }

  async signInWithGoogle() {
    if (isOffline()) {
      this.cb.onNotify("You're offline. Your plans are saved on this device; sign in when you're connected.", 4200);
      return;
    }
    if (!this.auth || !this.provider) {
      this.cb.onNotify('Firebase is not initialized yet.');
      return;
    }
    try {
      await signInWithPopup(this.auth, this.provider);
    } catch (err) {
      if (err?.code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(this.auth, this.provider);
        } catch (redirErr) {
          this._handleAuthError(redirErr);
        }
      } else {
        this._handleAuthError(err);
      }
    }
  }

  _handleAuthError(err) {
    const code = err?.code || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
    if (code === 'auth/network-request-failed' && isOffline()) return;
    let msg = 'Could not sign in with Google.';
    if (code === 'auth/unauthorized-domain') {
      msg = 'Add this domain under Firebase Auth → Settings → Authorized domains.';
    } else if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
      msg = 'Enable Google Sign-In in Firebase Console → Authentication.';
    }
    this.status = 'error';
    this.lastError = msg;
    this.cb.onStatusChange(this.status, this.user, msg);
    this.cb.onNotify(msg);
  }

  async signOut() {
    if (!this.auth) return;
    this._stopListener();
    try {
      await signOut(this.auth);
      this._setSync({ uid: null, base: 0 });
      this.cb.onNotify('Signed out — local copy kept on this device');
    } catch {
      this.cb.onNotify('Sign-out failed. Try again.');
    }
  }

  // Called on every change to the layout, whether or not there's a connection or an account.
  markEdited() {
    this.editCount += 1;
    if (!this.sync.dirty) this._setSync({ dirty: true });
    if (this.user) this._schedulePush(SAVE_DELAY_MS);
  }

  _schedulePush(delay) {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    if (this.serverReachable) this._setStatus('syncing');
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      if (this.serverReachable) this.pushActive();
    }, delay);
  }

  // Uploads the open layout. Resolves to true once the server has it.
  pushActive() {
    if (!this.pushing) {
      this.pushing = this._pushActive().finally(() => {
        this.pushing = null;
        const remote = this.waitingRemote;
        this.waitingRemote = null;
        if (remote && this.user && remote.updatedAt > this.sync.base) this._onServerActive(remote);
        else if (this.sync.dirty && this.user && !this.saveTimer) this._schedulePush(RETRY_MS);
      });
    }
    return this.pushing;
  }

  async _pushActive() {
    if (!this.user || !this.db) return false;
    if (!this.serverReachable) {
      this._waitForServer();
      return false;
    }
    const { uid } = this.user;
    const edit = this.editCount;
    const { plan, name, summary } = this.cb.getActivePlan();
    const planJson = JSON.stringify(plan);
    if (planJson.length > MAX_PLAN_JSON_LEN) {
      this.cb.onNotify('Layout is too large to sync to cloud.');
      this._setStatus('error', 'Layout is too large to sync to cloud.');
      return false;
    }

    this._setStatus('syncing');
    try {
      const ref = doc(this.db, 'users', uid, 'plans', 'active');
      // A transaction needs the server, so it can't sit in a queue and overwrite newer work later.
      const result = await runTransaction(this.db, async (tx) => {
        const cur = (await tx.get(ref)).data();
        const curAt = Number(cur?.updatedAt) || 0;
        if (cur && cur.deviceId !== this.deviceId && curAt !== this.sync.base) return { changedElsewhere: true };
        const now = Date.now();
        const createdAt = Number(cur?.createdAt) || now;
        const updatedAt = Math.max(now, createdAt, curAt + 1);
        tx.set(ref, {
          id: 'active',
          name: clampString(name, 1, 80, 'My Plan'),
          summary: clampString(summary, 0, 120, ''),
          isActive: true,
          planJson,
          deviceId: this.deviceId,
          createdAt,
          updatedAt,
        });
        return { updatedAt };
      });
      if (this.user?.uid !== uid) return false;
      // The listener delivers the other device's version next, and _onServerActive sorts it out.
      if (result.changedElsewhere) return false;
      this._setSync({ uid, base: result.updatedAt, dirty: this.editCount !== edit });
      if (!this.sync.dirty) this._setStatus('synced');
      return true;
    } catch (err) {
      if (this.user?.uid !== uid) return false;
      if (err?.code === 'permission-denied') this._setStatus('error', 'Firestore rules blocked save.');
      else if (isOffline() || err?.code === 'unavailable') this._setStatus('offline');
      else this._setStatus('error', 'Could not save to cloud (saved locally).');
      return false;
    }
  }

  // Saves a named snapshot: 'saved', 'queued' (uploads once there's a connection) or false.
  async savePlanDoc(planId, plan, name, summary) {
    if (!this.user || !this.db) return false;
    const safeId = clampString(planId, 1, 64, 'plan');
    const planJson = JSON.stringify(plan);
    if (planJson.length < 2 || planJson.length > MAX_PLAN_JSON_LEN) {
      this.cb.onNotify('Layout is too large to sync to cloud.');
      return false;
    }

    const now = Date.now();
    const createdAt = this.cloudSnapshots.get(safeId)?.createdAt || now;
    const payload = {
      id: safeId,
      name: clampString(name, 1, 80, 'Saved Plan'),
      summary: clampString(summary, 0, 120, ''),
      isActive: false,
      planJson,
      deviceId: this.deviceId,
      createdAt,
      updatedAt: Math.max(now, createdAt),
    };

    try {
      const ref = doc(this.db, 'users', this.user.uid, 'plans', safeId);
      return await this._sendOrQueue(setDoc(ref, payload));
    } catch (err) {
      this._setStatus(
        'error',
        err?.code === 'permission-denied' ? 'Firestore rules blocked save.' : 'Could not save to cloud (saved locally).'
      );
      return false;
    }
  }

  async deletePlanDoc(planId) {
    if (!this.user || !this.db || planId === 'active') return false;
    try {
      await this._sendOrQueue(deleteDoc(doc(this.db, 'users', this.user.uid, 'plans', planId)));
      return true;
    } catch {
      this.cb.onNotify('Could not delete cloud snapshot.');
      return false;
    }
  }

  // Firestore keeps the write on the device right away, but only answers once the server has it.
  async _sendOrQueue(write) {
    const queued = new Promise((resolve) => setTimeout(resolve, this.serverReachable ? SERVER_WAIT_MS : 0, 'queued'));
    const sent = write.then(() => 'saved');
    sent.catch(() => {});
    return Promise.race([sent, queued]);
  }
}
