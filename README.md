# ReSeat: give back a train berth by voice

**Theme:** Public infrastructure and civic services

A confirmed Tatkal ticket refunds **nothing** when cancelled. So does any confirmed ticket cancelled within 4 hours of departure. Passengers who can't travel just don't show up, and the berth leaves empty while RAC and waitlisted passengers on the same train are left behind.

ReSeat lets the passenger **give the berth back by speaking**, in Hindi or English:

1. Press the mic. ReSeat lists your trips ("Mumbai, Kolkata, Chennai"). Say which one you can't make: "मुंबई वाली". No PNR to remember (a spoken PNR also works). One sentence can carry the question too: "Mumbai wali, kab tak lauta sakte hain?"
2. ReSeat reads back the train, date, coach and berth, and says out loud what you get: **if you cancel** vs **if you give it back** (ordinary refund + pilot bonus).
3. Ask anything, out loud: "kitna paisa milega?", "train kab hai?", "berth kisko milegi?", "kab tak lauta sakte hain?", "refund zero kyun?". ReSeat answers from your ticket. A question never gives the berth away.
4. Say **"haan"** or **"nahi"**. On "haan", the berth returns to the railway's own waiting list and you get a reference number.

No tapping through forms. Typing is there only as a fallback.

## Two ways in

- **Voice (primary):** `/#/speak`. For people who can't or don't want to read and type. Everything above, by speaking.
- **Typed screens**, same rules, for people who prefer them:
  - *Hand back a seat* (`/#/release`): PNR, OTP check, value, confirm, live status.
  - *Find a seat* (`/#/find`): search a route, pick a returned berth, book it as a new ticket issued by the railway.

## Run it

```bash
docker compose up
```

Open http://localhost:8080 **in Chrome or Edge**, press **"Give back my berth by voice"** (or open `/#/speak`), and allow the microphone.

- **No API keys and no `.env` needed.** Speech recognition and speech output use the browser's built-in Web Speech API. `.env.example` lists the only optional variable (`PORT`).
- Firefox has no speech recognition. The app says so and offers typing instead.
- Live demo: https://reseat-app.vercel.app (voice screen: https://reseat-app.vercel.app/#/speak)

Without Docker:

```bash
npm ci
npm run dev     # http://localhost:5173
npm test        # 107 unit tests
```

## Demo PNRs

All data is synthetic. Every PNR below is fake.

| PNR | What happens |
|---|---|
| 4527891023 | Confirmed Tatkal: cancelling returns ₹0, giving back returns the full fare |
| 6812340099 | Confirmed general quota: refund depends on time to departure |
| 8890457711 | Confirmed general quota |
| 2200110044 | Waitlisted: no berth to give back (ReSeat explains why) |

## How it works

| Part | File |
|---|---|
| Speech in/out (browser, no key) | `src/voice/useSpeech.ts` |
| Understanding speech: spoken questions (refund, time, coach, chart deadline, how, why); PNR in digits, Hindi/English number words, Devanagari numerals; haan/nahi (a "nahi" always wins, so a confused answer never gives a ticket away) | `src/voice/parse.ts` + tests |
| What ReSeat says, in Hindi and English | `src/voice/script.ts` + tests |
| The voice screen | `src/pages/Voice.tsx` |
| Refund rules (Railway Refund Rules 2015, Tatkal rule) | `src/domain/refundRules.ts` |
| Pilot fund: money is reserved **before** it is offered, never promised beyond the fund | `src/domain/ledger.ts` + tests |

## What is real and what is proposed

- **From published rules:** every cancellation-refund figure.
- **Our proposal:** returning a berth for an early-return bonus, and the pilot fund that pays it. This would need a change to the refund rules. It is presented as a proposal.
- **Synthetic:** every passenger, PNR, fare and payment.
- **Not built yet:** fraud control, real IRCTC/PRS integration, phone-call (IVR) access, more Indian languages.

ReSeat is an independent prototype. It is not affiliated with Indian Railways, IRCTC or any government body.

## Licence

MIT
