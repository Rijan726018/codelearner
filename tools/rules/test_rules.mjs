// Firestore rules tests for the Code Auction and the public leaderboard (and a check that the per-user docs stay locked).
// Run from tools/rules (needs Java): npm ci && npm test. firebase.json points the emulator at the repo's firestore.rules.
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc, writeBatch, Timestamp, serverTimestamp, addDoc, collection, getDocs, deleteDoc } from "firebase/firestore";
import { readFileSync } from "fs";
if (!process.env.FIRESTORE_EMULATOR_HOST) console.warn("Run through npm test so the emulator is started.");
const env = await initializeTestEnvironment({ projectId: "demo-codebay", firestore: { rules: readFileSync(new URL("../../firestore.rules", import.meta.url), "utf8"), host: "127.0.0.1", port: 8085 } });
let pass = 0, fail = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log("ok  ", name); } catch (e) { fail++; console.log("FAIL", name, "-", e.message.split("\n")[0]); } };
const db = uid => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();
const lotData = (over = {}) => ({ sellerUid: "sam", sellerName: "Sam", title: "Snake game", desc: "Classic", lang: "python", files: [{ n: "main.py", b: 10 }],
  startBid: 500, endsAt: Timestamp.fromMillis(Date.now() + 3 * 86400000), created: serverTimestamp(), topBid: 0, topUid: "", topName: "", bidCount: 0, status: "live", released: false, ...over });
async function list(uid, id, over = {}, vault = true) { const d = db(uid), b = writeBatch(d);
  b.set(doc(d, "auctions", id), lotData(over)); if (vault) b.set(doc(d, "auctions", id, "vault", "files"), { json: '{"main.py":"print(1)"}' }); return b.commit(); }
async function bid(uid, id, amount, n, opts = {}) { const d = db(uid), b = writeBatch(d);
  b.update(doc(d, "auctions", id), { topBid: amount, topUid: opts.as || uid, topName: "N" + uid, bidCount: n });
  if (!opts.noBidDoc) b.set(doc(d, "auctions", id, "bids", String(opts.docN ?? n)), { uid, name: "N" + uid, amount: opts.docAmount ?? amount, at: serverTimestamp() });
  return b.commit(); }
const admin = async fn => env.withSecurityRulesDisabled(c => fn(c.firestore()));
await env.clearFirestore();

await t("seller lists a lot with its vault", () => assertSucceeds(list("sam", "a1")));
await t("listing without a vault is refused", () => assertFails(list("sam", "a2", {}, false)));
await t("listing for someone else is refused", () => assertFails(list("eve", "a3")));
await t("listing that ends in 10 minutes is refused", () => assertFails(list("sam", "a4", { endsAt: Timestamp.fromMillis(Date.now() + 600000) })));
await t("listing with a pre-set top bid is refused", () => assertFails(list("sam", "a5", { topBid: 900, bidCount: 1, topUid: "sam" })));
await t("listing with an extra field is refused", () => assertFails(list("sam", "a6", { featured: true })));
await t("starting price under $1 is refused", () => assertFails(list("sam", "a7", { startBid: 50 })));
await t("anyone, signed out, can read a lot", () => assertSucceeds(getDoc(doc(db(null), "auctions", "a1"))));
await t("vault can't be added to an existing lot", () => assertFails(setDoc(doc(db("sam"), "auctions", "a1", "vault", "files"), { json: "{}" })));

