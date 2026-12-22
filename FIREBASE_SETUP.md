# Setting Up Live High Scores & 20–30 Player Rooms (Firebase)

Your Wedding Game Show works out of the box in **Local Multi-Tab Demo Mode** (open `host.html` in Tab 1 and `game.html` in Tab 2 to test live sync immediately).

To go **LIVE across 20–30 real guest phones** at your wedding for **$0** (no credit card required), follow these 4 quick steps:

## Step 1: Create a Free Firebase Project (~1 minute)
1. Visit [console.firebase.google.com](https://console.firebase.google.com) and sign in with your Google account.
2. Click **Create a project** → name it `minh-thy-wedding` → disable Google Analytics (optional) → **Create project**.
   - Stays on the **Spark (Free)** plan automatically (supports up to 100 simultaneous phone connections and 10 GB/month download—way more than enough for 30 guests!).

## Step 2: Turn On Realtime Database
1. In the left sidebar, click **Build → Realtime Database**.
2. Click **Create Database**.
3. Pick the closest region (e.g., **Singapore `asia-southeast1`** for Ho Chi Minh City, or **United States**).
4. Choose **Start in test mode** and click **Enable**.
5. Copy the database URL at the top of the data viewer—it looks like:
   `https://minh-thy-wedding-default-rtdb.asia-southeast1.firebasedatabase.app`

## Step 3: Paste Your URL Into `js/firebase-config.js`
Open `js/firebase-config.js` and paste your URL:
```js
window.FIREBASE_CONFIG = {
  databaseURL: 'https://minh-thy-wedding-default-rtdb.asia-southeast1.firebasedatabase.app'
};
```
Then commit & push to GitHub:
```powershell
cd C:\Users\minhh\minh-thy-wedding
git add js/firebase-config.js
git commit -m "Connect Firebase Realtime Database for live wedding game"
git push
```

## Step 4: Recommended Database Rules (Optional Safety)
In Firebase Console → **Realtime Database → Rules**, you can paste these rules so only rooms and high scores can be written and nobody can wipe unrelated paths:
```json
{
  "rules": {
    "rooms": {
      "$roomCode": {
        ".read": true,
        ".write": true
      }
    },
    "highscores": {
      "$board": {
        ".read": true,
        ".write": true
      }
    }
  }
}
```
*(After the wedding, flip `.write` to `false` to freeze your final wedding leaderboard forever!)*

---

## How to Run the Game at the Reception
1. Connect a laptop to the projector/TV and open `https://minhthywedding.com/host.html`.
   It creates a room and shows a big QR code plus a live Top 10 leaderboard.
2. Guests scan the QR code (it opens `game.html?room=XXXX`), type their name and tap **Start**. Guests who can't scan type `minhthywedding.com/play` and enter the room code.
   Everyone plays at their own pace: 12 questions + 2 mini-games, about 4–5 minutes.
   Score = accuracy + speed. One scored game per phone; a reload resumes where they left off.
3. Scores appear on the big screen as each round finishes.
4. When you're ready, click **Reveal winners 🏆** to freeze the standings and show the podium.
   (**Live board** goes back; **New room** starts over with a new QR code.)

### Practice / test play
Open `host.html?room=TEST` (any room code starting with TEST is a practice room):
players can replay as many times as they like, and it never touches the real game room.
