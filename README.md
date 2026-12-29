# OrbitPay x402 v2 — AI Agent Commerce & Stellar Testnet Hub

> Built for **Stellar Hacks: Full Orbit 2026** (DoraHacks)

## Architecture

```mermaid
sequenceDiagram
    participant Agent as Autonomous AI Agent
    participant Worker as Cloudflare Worker (x402 Gate)
    participant Stellar as Stellar Testnet / Horizon
    participant Soroban as Soroban Escrow Contract

    Agent->>Worker: GET /api/v1/ai-research
    Worker-->>Agent: HTTP 402 Payment Required (0.01 XLM, memo: x402-orbit-pay)
    Agent->>Stellar: Sign & Submit TX (or deduct Soroban Escrow)
    Agent->>Worker: Retry GET with header X-PAYMENT-TX: <tx_hash>
    Worker->>Stellar: Verify TX on horizon-testnet.stellar.org
    Worker-->>Agent: HTTP 200 OK + AI Research Payload
```

## What's Included
- **`index.html`** — Complete single-file frontend dashboard:
  - Live **Horizon Testnet** telemetry (ledger sequence, protocol version, base fee).
  - **Fresh Keypair Generator** (`stellar-sdk`) + real **Friendbot Faucet** + live balance check.
  - **x402 Payment Engine** supporting both interactive simulation and live **Cloudflare Worker** HTTP 402 verification.
  - **'26 Mixtape RWA & Stablecoin Router** with live `/paths/strict-send` lookup and Chart.js yield benchmark.
- **`worker.js`** — Free **Cloudflare Worker** implementing a real `HTTP 402 Payment Required` API gate verified directly against Horizon Testnet.
- **`contracts/lib.rs`** — **Soroban (Rust)** prepaid AI Agent Escrow smart contract (`init`, `deposit`, `charge_x402`, `balance`).

## Zero-Cost Deployment (2 Minutes)
1. **Frontend:** Push this repo to GitHub and enable **GitHub Pages** (or drop `index.html` into Netlify).
2. **Backend (Optional Live 402 Gate):** Create a free Cloudflare Worker, paste `worker.js`, deploy, and paste the Worker URL into the dashboard.
3. **Smart Contract (Optional):** Compile `contracts/lib.rs` with `soroban contract build` and deploy to Testnet via `soroban contract deploy`.
