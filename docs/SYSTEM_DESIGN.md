# System and deployment design
Seven layers are visible in the architecture page. The application server evaluates requests synchronously in a stateless Worker. Browser storage keeps demonstration records; no trusted authentication or shared persistence. Stages are sequential deterministic functions with a portable classifier. There is no LLM gateway, MCP server, OPA, external RAG or payment provider running. Every trace records stage, version, cumulative time, findings, status and zero LLM tokens/cost.

## Threat model
Untrusted inputs: JSON, free-form comments, browser evidence files and local state. Catalog pricing is recomputed on the server; invalid inputs, injection-like text, absent policies and failed model/governance flags route to review. API requires JSON and limits body size; CSP blocks external scripts and objects. Evidence images are processed in browser and hashes are local, not uploaded. Browser identity can be manipulated; reviewer route explicitly simulates transitions, not authorization. No high-stakes use. Future work: scoped JWT, row-level security, durable transaction and retry state, replay protection, rate limit, verified policy signing, role policies, adversarial testing, real input authentication.

## Zero additional spend
No subscriptions, GPUs, API keys or cloud database provisioned. Hosted using existing ChatGPT site capabilities. This does not guarantee perpetually free hosting or future availability. Local development requires only Node; training is CPU-only.

## Incident response
Stop session auto-approval with emergency switch. If observed scoring or policy bug, pause the demo, isolate affected inputs and run scenarios; correct code, rerun tests, publish version. Do not treat sandbox records as real financial transactions.
