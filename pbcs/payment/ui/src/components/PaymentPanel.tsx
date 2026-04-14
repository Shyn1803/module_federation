import React, { useState, useEffect, useCallback } from 'react';

interface Wallet {
  id: string;
  userId: string;
  balance: number;
}

interface Transaction {
  id: string;
  walletId: string;
  orderId: string;
  amount: number;
  type: string;
  status: string;
  createdAt: string;
}

const sdk = () => (window as any).__PBC_SDK__;

const PaymentPanel: React.FC = () => {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [seeding, setSeeding] = useState(false);

  const fetchWallets = useCallback(async () => {
    try {
      const userIds = ['user-001', 'user-002', 'user-003'];
      const results: Wallet[] = [];
      for (const uid of userIds) {
        try {
          const w = await sdk().callAPI('payment', 'GET', `/wallets/${uid}`);
          results.push(w as Wallet);
        } catch {
          // wallet may not exist yet
        }
      }
      setWallets(results);
    } catch (err) {
      console.error('Failed to fetch wallets:', err);
    }
  }, []);

  const fetchTransactions = useCallback(async () => {
    try {
      const data = await sdk().callAPI('payment', 'GET', '/transactions');
      setTransactions(data as Transaction[]);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
  }, []);

  useEffect(() => {
    fetchWallets();
    fetchTransactions();
  }, [fetchWallets, fetchTransactions]);

  useEffect(() => {
    if (!sdk()) return;
    const unsubs = [
      sdk().subscribe('PAY:PAYMENT_COMPLETED', () => {
        setTimeout(fetchWallets, 300);
        setTimeout(fetchTransactions, 300);
      }),
      sdk().subscribe('PAY:PAYMENT_FAILED', () => {
        setTimeout(fetchTransactions, 300);
      }),
    ];
    return () => unsubs.forEach((u: () => void) => u());
  }, [fetchWallets, fetchTransactions]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await sdk().callAPI('payment', 'POST', '/wallets/seed');
      await fetchWallets();
    } catch (err) {
      console.error('Failed to seed wallets:', err);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fbbf24' }}>
          Payment PBC
        </h2>
        <button
          onClick={handleSeed}
          disabled={seeding}
          style={{
            padding: '6px 12px',
            background: '#1c1917',
            border: '1px solid #78350f',
            borderRadius: '6px',
            color: '#fbbf24',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: seeding ? 'not-allowed' : 'pointer',
          }}
        >
          {seeding ? 'Seeding...' : 'Seed Wallets'}
        </button>
      </div>

      <h3 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#a1a1aa', marginBottom: '8px' }}>
        Wallets
      </h3>
      {wallets.length === 0 ? (
        <p style={{ color: '#52525b', fontSize: '0.8rem', textAlign: 'center', padding: '16px' }}>
          No wallets. Click &quot;Seed Wallets&quot; to create.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '20px' }}>
          {wallets.map((w) => (
            <div
              key={w.id}
              style={{
                background: '#09090b',
                borderRadius: '8px',
                padding: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: '0.8rem', fontFamily: 'monospace', color: '#a1a1aa' }}>
                {w.userId}
              </span>
              <span
                style={{
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: w.balance > 1000 ? '#4ade80' : w.balance > 100 ? '#fbbf24' : '#f87171',
                }}
              >
                ${w.balance.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      )}

      <h3 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#a1a1aa', marginBottom: '8px' }}>
        Recent Transactions
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '200px', overflowY: 'auto' }}>
        {transactions.length === 0 && (
          <p style={{ color: '#52525b', fontSize: '0.8rem', textAlign: 'center', padding: '16px' }}>
            No transactions yet
          </p>
        )}
        {transactions.map((tx) => (
          <div
            key={tx.id}
            style={{
              background: '#09090b',
              borderRadius: '8px',
              padding: '10px',
              fontSize: '0.8rem',
              borderLeft: `3px solid ${tx.status === 'SUCCESS' ? '#22c55e' : '#ef4444'}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontWeight: 600,
                  color: tx.status === 'SUCCESS' ? '#4ade80' : '#f87171',
                }}
              >
                {tx.type} ${tx.amount}
              </span>
              <span
                style={{
                  fontSize: '0.7rem',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: tx.status === 'SUCCESS' ? '#052e16' : '#2a0a0a',
                  color: tx.status === 'SUCCESS' ? '#4ade80' : '#f87171',
                }}
              >
                {tx.status}
              </span>
            </div>
            <div style={{ marginTop: '4px', color: '#71717a', fontSize: '0.7rem', fontFamily: 'monospace' }}>
              Order: {tx.orderId.slice(0, 8)}...
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PaymentPanel;
