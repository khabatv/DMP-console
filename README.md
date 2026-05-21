# IGZ-DMP — Horticultural Research Experimental Design & Statistical Analysis Tool

A comprehensive desktop-grade consultant application for designing experiments and performing statistical validity planning in research, following standardized IGZ methodologies.

This tool helps researchers design randomized protocols, calculate statistical sample size power, audit protocol design patterns, and preview experimental layouts in interactive spatial charts.

---

## Key Features

- **Phase-by-Phase Protocol Planner**: Structured wizard guiding researchers through defining Objectives, Power & Size Calculations, Blocking/Randomization, Visual Layout Setup, and final protocol reports.
- **Statistical Power Analysis**: Built-in sample size Estimator based on effect ratios ($\beta = 0.80$, $\alpha = 0.05$).
- **Spatial Grid Randomization Engine**: Live interactive rendering of treatment locations for Randomized Complete Block Designs (RCBD), Completely Randomized Designs (CRD), Split-Plot Designs, and Nested models.
- **Interactive Visualizations**: High-quality analytical distribution and replication graphics powered by Recharts (`recharts`) and custom interactive SVG blocks.
- **Automated Protocol Audit (Integrity Checks)**: Instantly detects experimental layout risks (such as missing control groups, insufficient statistical power, or non-optimal replication distributions in stratified environments).
- **Research Advisor Chat**: On-demand parameter suggestion companion to refine experimental designs against horticultural guidelines.
- **Full Project Lifecycle Data Export**: Local project persistence support (`.json`) and printer-friendly protocol sheet compile stylesheets limiters (`@media print`).

---

## Technology Stack

The project lies on a modern, highly responsive frontend tech stack:

- **Framework**: [React 19](https://react.dev/) — Functional components with safe declarative state systems.
- **Build Tool**: [Vite](https://vite.dev/) — For extremely fast bundling and instant startup.
- **Type Checker**: [TypeScript](https://www.typescriptlang.org/) — End-to-end static typing for scientific integrity safety.
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) — Clean, semantic, mobile-first responsive design framework.
- **Animations**: [Motion](https://motion.dev/) — Subtle, staggered micro-animations for UX guide tracking patterns.
- **Charts**: [Recharts](https://recharts.org/) — Dynamic svg data modeling for experimental analysis.
- **Icons**: [Lucide React](https://lucide.dev/) — Clean, consistent, and recognizable laboratory iconography.

---

## Quick Start

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) (version 18 or high-density LTS variants) and `npm` installed.

### Installation

1. Clone the repository into your local workspace:
   ```bash
   git clone https://github.com/your-username/igz-dmp.git
   cd igz-dmp
   ```

2. Install the production and development dependencies:
   ```bash
   npm install
   ```

3. Setup environment configuration:
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` to supply your private security token for the research advisor chatbot companion feature (e.g. `GEMINI_API_KEY`).*

### Development Mode

Run the local development server:
```bash
npm run dev
```

The application will be accessible at: `http://localhost:3000`

### Distribution Build

Compile the production-ready optimized assets:
```bash
npm run build
```

This commands builds optimized static assets into the `/dist` directory, ready to be served by any static hosting service.

---

## Author & Contact

This project is designed and built by **Khabat Vahabi** at the **SSP** within the **IGZ** (Leibniz Institute of Vegetable and Ornamental Crops).

For statistical consulting, research requests, or technical inquiries, please reach out to:
- **Email**: [vahabi@igzev.de](mailto:vahabi@igzev.de)

---

## License

This project is licensed under the Apache License, Version 2.0. See the [LICENSE](LICENSE) file for the full license terms.
