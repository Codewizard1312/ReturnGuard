# ReturnGuard

![ReturnGuard portfolio banner](assets/branding/linkedin-thumbnail.png)

**Governed Intelligence. Trusted Refunds.**  
An enterprise-inspired, interactive portfolio sandbox for governed e-commerce refunds and fraud-risk triage.

**Author:** Ayush Bhushan · B.Tech CSE (AI/ML)  
**Deployment:** https://returnguard-portfolio.rubyaspen2048.chatgpt.site

## Problem

Returns are an operational workflow, not just a chatbot conversation. Low-risk returns can benefit from automated triage, while ambiguous, costly or suspicious cases require accountable human review. ReturnGuard demonstrates the boundary between a recommendation and a financial action. All orders, evidence flags, customer histories and refunds are synthetic or simulated. No money moves.

## Demonstration

- Customer storefront, shopping cart and simulated checkout
- Order history, return wizard, refund tracking, rating and appeal
- Evidence file fingerprinting (SHA-256 and 64-bit difference hash), near-duplicate matching, minimum image dimensions and file type/size checks
- Ten-stage governed server-side evaluation with trace metadata
- Reviewer queue, risk score, log-odds feature contributions, case decisions with mandatory justification
- Executive metrics derived from session cases, CSV exports
- 30 predefined scenario tests, live expected/actual comparison
- Model registry, versioned policy, governance controls, audit explorer, seven-layer architecture
- Light/dark appearance, responsive navigation, workspace search

## Architecture

```mermaid
flowchart TD
 A[Customer · Reviewer · Admin demo] --> B[Responsive browser UI]
 B --> C[Cloudflare Worker REST API]
 C --> D[Ten-stage deterministic workflow]
 D --> E[Logistic model · Policy · Evidence signals · Governance]
 D --> F[Trace metadata and metrics]
 B --> G[Browser-local sandbox state]
 E --> H[Simulated refund or human checkpoint]
```

The source is dependency-light JavaScript and Python training code. Deployment bundles the client and server evaluation handler into a Worker. This is a deliberate alternative to the requested multi-service production stack: Next.js, FastAPI, Supabase, Groq, LangGraph, OPA, pgvector and Hugging Face are **not provisioned**. No paid service or API key is required. Browser storage is intentionally isolated per origin/browser; it is not a secure database.

## Ten-stage flow

Data Quality Gate → Planner → Intake → Policy RAG (versioned rule retrieval, not vector RAG) → Image (evidence flags) → Behavior (trained model) → Decision → Critic → Explanation → Governance Gate.

The final server evaluation can only produce Auto-approved, Manual review, Priority review or Needs evidence. A simulated reviewer can reject with a written justification. No evaluator can execute a real refund.

| Control | Demo enforcement |
|---|---|
| Auto-refund cap | ₹2,000, catalog-calculated amount |
| Low-risk threshold | ≤25/100, all required checks pass |
| High-risk threshold | >60/100, priority review |
| Eligibility | 30 days and versioned policy |
| Outages, missing policy, model failure | Manual review |
| Missing evidence | Evidence request |
| Prompt injection signals | Human checkpoint |
| No auto-denial | Evaluation outcomes exclude denial |
| Emergency stop | Session flag passed to server evaluation |

The sandbox does not provide trusted identity, production reviewer authorization, database transactions, tamper-evident logs, durable queues, cross-user evidence matching, or real-time external systems. Do not enter personal or payment information.

## Machine learning

`ml/train.py` generates 8,000 synthetic rows with a fixed seed, splits by customer groups (6,000 train / 2,000 test) and compares logistic regression and random forest. The deployed model is serialized coefficient-based logistic regression. Isolation Forest is benchmarked only. Predictive accuracy here is against synthetic labels, not real-world performance.

| Model | Precision | Recall | F1 | ROC-AUC | PR-AUC | Brier |
|---|---:|---:|---:|---:|---:|---:|
| Logistic regression | .737 | .483 | .584 | .809 | .690 | .138 |
| Random forest | .763 | .430 | .550 | .805 | .674 | .141 |

Risk explanations are signed scaled-feature log-odds terms, not SHAP. No damage classifier, pretrained image embedding model or image-manipulation classifier is deployed. Image analysis only checks file attributes and duplicate fingerprints; it cannot establish damage or fraud.

## Run locally

Requires Node.js 24+; Python 3.10+ only to retrain.

```bash
npm test
npm run build
npm run dev
# open http://localhost:3000
```

Optional training:

```bash
python -m pip install -r requirements.txt
npm run train
npm test
npm run build
```

Docker: `docker compose up --build`. No database, API keys or credentials are needed.

## API

| Method | Route | Purpose |
|---|---|---|
| GET | /health | Worker health |
| GET | /api/v1/products | Synthetic catalog |
| GET | /api/v1/policies | Fixed policy version |
| GET | /api/v1/models | Serialized model and metrics |
| GET | /api/v1/scenarios | Scenario definitions |
| POST | /api/v1/returns/evaluate | Run ten-stage evaluation |
| POST | /api/v1/scenarios/run | Evaluate by scenario id |
| POST | /api/v1/reviews/simulate | Simulated reviewer transition |

Example:
```sh
curl -X POST http://localhost:3000/api/v1/returns/evaluate -H "Content-Type: application/json" -d '{"product":"RG-P01","quantity":1,"days":9,"reason":"Size or fit"}'
```

## Validation

- 32 automated Node tests passed, including 30 scenario checks, human rejection guard and HTTP contract.
- Browser preview: customer tracking and scenario lab loaded; 30/30 live scenario outcomes matched.
- Worker bundle and all tested routes returned expected 200 responses.
- GitHub workflow is supplied; hosted CI not claimed unless verified.
- No claim of zero bugs, production certification or external validation.

## Business case (hypothetical)

At 1,000 cases/month, 8 minutes/fully manual review and ₹300/hour, full manual review costs ₹40,000/month. If 40% are safely auto-cleared, theoretical gross handling savings are ₹16,000/month before oversight, evidence review, infrastructure, and error costs. This is a scenario model, not measured commercial savings.

## Roadmap

Secure server-side identity and role authorization; Postgres storage with transaction/idempotency constraints; durable job queue; real policy retrieval; private evidence storage; independent fraud data validation; reviewer dual authorization; measured monitoring, audited deployment and abuse controls.

See [architecture and threat model](docs/SYSTEM_DESIGN.md), [validation report](docs/TEST_REPORT.md), [known limitations](docs/KNOWN_LIMITATIONS.md), [LinkedIn description](docs/LINKEDIN.md).

No third-party proprietary UI was reproduced. Customer tracking was inspired by the supplied screenshot and redesigned using original ReturnGuard branding and generated catalog imagery.
