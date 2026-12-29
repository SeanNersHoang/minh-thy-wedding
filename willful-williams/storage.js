/* The only file that knows where data lives.
   Local is the copy on this device. Account is the online copy; without a Firebase config it never signs in.
   Firestore layout: users/{uid}/progress/{cardId} and users/{uid}/cards/{cardId}.
   ww.synced remembers how far this device has read, so later syncs fetch only what changed. */
const Local = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }
};
const Account = {
  available: !!FIREBASE_CONFIG, uid: null, fb: null,
  /* changed(signedIn) runs at start and on every sign-in or sign-out */
  async start(changed, failed) {
    await null; // let the rest of the app finish loading first
    if (!this.available) return changed(false);
    await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/firebase.js'; s.onload = ok; s.onerror = no; document.head.append(s) });
    this.fb = WWFirebase.connect(FIREBASE_CONFIG);
    this.fb.onUser(u => { this.uid = u ? u.uid : null; changed(!!u) }, failed);
  },
  signIn() { return this.fb.signIn() },
  signOut() { return this.fb.signOut() },
  /* full: everything was read, not just changes. Call done() once the result is safely stored on this device. */
  async load() {
    const uid = this.uid, at = Date.now(), old = Local.get('ww.synced', {}), mark = old.uid === uid ? old : {};
    // A save can land slightly out of order, so look back 10 seconds until the last stamp is 2 minutes old.
    const from = k => { const s = mark[k]; return s && (mark.at - s[0] * 1000 > 12e4 ? s : [s[0] - 10, s[1]]) };
    const [p, c] = await Promise.all(['progress', 'cards'].map(k => this.fb.since(from(k), 'users', uid, k)));
    return { uid, progress: p.found, cards: c.found, full: !mark.uid, done: () => Local.set('ww.synced', { uid, at, progress: p.last, cards: c.last }) };
  },
  /* list of { kind: 'progress' or 'cards', id, value } */
  save(list) { const uid = this.uid; return this.fb.save(list.map(({ kind, id, value }) => ({ path: ['users', uid, kind, id], value }))) }
};
