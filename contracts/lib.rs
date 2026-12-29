#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Symbol, symbol_short};

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    AgentBalance(Address),
    Merchant,
}

#[contract]
pub struct OrbitPayEscrow;

#[contractimpl]
impl OrbitPayEscrow {
    /// Initialize the escrow contract with the merchant address receiving x402 payouts.
    pub fn init(env: Env, merchant: Address) {
        env.storage().instance().set(&DataKey::Merchant, &merchant);
    }

    /// Record a prepaid balance credit for an autonomous AI agent.
    pub fn deposit(env: Env, agent: Address, amount: i128) {
        agent.require_auth();
        let key = DataKey::AgentBalance(agent.clone());
        let current: i128 = env.storage().persistent().get(&key).unwrap_or(0);
        env.storage().persistent().set(&key, &(current + amount));
        env.events().publish((symbol_short!("deposit"), agent), amount);
    }

    /// Deduct a sub-cent x402 micropayment for an API call.
    pub fn charge_x402(env: Env, agent: Address, amount: i128) -> i128 {
        let merchant: Address = env.storage().instance().get(&DataKey::Merchant).unwrap();
        merchant.require_auth();

        let key = DataKey::AgentBalance(agent.clone());
        let current: i128 = env.storage().persistent().get(&key).unwrap_or(0);
        assert!(current >= amount, "Insufficient x402 escrow balance");

        let remaining = current - amount;
        env.storage().persistent().set(&key, &remaining);
        env.events().publish((Symbol::new(&env, "x402_paid"), agent), amount);
        remaining
    }

    /// Query remaining prepaid balance for an AI agent.
    pub fn balance(env: Env, agent: Address) -> i128 {
        env.storage()
            .persistent()
            .get(&DataKey::AgentBalance(agent))
            .unwrap_or(0)
    }
}
