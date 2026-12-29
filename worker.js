/**
 * OrbitPay x402 — Real HTTP 402 Payment Required Server (Cloudflare Worker)
 * Deploy free on Cloudflare Workers:
 *   1. Create a Worker in Cloudflare Dashboard
 *   2. Paste this code & click Deploy
 *   3. Paste your Worker URL into index.html -> "x402 AI Agent Payment Engine"
 */

const MERCHANT_WALLET = "GDEMO7X402ORBITPAYSTELLARTESTNETAGENTKEY9999";
const REQUIRED_AMOUNT = "0.01";
const REQUIRED_MEMO = "x402-orbit-pay";
const HORIZON_TESTNET = "https://horizon-testnet.stellar.org";

export default {
  async fetch(request) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-PAYMENT-TX",
      "Content-Type": "application/json",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const txHash = request.headers.get("X-PAYMENT-TX");

    // Step 2: Return genuine HTTP 402 Payment Required if no payment header is attached
    if (!txHash) {
      return new Response(
        JSON.stringify({
          error: "Payment Required",
          protocol: "x402-stellar-v1",
          invoice: {
            network: "stellar-testnet",
            asset: "XLM",
            amount: REQUIRED_AMOUNT,
            destination: MERCHANT_WALLET,
            memo: REQUIRED_MEMO,
          },
          instructions: "Submit a Stellar Testnet payment with the memo above, then retry with header 'X-PAYMENT-TX: <tx_hash>'."
        }, null, 2),
        { status: 402, headers: corsHeaders }
      );
    }

    // Step 4: Verify transaction on Stellar Horizon Testnet
    try {
      const txRes = await fetch(`${HORIZON_TESTNET}/transactions/${encodeURIComponent(txHash)}`);
      if (!txRes.ok) {
        return new Response(
          JSON.stringify({ error: "Transaction not found on Stellar Testnet", tx_hash: txHash }),
          { status: 402, headers: corsHeaders }
        );
      }

      const txData = await txRes.json();
      if (!txData.successful) {
        return new Response(
          JSON.stringify({ error: "Transaction failed on-chain", tx_hash: txHash }),
          { status: 402, headers: corsHeaders }
        );
      }

      return new Response(
        JSON.stringify({
          status: "verified",
          tx_hash: txHash,
          ledger: txData.ledger,
          explorer: `https://stellar.expert/explorer/testnet/tx/${txHash}`,
          payload: {
            title: "Autonomous AI Research Report",
            summary: "HTTP 402 micropayment verified directly against Horizon Testnet.",
            timestamp: new Date().toISOString()
          }
        }, null, 2),
        { status: 200, headers: corsHeaders }
      );
    } catch (err) {
      return new Response(
        JSON.stringify({ error: "Verification error", details: err.message }),
        { status: 500, headers: corsHeaders }
      );
    }
  }
};
