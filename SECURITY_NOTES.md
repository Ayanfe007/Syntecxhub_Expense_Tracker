# 🛡️ SECURITY_NOTES.md — The analyst's view of this project

> You're doing a web-dev internship, but your goal is **security analyst**. This file
> is your bridge: every section connects something in this app to a real-world
> security concept, with a hands-on test you can run.

---

## 1. XSS — the #1 web attack (and why React helps)

**What it is:** Cross-Site Scripting = an attacker gets your *browser* to run *their* script, on *your* site, in *your* users' sessions. If the script runs on a banking site, it can read the logged-in session cookie and *be* the user.

**Where it happens here:** the `description` field is free-text user input. The classic stored-XSS attack: attacker submits

```
<img src=x onerror="alert('pwned')">
```

If the app renders that as raw HTML, every visitor's browser executes the `onerror` script.

**Why React saves you (by default):** React escapes text. `{expense.description}` is rendered as text, never parsed as HTML. The dangerous API is `dangerouslySetInnerHTML` — its name is literally the warning.

**▶ Run this test:** add an expense whose description is `<img src=x onerror="alert(1)">`. No alert = React is doing its job.

**Analyst takeaways:**
- When auditing any React app, **grep for `dangerouslySetInnerHTML`**. Every hit with user data is a finding.
- Same idea applies to your future backend: escaping is done by the *framework* by default, but only if you don't opt out.
- XSS also comes in **reflected** (payload in the URL) and **DOM-based** (payload in `location.hash`, never even reaches the server) flavors — learn to recognize all three.

---

## 2. Input validation ≠ security (defense in depth)

**The mental model — trust boundaries:** your React app and your backend live on *different sides of a trust boundary* (the network). Everything crossing that boundary is untrusted. The user's browser is *not* your ally — it's the attacker's weapon. Anyone can bypass your form: DevTools, `curl`, a scripted bot.

**▶ Run this test (console in the browser):**
```js
fetch('/api/expenses', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ description: 'x', amount: -500000, category: 'x' })
})
```
Notice: nothing at the network layer stopped your request. (Our mock API only accepts GET — but a real API without server-side validation would accept that negative amount.)

**The layers in this app (defense in depth):**
1. HTML attributes (`type="number"`, `min`, `step`) — UX layer, trivially bypassed
2. JS validation in `handleSubmit` — UX + first gate
3. **Server-side validation — missing here because it's a mock API. In a real app this layer is MANDATORY.**

**Analyst takeaway:** a pentester doesn't fight the form; they fight the API. "Client-side validation" is not a security control — say this in interviews, it impresses.

---

## 3. You cannot trust API responses either

The fetch at `useEffect` pulls `SEED_EXPENSES` and renders `expense.amount` etc. If a real API were compromised (or a malicious CDN served poisoned data), a `<script>` in the payload is neutralized by React's escaping — but an *evil* URL or an absurd amount would render fine.

**Analyst takeaway:** validate at every boundary, not just the input boundary. This is the same reason SOC analysts treat **any** external feed (threat intel, reputation lists) as untrusted until checked.

---

## 4. Where do we store data? (client-side storage risks)

This app keeps expenses in **memory only** (state) — refresh and they're gone. A real version might use `localStorage`. As a future analyst, know this about `localStorage`:

- **XSS can read it.** Any script running on your origin can do `localStorage.getItem(...)`. Session cookies with `HttpOnly` cannot be read by JS — that's why `HttpOnly` matters.
- Never store tokens/secrets in `localStorage` for that reason (OWASP explicitly warns against it).
- `localStorage` is per-origin — a subdomain takeover or XSS on any page of the origin exposes it.

**Related concept — the OWASP Top 10:** most app vulnerabilities boil down to a handful of patterns. This project has touched three already: **A03 Injection** (XSS), **A01 Broken Access Control** (delete any id without authorization — see below), and **A02 Cryptographic Failures** (data at rest — see the password-manager task in the security track).

---

## 5. Authorization: can you delete someone else's expense?

`handleDeleteExpense(id)` filters by id and *any* caller can delete *any* id. In a multi-user app, the server must check: *does this expense belong to the requester?* Our app has no auth at all — fine for a single-user local demo, a **critical** gap in a real product (this is **IDOR** — Insecure Direct Object Reference — a top bug class in bug-bounty hunting).

**▶ Test idea:** open DevTools and call the delete logic with an id you don't own — nothing stops you, because the client is the only authority. In a real app the *server* would reject it.

---

## 6. Dependency hygiene & supply chain

`package.json` + `package-lock.json` declare every third-party package. Attackers attack this: **typosquatting** (register `vitee` vs `vite`), **dependency confusion** (private package names published publicly), and **compromised maintainers** (the `event-stream` incident — a legitimate package got owned and shipped a bitcoin stealer).

**Habits to build now:**
- `npm audit` before shipping — free CVE scanning
- `npm ls` to see what's actually installed
- Pin exact versions in `package-lock.json` (committed, not gitignored)
- Never install a package you haven't read about; prefer well-known names

**▶ Run it:** `npm audit` in the project root. Clean report = no known CVEs in the tree. (Keep it that way.)

---

## 7. How a real attacker would approach THIS app

Walk this path in your head — it's the skeleton of every web pentest:

1. **Recon:** browse the app, note the API endpoint `/api/expenses`, the headers, the stack (Vite/React — visible in `index.html` and devtools).
2. **Map the attack surface:** form fields, the search box, the delete buttons, the API call.
3. **Probe:** send malformed input (long strings, weird types, negative numbers, HTML/JS payloads) → our validation blocks some, React escaping blocks the rest — *in the UI*. But the API has no validation layer → **finding: missing server-side validation**.
4. **Test for IDOR/auth:** can I act on data that isn't mine? (Demo: yes — no auth.)
5. **Check the client:** DevTools → Network → inspect requests & responses; check for secrets in code, storage, or headers.

**Your first mental tool as an analyst is exactly this checklist.** Real SOCs use MITRE ATT&CK for the same idea at a bigger scale.

---

## 8. The security-track connection (your next projects)

Everything you just learned is directly upstream of the *other* internship group's projects:

| Security concept | Where it reappears |
|---|---|
| Trust boundaries & input validation | In the **Password Manager**: validate master-password strength, never log secrets |
| Crypto failures (A02) | Password manager *is* the crypto project (AES-256-GCM, key derivation, salt) |
| Logging & anomaly detection | **Port Scanner**: which ports are open = which services are exposed; analysts use nmap for exactly this |
| OWASP Top 10 | Read it once. It's the shared language of web security interviews |

---

## Final analyst advice

> "Amateurs hack systems, professionals hack **trust**." — every breach is a chain of
> small trust assumptions: trusting user input, trusting the client, trusting dependencies,
> trusting the network. Every exercise in this internship that makes you *question a
> trust assumption* is security training, even when the assignment says "web development."
