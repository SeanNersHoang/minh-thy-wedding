// HomelessWilliams — Firebase Auth (Google Sign-In) & Real-Time Cloud Firestore Sync
// Data path: users/{uid}/plans/{planId} (strictly isolated per signed-in user via firestore.rules).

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
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const MAX_PLAN_JSON_LEN = 395000;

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
    this.status = 'signed_out'; // 'signed_out' | 'syncing' | 'synced' | 'error'
    this.lastError = '';
    this.unsubPlans = null;
    this.saveTimer = null;
    this.activeCreatedAt = null;
    this.cloudSnapshots = new Map(); // planId -> { id, name, summary, createdAt, updatedAt, plan }
    this.hasCompletedInitialSync = false;

    try {
      this.app = initializeApp(firebaseConfig);
      this.auth = getAuth(this.app);
      this.db = getFirestore(this.app);
      this.provider = new GoogleAuthProvider();
      this.provider.setCustomParameters({ prompt: 'select_account' });

      // Handle redirect result if mobile browser fell back to redirect sign-in
      getRedirectResult(this.auth).catch((err) => {
        this._handleAuthError(err);
      });

      onAuthStateChanged(this.auth, (user) => {
        this._onAuthUserChanged(user);
      });
    } catch {
      this.status = 'error';
      this.lastError = 'Could not initialize cloud sync.';
      this.cb.onStatusChange(this.status, this.user, this.lastError);
    }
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
    this.activeCreatedAt = null;
    this.cloudSnapshots.clear();
    this.hasCompletedInitialSync = false;

    if (!this.user) {
      this.status = 'signed_out';
      this.lastError = '';
      this.cb.onStatusChange(this.status, null, '');
      this.cb.onCloudSnapshotsChanged([]);
      return;
    }

    this.status = 'syncing';
    this.lastError = '';
    this.cb.onStatusChange(this.status, this.user, '');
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
  }

  _startListener() {
    if (!this.user || !this.db) return;
    const plansCol = collection(this.db, 'users', this.user.uid, 'plans');
    this.unsubPlans = onSnapshot(
      plansCol,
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
              createdAt: Number(data.createdAt) || Date.now(),
              updatedAt: Number(data.updatedAt) || Date.now(),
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

        if (activeDoc) {
          this.activeCreatedAt = activeDoc.createdAt;
          const fromOtherDevice = activeDoc.deviceId !== this.deviceId;
          if (!this.hasCompletedInitialSync || fromOtherDevice) {
            this.cb.onRemoteActivePlan(activeDoc.plan, this.hasCompletedInitialSync);
          }
        } else if (!this.hasCompletedInitialSync) {
          // First time this account uses HomelessWilliams — upload current local layout & snapshots!
          this.cb.onInitialCloudSeedNeeded();
        }

        this.hasCompletedInitialSync = true;
        this.status = 'synced';
        this.lastError = '';
        this.cb.onStatusChange(this.status, this.user, '');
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

  async signInWithGoogle() {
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
      this.cb.onNotify('Signed out — local copy kept on this device');
    } catch {
      this.cb.onNotify('Sign-out failed. Try again.');
    }
  }

  scheduleActiveSave(plan, summary) {
    if (!this.user || !this.db) return;
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.status = 'syncing';
    this.cb.onStatusChange(this.status, this.user, '');
    this.saveTimer = setTimeout(() => {
      this.savePlanDoc('active', plan, plan.meta?.name || 'Active Plan', summary, true);
    }, 900);
  }

  async savePlanDoc(planId, plan, name, summary, isActive = false) {
    if (!this.user || !this.db) return false;
    const safeId = clampString(planId, 1, 64, 'active');
    const planJson = JSON.stringify(plan);
    if (planJson.length < 2 || planJson.length > MAX_PLAN_JSON_LEN) {
      this.cb.onNotify('Layout is too large to sync to cloud.');
      return false;
    }

    const now = Date.now();
    const existing = isActive ? null : this.cloudSnapshots.get(safeId);
    const createdAt = isActive
      ? this.activeCreatedAt || now
      : existing?.createdAt || now;
    const updatedAt = Math.max(now, createdAt);

    const payload = {
      id: safeId,
      name: clampString(name, 1, 80, 'Saved Plan'),
      summary: clampString(summary, 0, 120, ''),
      isActive: safeId === 'active',
      planJson,
      deviceId: this.deviceId,
      createdAt,
      updatedAt,
    };

    try {
      this.status = 'syncing';
      this.cb.onStatusChange(this.status, this.user, '');
      const ref = doc(this.db, 'users', this.user.uid, 'plans', safeId);
      await setDoc(ref, payload);
      if (isActive) this.activeCreatedAt = createdAt;
      this.status = 'synced';
      this.lastError = '';
      this.cb.onStatusChange(this.status, this.user, '');
      return true;
    } catch (err) {
      const code = err?.code || '';
      this.status = 'error';
      this.lastError =
        code === 'permission-denied'
          ? 'Firestore rules blocked save.'
          : 'Could not save to cloud (saved locally).';
      this.cb.onStatusChange(this.status, this.user, this.lastError);
      return false;
    }
  }

  async deletePlanDoc(planId) {
    if (!this.user || !this.db || planId === 'active') return false;
    try {
      const ref = doc(this.db, 'users', this.user.uid, 'plans', planId);
      await deleteDoc(ref);
      return true;
    } catch {
      this.cb.onNotify('Could not delete cloud snapshot.');
      return false;
    }
  }
}
