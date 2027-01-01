<div align="center">

# 🌿 EcoTrace

**Small everyday choices. A clearer picture of your carbon footprint.**

An interactive carbon footprint estimator designed around Indian households.

`React` · `Vite` · `Tailwind CSS` · `Recharts`

[Features](#features) • [Getting started](#getting-started) • [How it works](#how-it-works) • [Privacy and limitations](#privacy-and-limitations)

</div>

> **Demo status:** run locally using the setup instructions below. No public application URL is currently verified.

---

## Overview

EcoTrace helps people explore how transport, home energy, diet and shopping habits contribute to their estimated annual carbon footprint. It turns questionnaire responses into visual insights and practical suggestions for more sustainable choices.

Built independently for **Prompt Wars Virtual**, organised by Google for Developers × Hack2skill.

## Features

| Feature | What it does |
| --- | --- |
| Footprint assessment | Estimate annual CO₂ emissions across four lifestyle categories. |
| Interactive dashboard | Visualise category breakdown and progress using charts. |
| Personalised actions | Get suggestions and track completed actions over time. |
| What-if simulator | Compare the estimated effect of alternative habits. |
| Local demo profiles | Explore and save demo progress in a single browser without a backend. |
| Translation | Translate the page using the available Google Translate widget. |

## Getting started

**Requirements:** Node.js 20.19+ or 22.12+ and npm.

```bash
git clone https://github.com/Lakshita1807/EcoTrace.git
cd EcoTrace
npm ci
npm run dev
```

Open the local URL printed by Vite. Alternatively, build and preview the static app:

```bash
npm run build
npm run preview
```

To run the configured Docker image locally:

```bash
docker build -t ecotrace .
docker run --rm -p 8080:8080 ecotrace
```

Visit `http://localhost:8080`.

## How it works

```text
Lifestyle questionnaire → Footprint calculator → Dashboard
                                      ↓
                             Suggested actions
                                      ↓
                           Simulator and progress
```

- **Frontend:** React components, Tailwind CSS and Lucide icons.
- **Visualisations:** Recharts.
- **Calculations:** JavaScript estimation logic in `src/utils/calculator.js`.
- **Persistence:** browser local storage.
- **Container:** Docker and Nginx.

## Project structure

```text
src/
├── components/     # Questionnaire, dashboard, actions and simulator
├── utils/          # Carbon calculations
├── App.jsx         # App state and navigation
└── main.jsx        # React entry point
public/             # Static assets
Dockerfile          # Container build
nginx.conf          # Static-site serving
```

## Privacy and limitations

- Emission figures are estimates, not measured or certified reductions.
- Demo accounts are browser-local and do not provide secure production authentication. Do not enter real passwords or confidential information.
- Browser storage may be cleared or accessed by anyone using the same browser profile. Data does not sync between devices.
- Third-party page translation and font services may make external network requests.
- For security reporting, see [SECURITY.md](SECURITY.md).

## Author

**Lakshita Jain** · B.Tech Artificial Intelligence & Data Science · [GitHub](https://github.com/Lakshita1807)
