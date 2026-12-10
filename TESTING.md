# Test Cases: Input and Output Checking

All cases were run against the project's `script.js` logic. Every result matched the expected output.

## 1. SQL injection simulator

Valid user for the demo: `priya` / `tamil123`

| # | Username | Password | Defender mode | Expected output | Result |
|---|---|---|---|---|---|
| 1 | `priya` | `tamil123` | Off | Logged in as priya with valid credentials | Pass |
| 2 | `priya` | `wrong` | Off | Login failed. Wrong username or password | Pass |
| 3 | `admin'--` | `x` | Off | Logged in as admin, password check bypassed | Pass |
| 4 | `x` | `' OR '1'='1` | Off | Logged in as admin, password check bypassed | Pass |
| 5 | `x'` | `x` | Off | SQL syntax error (stray quote breaks the query) | Pass |
| 6 | `admin'--` | `x` | On | Login failed, injection has no effect | Pass |
| 7 | `x` | `' OR '1'='1` | On | Login failed, injection has no effect | Pass |
| 8 | `priya` | `tamil123` | On | Logged in as priya with valid credentials | Pass |

## 2. Password cracking estimator

Assumption: 10 billion guesses per second, average case (half the search space).

| # | Input | Character pool | Entropy | Time to crack | Result |
|---|---|---|---|---|---|
| 1 | `password` | 26 | 37.6 bits | Instantly (common wordlist password) | Pass |
| 2 | `abc` | 26 | 14.1 bits | Less than a second | Pass |
| 3 | `tamil123` | 36 | 41.4 bits | 2 minutes | Pass |
| 4 | `Tamil@2026` | 95 | 65.7 bits | 95 years | Pass |
| 5 | `Tr0ub4dor&3xyzQ` | 95 | 98.5 bits | 735 billion years | Pass |
| 6 | (empty) | - | - | - (display resets) | Pass |

## 3. Phishing spotter

| # | Action | Expected output | Result |
|---|---|---|---|
| 1 | Click one real red flag | Found 1 of 5 red flags, item turns green with its reason | Pass |
| 2 | Click the harmless footer | Wrong guesses: 1, item turns grey with "Not a red flag" | Pass |
| 3 | Click the same item twice | Counted once only | Pass |
| 4 | Click all 5 real flags | Found 5 of 5, success message shown | Pass |
| 5 | Click "Show what I missed" | Unfound red flags turn yellow with reasons | Pass |
| 6 | Click "Start again" | Score back to 0 of 5, all marks and notes cleared | Pass |

## Bug found and fixed during testing

A valid login in vulnerable mode wrongly said the password check was bypassed. The app now tracks whether an injection pattern was actually used and shows the bypass message only then (case 1 above).

## Second bug found and fixed

The "more than a trillion years" label appeared for anything above 1e12 seconds (about 31,700 years). The threshold is now 1e12 years, and very large values are shown in millions or billions of years.

## Notes

- Everything is a simulation on fake data. No real database or network is used.
- Run order: open `index.html`, try each case above manually, and compare with the expected output column.
