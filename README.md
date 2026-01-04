# DemoMed Assessment

A TypeScript-based assessment demonstrating API integration, data processing, and risk scoring capabilities.

## Features

- **API Integration**: Fetch patient data with pagination and retry logic
- **Data Normalization**: Handle inconsistent data formats
- **Risk Scoring**: Apply clinical rules (BP, temperature, age)
- **Data Quality**: Track and report data quality issues
- **Submission**: Format and submit results

## Setup

```bash
npm install
```

## Run

```bash
npm run dev
```

## Build

```bash
npm run build
npm start
```

## Project Structure
- `src/config/` - Configuration and environment loading
- `src/features/` - Feature-first organization (patients, risk-scoring, submission)
- `src/lib/` - Shared utilities (http client, logging, utils)
- `src/pipeline/` - Main assessment orchestration
- `mian.ts` - Entry point
