# Offence Lab: Cybersecurity on Offence

A small, front-end-only learning project that shows how common attacks work, so learners can understand how to defend against them. Built for the **IBM SkillsBuild ICT Academy** cybersecurity course.

> All demos are simulations running in the browser on fake data. No real systems, networks or credentials are involved.

## Modules

| Module | What it teaches |
|---|---|
| Phishing spotter | Find 5 red flags in a fake email (look-alike domain, urgency, generic greeting, mismatched link, double-extension attachment) |
| SQL injection simulator | See how joining user input into a query lets an attacker change its meaning, then switch on **defender mode** to see a parameterised query stop it |
| Password cracking estimator | Learn how length and character variety change brute-force time |
| Attack and defence sheet | Quick reference for phishing, SQLi, XSS, brute force and man-in-the-middle |

## Tech stack

HTML, CSS and vanilla JavaScript. No frameworks, no build step, no dependencies.

## Run it

1. Download or clone this repository.
2. Open `index.html` in any modern browser.

## Host it free on GitHub Pages

Repository **Settings > Pages > Deploy from a branch > main > / (root)** > Save.

## Project structure

```
offence-lab/
├── index.html   # page structure and content
├── style.css    # styling
├── script.js    # all simulations
├── TESTING.md   # input/output test cases
└── README.md
```

## Learning outcomes

- Explain how phishing, SQL injection and brute-force attacks work at a conceptual level
- Pair every attack with a practical defence
- Understand why the attacker mindset improves defensive design

## Ethics

Only test systems you own or have explicit written permission to test. This project is for education only.

## Possible extensions

- Add an XSS demo with output encoding
- Add a quiz with score tracking
- Add a "report" page summarising what the learner found

## License

MIT