await t("first bid below the starting price is refused", () => assertFails(bid("ann", "a1", 400, 1)));
await t("signed-out bid is refused", () => assertFails(bid(null, "a1", 500, 1)));
await t("seller can't bid on their own lot", () => assertFails(bid("sam", "a1", 500, 1)));
await t("bid without its bid record is refused", () => assertFails(bid("ann", "a1", 500, 1, { noBidDoc: true })));
await t("bid record with a different amount is refused", () => assertFails(bid("ann", "a1", 500, 1, { docAmount: 99999 })));
await t("bid naming someone else as top bidder is refused", () => assertFails(bid("ann", "a1", 500, 1, { as: "bob" })));
await t("bid that skips the count is refused", () => assertFails(bid("ann", "a1", 500, 2)));
await t("first bid at the starting price is accepted", () => assertSucceeds(bid("ann", "a1", 500, 1)));
await t("the top bidder can't bid against themselves", () => assertFails(bid("ann", "a1", 700, 2)));
await t("raise of less than $1 is refused", () => assertFails(bid("bob", "a1", 550, 2)));
await t("raise of $1 is accepted", () => assertSucceeds(bid("bob", "a1", 600, 2)));
await t("a bid record can't be rewritten", () => assertFails(setDoc(doc(db("bob"), "auctions", "a1", "bids", "2"), { uid: "bob", name: "Nbob", amount: 1, at: serverTimestamp() })));
await t("bidder can't edit the title", () => assertFails(updateDoc(doc(db("ann"), "auctions", "a1"), { title: "Mine now" })));
await t("seller can't withdraw once there are bids", () => assertFails(updateDoc(doc(db("sam"), "auctions", "a1"), { status: "cancelled" })));
await t("seller can't release before the end", () => assertFails(updateDoc(doc(db("sam"), "auctions", "a1"), { released: true })));
await t("seller can read their vault", () => assertSucceeds(getDoc(doc(db("sam"), "auctions", "a1", "vault", "files"))));
await t("top bidder can't read the vault before release", () => assertFails(getDoc(doc(db("bob"), "auctions", "a1", "vault", "files"))));
await t("deal thread is closed while live", () => assertFails(addDoc(collection(db("bob"), "auctions", "a1", "deal"), { uid: "bob", name: "Nbob", text: "hi", at: serverTimestamp() })));
await t("anyone can read the bid history", () => assertSucceeds(getDocs(collection(db(null), "auctions", "a1", "bids"))));

// end the auction
await admin(d => updateDoc(doc(d, "auctions", "a1"), { endsAt: Timestamp.fromMillis(Date.now() - 1000) }));
await t("bid after the end is refused", () => assertFails(bid("ann", "a1", 900, 3)));
await t("winner can post in the deal thread", () => assertSucceeds(addDoc(collection(db("bob"), "auctions", "a1", "deal"), { uid: "bob", name: "Nbob", text: "How do I pay?", at: serverTimestamp() })));
await t("seller can read the deal thread", () => assertSucceeds(getDocs(collection(db("sam"), "auctions", "a1", "deal"))));
await t("outbid bidder can't read the deal thread", () => assertFails(getDocs(collection(db("ann"), "auctions", "a1", "deal"))));
await t("can't post as someone else", () => assertFails(addDoc(collection(db("bob"), "auctions", "a1", "deal"), { uid: "sam", name: "Sam", text: "paid", at: serverTimestamp() })));
await t("winner can't release the files themselves", () => assertFails(updateDoc(doc(db("bob"), "auctions", "a1"), { released: true })));
await t("seller releases after the end", () => assertSucceeds(updateDoc(doc(db("sam"), "auctions", "a1"), { released: true })));
await t("winner reads the vault after release", () => assertSucceeds(getDoc(doc(db("bob"), "auctions", "a1", "vault", "files"))));
await t("outbid bidder still can't read the vault", () => assertFails(getDoc(doc(db("ann"), "auctions", "a1", "vault", "files"))));
await t("seller can't un-release or re-open", () => assertFails(updateDoc(doc(db("sam"), "auctions", "a1"), { released: false })));

await list("sam", "b1");
await t("seller withdraws a lot with no bids", () => assertSucceeds(updateDoc(doc(db("sam"), "auctions", "b1"), { status: "cancelled" })));
await t("nobody can bid on a withdrawn lot", () => assertFails(bid("ann", "b1", 500, 1)));
await t("nobody can delete a lot", () => assertFails(deleteDoc(doc(db("sam"), "auctions", "b1"))));
// leaderboard: public to read, owner-only to write
const entry = (over = {}) => ({ name: "Ann", title: "", xp: 120, level: 2, coins: 40, streak: 3, weekXp: 60, updated: serverTimestamp(), ...over });
await t("a member writes their own leaderboard entry", () => assertSucceeds(setDoc(doc(db("ann"), "boards", "all", "entries", "ann"), entry())));
await t("anyone, signed out, can read the leaderboard", () => assertSucceeds(getDocs(collection(db(null), "boards", "all", "entries"))));
await t("signed out can't write an entry", () => assertFails(setDoc(doc(db(null), "boards", "all", "entries", "ann"), entry())));
await t("nobody writes someone else's entry", () => assertFails(setDoc(doc(db("eve"), "boards", "all", "entries", "ann"), entry())));
await t("entries still can't carry extra fields (like an email)", () => assertFails(setDoc(doc(db("ann"), "boards", "all", "entries", "ann"), entry({ email: "ann@example.com" }))));
// practice time on the board: optional, bounded, and only the six measured sections
const tm = (over = {}) => entry({ secs: 7200, weekSecs: 1800, cats: { learn: 3600, problems: 3600 }, wcats: { problems: 1800 }, self: 600, wk: "w-2026-11-16", ...over });
await t("an entry with practice time is accepted", () => assertSucceeds(setDoc(doc(db("ann"), "boards", "all", "entries", "ann"), tm())));
await t("an entry without practice time still works (older pages)", () => assertSucceeds(setDoc(doc(db("ann"), "boards", "w-2026-11-16", "entries", "ann"), entry())));
await t("weekly time can't exceed all-time time", () => assertFails(setDoc(doc(db("ann"), "boards", "all", "entries", "ann"), tm({ weekSecs: 9000 }))));
await t("weekly time can't exceed a week", () => assertFails(setDoc(doc(db("ann"), "boards", "all", "entries", "ann"), tm({ secs: 900000, weekSecs: 700000 }))));
await t("negative or fractional time is refused", () => assertFails(setDoc(doc(db("ann"), "boards", "all", "entries", "ann"), tm({ secs: -5 }))));
await t("time split can't carry unknown sections", () => assertFails(setDoc(doc(db("ann"), "boards", "all", "entries", "ann"), tm({ cats: { learn: 60, gaming: 999 } }))));
await t("time split values must be whole seconds", () => assertFails(setDoc(doc(db("ann"), "boards", "all", "entries", "ann"), tm({ wcats: { learn: "lots" } }))));
await t("week id must look like a week", () => assertFails(setDoc(doc(db("ann"), "boards", "all", "entries", "ann"), tm({ wk: "always" }))));
await t("only the owner deletes their entry", () => assertFails(deleteDoc(doc(db("eve"), "boards", "all", "entries", "ann"))));
await t("existing per-user docs still work", () => assertSucceeds(setDoc(doc(db("sam"), "users", "sam", "docs", "v2progress"), { json: "{}", updated: serverTimestamp() })));
await t("other people's docs still locked", () => assertFails(getDoc(doc(db("eve"), "users", "sam", "docs", "v2progress"))));

// anonymous usage stats: anyone writes their own day doc; only owners read; nothing personal fits
const sday = "2026-12-07", sv = (over = {}) => ({ f: "2026-12-01", ev: { visit: 1, code: 1 }, pv: 4, dev: "d", upd: serverTimestamp(), ...over });
await t("stats: a visitor (not signed in) writes their own day doc", () => assertSucceeds(setDoc(doc(db(null), "stats", sday, "v", "abcdefgh12345678"), sv())));
await t("stats: and updates it later that day", () => assertSucceeds(setDoc(doc(db(null), "stats", sday, "v", "abcdefgh12345678"), sv({ ev: { visit: 1, code: 1, solve: 1 }, pv: 9 }))));
await t("stats: no extra fields (like an email)", () => assertFails(setDoc(doc(db(null), "stats", sday, "v", "abcdefgh12345679"), sv({ email: "a@b.co" }))));
await t("stats: only known moments", () => assertFails(setDoc(doc(db(null), "stats", sday, "v", "abcdefgh12345679"), sv({ ev: { visit: 1, name: "Ann" } }))));
await t("stats: first-seen can't be after the day", () => assertFails(setDoc(doc(db(null), "stats", sday, "v", "abcdefgh12345679"), sv({ f: "2027-01-01" }))));
await t("stats: ids must be the random kind", () => assertFails(setDoc(doc(db(null), "stats", sday, "v", "ann@example.com"), sv())));
await t("stats: a visitor can't read anyone's stats", () => assertFails(getDocs(collection(db("ann"), "stats", sday, "v"))));
await admin(async d => setDoc(doc(d, "config", "admins"), { uids: ["owner1"] }));
await t("stats: an owner can read them", () => assertSucceeds(getDocs(collection(db("owner1"), "stats", sday, "v"))));
await t("stats: config can't be changed from the site", () => assertFails(setDoc(doc(db("owner1"), "config", "admins"), { uids: ["owner1", "eve"] })));
await t("stats: a non-owner can't read config", () => assertFails(getDoc(doc(db("eve"), "config", "admins"))));
console.log(`\n${pass} passed, ${fail} failed`);
await env.cleanup(); process.exit(fail ? 1 : 0);
