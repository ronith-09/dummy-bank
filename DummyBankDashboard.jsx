import React, { useMemo, useState } from 'react';
import { AnimatedCounter, DetailRow, Icon, PageSection, StatusBadge, ToastContainer, escapeText, formatDate, showToast } from './common.jsx';

const BANK_PROFILE = {
  bank_id: 'DUMMYBANK',
  bank_name: 'Dummy Bank India',
  bic_swift_code: 'DUMMYINBB',
  country_code: 'IN',
  msp_id: 'BetweenMSP',
  org_domain: 'betweenorganization.example.com',
  fabric_channel: 'betweennetwork',
  fabric_chaincode: 'participant',
  fabric_peer_address: 'localhost:7051',
  fabric_orderer_address: 'localhost:7050',
  hsm_enabled: true,
  hsm_type: 'SoftHSM local test',
  hsm_pkcs11_library: '/usr/lib/softhsm/libsofthsm2.so',
  hsm_token_label: 'fabric',
  key_export_enabled: false,
  private_key_storage_enabled: false,
  peer_status: 'CONNECTED',
  onboarding_status: 'READY'
};

const INITIAL_CUSTOMERS = [
  { customer_id: 'CUST-1001', full_name: 'Aarav Mehta', email: 'aarav.mehta@example.test', phone: '+91-90000-10001', country_code: 'IN', kyc_status: 'VERIFIED', aml_status: 'CLEAR', risk_score: 12, risk_level: 'LOW', status: 'ACTIVE' },
  { customer_id: 'CUST-1002', full_name: 'Maya Iyer', email: 'maya.iyer@example.test', phone: '+91-90000-10002', country_code: 'IN', kyc_status: 'VERIFIED', aml_status: 'CLEAR', risk_score: 18, risk_level: 'LOW', status: 'ACTIVE' },
  { customer_id: 'CUST-1003', full_name: 'Rohan Kapoor', email: 'rohan.kapoor@example.test', phone: '+91-90000-10003', country_code: 'IN', kyc_status: 'REVIEW_REQUIRED', aml_status: 'REVIEW_REQUIRED', risk_score: 67, risk_level: 'MEDIUM', status: 'ACTIVE' }
];

const INITIAL_ACCOUNTS = [
  { account_number: 'DB-INR-1001', customer_id: 'CUST-1001', currency: 'INR', balance: 850000, available_balance: 750000, locked_balance: 100000, status: 'ACTIVE' },
  { account_number: 'DB-USD-1001', customer_id: 'CUST-1001', currency: 'USD', balance: 15000, available_balance: 15000, locked_balance: 0, status: 'ACTIVE' },
  { account_number: 'DB-INR-1002', customer_id: 'CUST-1002', currency: 'INR', balance: 420000, available_balance: 420000, locked_balance: 0, status: 'ACTIVE' },
  { account_number: 'DB-INR-1003', customer_id: 'CUST-1003', currency: 'INR', balance: 125000, available_balance: 125000, locked_balance: 0, status: 'ACTIVE' }
];

const INITIAL_TRANSACTIONS = [
  {
    transaction_id: 'TXN-INTL-0001',
    customer_id: 'CUST-1001',
    debit_account_number: 'DB-INR-1001',
    beneficiary_name: 'Olivia Smith',
    beneficiary_bank_name: 'HDFC Demo Bank',
    beneficiary_bank_id: 'HDFC',
    beneficiary_bic_swift_code: 'HDFCINBB',
    beneficiary_account_number: 'HDFC-US-445001',
    beneficiary_country_code: 'US',
    currency: 'USD',
    amount: 1200,
    fx_rate: 83.25,
    fee_amount: 15,
    purpose: 'Supplier invoice payment',
    status: 'COMPLETED',
    kyc_result: 'VERIFIED',
    aml_result: 'CLEAR',
    risk_score: 12,
    reserve_lock_id: 'LOCK-0001',
    hsm_signature_id: 'SIG-0001',
    betweennetwork_settlement_id: 'SETTLE-0001',
    fabric_tx_id: 'fabric-tx-demo-0001',
    submitted_at: '2026-05-16T10:05:00.000Z',
    completed_at: '2026-05-16T10:20:00.000Z'
  },
  {
    transaction_id: 'TXN-INTL-0002',
    customer_id: 'CUST-1002',
    debit_account_number: 'DB-INR-1002',
    beneficiary_name: 'Liam Brown',
    beneficiary_bank_name: 'HDFC Demo Bank',
    beneficiary_bank_id: 'HDFC',
    beneficiary_bic_swift_code: 'HDFCINBB',
    beneficiary_account_number: 'HDFC-GB-778899',
    beneficiary_country_code: 'GB',
    currency: 'GBP',
    amount: 900,
    fx_rate: 104.5,
    fee_amount: 12,
    purpose: 'University fee transfer',
    status: 'PENDING_BANK_REVIEW',
    kyc_result: 'VERIFIED',
    aml_result: 'CLEAR',
    risk_score: 18,
    submitted_at: '2026-05-18T08:30:00.000Z'
  },
  {
    transaction_id: 'TXN-INTL-0003',
    customer_id: 'CUST-1003',
    debit_account_number: 'DB-INR-1003',
    beneficiary_name: 'Noah Martin',
    beneficiary_bank_name: 'HDFC Demo Bank',
    beneficiary_bank_id: 'HDFC',
    beneficiary_bic_swift_code: 'HDFCINBB',
    beneficiary_account_number: 'HDFC-EU-110022',
    beneficiary_country_code: 'DE',
    currency: 'EUR',
    amount: 5000,
    fx_rate: 90.75,
    fee_amount: 25,
    purpose: 'High value consulting payment',
    status: 'KYC_AML_REVIEW',
    kyc_result: 'REVIEW_REQUIRED',
    aml_result: 'REVIEW_REQUIRED',
    risk_score: 67,
    submitted_at: '2026-05-18T09:10:00.000Z'
  }
];

const INITIAL_AUDIT_LOGS = [
  { id: 1, action: 'CUSTOMER_CREATED', entity_type: 'customer', entity_id: 'CUST-1001', actor_type: 'system', actor_id: 'dummy-seed', old_status: null, new_status: 'ACTIVE', created_at: '2026-05-16T09:55:00.000Z' },
  { id: 2, action: 'TRANSACTION_CREATED', entity_type: 'transaction', entity_id: 'TXN-INTL-0001', actor_type: 'customer', actor_id: 'CUST-1001', old_status: null, new_status: 'PENDING_BANK_REVIEW', created_at: '2026-05-16T10:05:00.000Z' },
  { id: 3, action: 'KYC_AML_CHECK_PASSED', entity_type: 'transaction', entity_id: 'TXN-INTL-0001', actor_type: 'bank_officer', actor_id: 'OFFICER-001', old_status: 'PENDING_BANK_REVIEW', new_status: 'RESERVE_LOCKED', created_at: '2026-05-16T10:12:00.000Z' },
  { id: 4, action: 'HSM_SIGNATURE_CREATED', entity_type: 'transaction', entity_id: 'TXN-INTL-0001', actor_type: 'system', actor_id: 'mock-hsm', old_status: 'RESERVE_LOCKED', new_status: 'HSM_SIGNED', created_at: '2026-05-16T10:14:00.000Z' },
  { id: 5, action: 'SETTLEMENT_COMPLETED', entity_type: 'transaction', entity_id: 'TXN-INTL-0001', actor_type: 'fabric_peer', actor_id: 'peer0.betweenorganization.example.com', old_status: 'FABRIC_PROCESSING', new_status: 'COMPLETED', created_at: '2026-05-16T10:20:00.000Z' }
];

const PAYMENT_TEMPLATE = {
  debit_account_number: 'DB-INR-1001',
  beneficiary_name: '',
  beneficiary_bank_name: 'HDFC Demo Bank',
  beneficiary_bank_id: 'HDFC',
  beneficiary_bic_swift_code: 'HDFCINBB',
  beneficiary_account_number: '',
  beneficiary_country_code: '',
  currency: 'USD',
  amount: '',
  fx_rate: '83.25',
  fee_amount: '10',
  purpose: ''
};

function money(value, currency = '') {
  const formatted = Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  return currency ? `${currency} ${formatted}` : formatted;
}

function flowStepStatus(tx) {
  const status = String(tx?.status || '');
  return [
    { label: 'Customer request', done: true },
    { label: 'KYC/AML review', done: ['KYC_AML_REVIEW', 'RESERVE_LOCKED', 'HSM_SIGNED', 'SUBMITTED_TO_BETWEENNETWORK', 'FABRIC_PROCESSING', 'COMPLETED'].includes(status), active: status === 'PENDING_BANK_REVIEW' || status === 'KYC_AML_REVIEW' },
    { label: 'Reserve lock', done: ['RESERVE_LOCKED', 'HSM_SIGNED', 'SUBMITTED_TO_BETWEENNETWORK', 'FABRIC_PROCESSING', 'COMPLETED'].includes(status), active: status === 'RESERVE_LOCKED' },
    { label: 'HSM sign', done: ['HSM_SIGNED', 'SUBMITTED_TO_BETWEENNETWORK', 'FABRIC_PROCESSING', 'COMPLETED'].includes(status), active: status === 'HSM_SIGNED' },
    { label: 'Fabric settlement', done: ['FABRIC_PROCESSING', 'COMPLETED'].includes(status), active: status === 'SUBMITTED_TO_BETWEENNETWORK' || status === 'FABRIC_PROCESSING' },
    { label: 'Completed', done: status === 'COMPLETED', active: status === 'COMPLETED' }
  ];
}

export default function DummyBankDashboard({ onBack }) {
  const [view, setView] = useState('customer');
  const [customerId, setCustomerId] = useState('CUST-1001');
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [paymentForm, setPaymentForm] = useState(PAYMENT_TEMPLATE);
  const [selectedTxnId, setSelectedTxnId] = useState('TXN-INTL-0002');

  const selectedCustomer = INITIAL_CUSTOMERS.find((c) => c.customer_id === customerId) || INITIAL_CUSTOMERS[0];
  const customerAccounts = INITIAL_ACCOUNTS.filter((a) => a.customer_id === selectedCustomer.customer_id);
  const customerTransactions = transactions.filter((t) => t.customer_id === selectedCustomer.customer_id);
  const selectedTxn = transactions.find((t) => t.transaction_id === selectedTxnId) || transactions[0];

  const metrics = useMemo(() => {
    const pendingReview = transactions.filter((t) => ['PENDING_BANK_REVIEW', 'KYC_AML_REVIEW'].includes(t.status)).length;
    const reserveLocked = transactions.filter((t) => ['RESERVE_LOCKED', 'HSM_SIGNED', 'SUBMITTED_TO_BETWEENNETWORK', 'FABRIC_PROCESSING'].includes(t.status)).length;
    const completed = transactions.filter((t) => t.status === 'COMPLETED').length;
    const highRisk = INITIAL_CUSTOMERS.filter((c) => c.risk_level !== 'LOW' || c.kyc_status !== 'VERIFIED' || c.aml_status !== 'CLEAR').length;
    return { pendingReview, reserveLocked, completed, highRisk };
  }, [transactions]);

  function appendAudit(action, tx, oldStatus, newStatus, actorType = 'bank_officer', actorId = 'OFFICER-001') {
    setAuditLogs((rows) => [
      {
        id: Date.now(),
        action,
        entity_type: 'transaction',
        entity_id: tx.transaction_id,
        actor_type: actorType,
        actor_id: actorId,
        old_status: oldStatus,
        new_status: newStatus,
        created_at: new Date().toISOString()
      },
      ...rows
    ]);
  }

  function changeTxnStatus(tx, nextStatus, action, extra = {}) {
    const previous = tx.status;
    const updated = { ...tx, ...extra, status: nextStatus };
    setTransactions((rows) => rows.map((row) => (row.transaction_id === tx.transaction_id ? updated : row)));
    setSelectedTxnId(tx.transaction_id);
    appendAudit(action, tx, previous, nextStatus);
    showToast(`${tx.transaction_id} moved to ${nextStatus}.`, 'success');
  }

  function handleCreatePayment(e) {
    e.preventDefault();
    const nextId = `TXN-INTL-${String(transactions.length + 1).padStart(4, '0')}`;
    const newTx = {
      ...paymentForm,
      transaction_id: nextId,
      customer_id: selectedCustomer.customer_id,
      source_bank_id: BANK_PROFILE.bank_id,
      amount: Number(paymentForm.amount || 0),
      fx_rate: Number(paymentForm.fx_rate || 1),
      fee_amount: Number(paymentForm.fee_amount || 0),
      status: 'PENDING_BANK_REVIEW',
      kyc_result: selectedCustomer.kyc_status,
      aml_result: selectedCustomer.aml_status,
      risk_score: selectedCustomer.risk_score,
      submitted_at: new Date().toISOString()
    };
    setTransactions((rows) => [newTx, ...rows]);
    setSelectedTxnId(nextId);
    setPaymentForm(PAYMENT_TEMPLATE);
    appendAudit('TRANSACTION_CREATED', newTx, null, 'PENDING_BANK_REVIEW', 'customer', selectedCustomer.customer_id);
    showToast('International payment request created.', 'success');
  }

  function renderCustomerDashboard() {
    const activeAccount = customerAccounts.find((a) => a.account_number === paymentForm.debit_account_number) || customerAccounts[0];
    return (
      <PageSection>
        <section className="hero bank-hero animate-slide-up">
          <div className="hero-copy">
            <p className="eyebrow">Customer Dashboard</p>
            <h3>{selectedCustomer.full_name}</h3>
            <p>View balances, create international payment requests, and track settlement status from bank review through Fabric completion.</p>
          </div>
          <div className="hero-metrics">
            <div><span className="metric-value">{customerAccounts.length}</span><span className="metric-label">Accounts</span></div>
            <div><span className="metric-value">{customerTransactions.length}</span><span className="metric-label">Payments</span></div>
            <div><span className="metric-value">{selectedCustomer.risk_score}</span><span className="metric-label">Risk Score</span></div>
          </div>
        </section>

        <section className="kpi-grid">
          {customerAccounts.map((account) => (
            <article className="card kpi-card" key={account.account_number}>
              <p className="kpi-label">{account.account_number}</p>
              <div className="kpi-row"><span className="kpi-value">{money(account.available_balance)}</span><StatusBadge status={account.status} /></div>
              <p className="kpi-note">{account.currency} available, {money(account.locked_balance)} locked</p>
            </article>
          ))}
          <article className="card kpi-card">
            <p className="kpi-label">KYC / AML</p>
            <div className="kpi-row"><StatusBadge status={selectedCustomer.kyc_status} /><StatusBadge status={selectedCustomer.aml_status} /></div>
            <p className="kpi-note">{selectedCustomer.risk_level} risk customer profile</p>
          </article>
        </section>

        <section className="dashboard-ops-grid">
          <article className="card card-padded">
            <div className="section-head">
              <div><p className="eyebrow">Send Money</p><h3>International Payment Request</h3></div>
              <span className="badge info">Creates PENDING_BANK_REVIEW</span>
            </div>
            <form className="action-form" onSubmit={handleCreatePayment}>
              <div className="form-row">
                <label><span>Debit Account</span><select name="debit_account_number" value={paymentForm.debit_account_number} onChange={(e) => setPaymentForm((f) => ({ ...f, debit_account_number: e.target.value }))}>{customerAccounts.map((a) => <option key={a.account_number} value={a.account_number}>{a.account_number} ({a.currency})</option>)}</select></label>
                <label><span>Currency</span><select name="currency" value={paymentForm.currency} onChange={(e) => setPaymentForm((f) => ({ ...f, currency: e.target.value }))}><option>USD</option><option>EUR</option><option>GBP</option><option>INR</option></select></label>
              </div>
              <div className="form-row">
                <label><span>Beneficiary Name</span><input required value={paymentForm.beneficiary_name} onChange={(e) => setPaymentForm((f) => ({ ...f, beneficiary_name: e.target.value }))} placeholder="Receiver name" /></label>
                <label><span>Beneficiary Account</span><input required value={paymentForm.beneficiary_account_number} onChange={(e) => setPaymentForm((f) => ({ ...f, beneficiary_account_number: e.target.value }))} placeholder="Receiver account number" /></label>
              </div>
              <div className="form-row">
                <label><span>Beneficiary BIC</span><input required value={paymentForm.beneficiary_bic_swift_code} onChange={(e) => setPaymentForm((f) => ({ ...f, beneficiary_bic_swift_code: e.target.value.toUpperCase() }))} /></label>
                <label><span>Beneficiary Country</span><input required maxLength="2" value={paymentForm.beneficiary_country_code} onChange={(e) => setPaymentForm((f) => ({ ...f, beneficiary_country_code: e.target.value.toUpperCase() }))} placeholder="US" /></label>
              </div>
              <div className="form-row">
                <label><span>Amount</span><input required type="number" min="1" value={paymentForm.amount} onChange={(e) => setPaymentForm((f) => ({ ...f, amount: e.target.value }))} /></label>
                <label><span>Fee</span><input type="number" min="0" value={paymentForm.fee_amount} onChange={(e) => setPaymentForm((f) => ({ ...f, fee_amount: e.target.value }))} /></label>
              </div>
              <label><span>Purpose</span><textarea required rows="3" value={paymentForm.purpose} onChange={(e) => setPaymentForm((f) => ({ ...f, purpose: e.target.value }))} placeholder="Invoice, education fee, family support..." /></label>
              <div className="info-banner"><strong>Available balance</strong><p>{activeAccount ? money(activeAccount.available_balance, activeAccount.currency) : 'No account selected'} before bank-side reserve locking.</p></div>
              <button className="primary-button" type="submit"><Icon name="exchange" size={16} /> Create Payment Request</button>
            </form>
          </article>

          <div className="form-stack">
            <article className="card card-padded">
              <div className="section-head"><div><p className="eyebrow">Customer Login</p><h3>Profile Switcher</h3></div></div>
              <div className="tab-row">
                {INITIAL_CUSTOMERS.map((c) => <button key={c.customer_id} className={`tab-button ${customerId === c.customer_id ? 'active' : ''}`} type="button" onClick={() => setCustomerId(c.customer_id)}>{c.customer_id}</button>)}
              </div>
            </article>
            <article className="card card-padded">
              <h4>Transaction Status</h4>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Transaction</th><th>Amount</th><th>Status</th></tr></thead>
                  <tbody>{customerTransactions.map((tx) => <tr key={tx.transaction_id}><td>{tx.transaction_id}</td><td>{money(tx.amount, tx.currency)}</td><td><StatusBadge status={tx.status} /></td></tr>)}</tbody>
                </table>
              </div>
            </article>
          </div>
        </section>
      </PageSection>
    );
  }

  function renderBankDashboard() {
    return (
      <PageSection>
        <section className="hero admin-hero animate-slide-up">
          <div className="hero-copy">
            <p className="eyebrow">Bank Officer Dashboard</p>
            <h3>KYC, Reserve, HSM, Fabric</h3>
            <p>Approve or reject payment requests, lock fiat reserve, create mock HSM signatures, and submit settlement payloads to BetweenNetwork.</p>
          </div>
          <div className="hero-metrics">
            <div><span className="metric-value">{metrics.pendingReview}</span><span className="metric-label">Review Queue</span></div>
            <div><span className="metric-value">{metrics.reserveLocked}</span><span className="metric-label">In Process</span></div>
            <div><span className="metric-value">{metrics.completed}</span><span className="metric-label">Completed</span></div>
          </div>
        </section>

        <section className="kpi-grid">
          <article className="card kpi-card"><p className="kpi-label">Pending Approval</p><div className="kpi-row"><AnimatedCounter value={metrics.pendingReview} /><span className="badge warning">KYC/AML</span></div><p className="kpi-note">Bank-side review queue</p></article>
          <article className="card kpi-card"><p className="kpi-label">Customers Needing Review</p><div className="kpi-row"><AnimatedCounter value={metrics.highRisk} /><span className="badge warning">Risk</span></div><p className="kpi-note">KYC, AML, or risk exception</p></article>
          <article className="card kpi-card"><p className="kpi-label">HSM Mode</p><div className="kpi-row"><span className="kpi-value">ON</span><span className="badge success">PKCS#11</span></div><p className="kpi-note">Key export disabled</p></article>
          <article className="card kpi-card"><p className="kpi-label">Peer Status</p><div className="kpi-row"><span className="kpi-value">{BANK_PROFILE.peer_status}</span></div><p className="kpi-note">{BANK_PROFILE.fabric_peer_address}</p></article>
        </section>

        <section className="dummy-bank-lane">
          <article className="card card-padded">
            <div className="section-head"><div><p className="eyebrow">Approval Queue</p><h3>International Transactions</h3></div></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Transaction</th><th>Customer</th><th>Beneficiary</th><th>Amount</th><th>Risk</th><th>Status</th></tr></thead>
                <tbody>{transactions.map((tx) => {
                  const customer = INITIAL_CUSTOMERS.find((c) => c.customer_id === tx.customer_id);
                  return (
                    <tr key={tx.transaction_id} className={selectedTxn?.transaction_id === tx.transaction_id ? 'selected-row' : ''} onClick={() => setSelectedTxnId(tx.transaction_id)}>
                      <td style={{ fontWeight: 700 }}>{tx.transaction_id}</td>
                      <td>{customer?.full_name}</td>
                      <td>{tx.beneficiary_name}</td>
                      <td>{money(tx.amount, tx.currency)}</td>
                      <td>{tx.risk_score}</td>
                      <td><StatusBadge status={tx.status} /></td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          </article>

          <aside className="card card-padded application-review-card">
            <div className="section-head"><div><p className="eyebrow">Transaction Control</p><h3>{selectedTxn?.transaction_id}</h3></div><StatusBadge status={selectedTxn?.status} /></div>
            <div className="dummy-flow">
              {flowStepStatus(selectedTxn).map((step, index) => (
                <div className={`dummy-flow-step ${step.done ? 'done' : ''} ${step.active ? 'active' : ''}`} key={step.label}>
                  <span>{index + 1}</span>
                  <p>{step.label}</p>
                </div>
              ))}
            </div>
            <dl className="detail-list compact">
              <DetailRow label="Customer" value={selectedTxn?.customer_id} />
              <DetailRow label="Debit Account" value={selectedTxn?.debit_account_number} />
              <DetailRow label="KYC Result" value={selectedTxn?.kyc_result} status />
              <DetailRow label="AML Result" value={selectedTxn?.aml_result} status />
              <DetailRow label="Risk Score" value={selectedTxn?.risk_score} />
              <DetailRow label="Reserve Lock" value={selectedTxn?.reserve_lock_id} />
              <DetailRow label="HSM Signature" value={selectedTxn?.hsm_signature_id} />
              <DetailRow label="Fabric Tx" value={selectedTxn?.fabric_tx_id} />
            </dl>
            <div className="dummy-action-grid">
              <button className="success-button" type="button" disabled={!['PENDING_BANK_REVIEW', 'KYC_AML_REVIEW'].includes(selectedTxn?.status)} onClick={() => changeTxnStatus(selectedTxn, 'RESERVE_LOCKED', 'RESERVE_LOCK_CREATED', { reserve_lock_id: selectedTxn.reserve_lock_id || `LOCK-${Date.now().toString().slice(-4)}` })}><Icon name="check" size={16} /> Lock Reserve</button>
              <button className="primary-button" type="button" disabled={selectedTxn?.status !== 'RESERVE_LOCKED'} onClick={() => changeTxnStatus(selectedTxn, 'HSM_SIGNED', 'HSM_SIGNATURE_CREATED', { hsm_signature_id: selectedTxn.hsm_signature_id || `SIG-${Date.now().toString().slice(-4)}` })}><Icon name="shield" size={16} /> HSM Sign</button>
              <button className="primary-button" type="button" disabled={selectedTxn?.status !== 'HSM_SIGNED'} onClick={() => changeTxnStatus(selectedTxn, 'FABRIC_PROCESSING', 'SETTLEMENT_SUBMITTED', { betweennetwork_settlement_id: selectedTxn.betweennetwork_settlement_id || `SETTLE-${Date.now().toString().slice(-4)}` })}><Icon name="server" size={16} /> Submit</button>
              <button className="success-button" type="button" disabled={selectedTxn?.status !== 'FABRIC_PROCESSING'} onClick={() => changeTxnStatus(selectedTxn, 'COMPLETED', 'SETTLEMENT_COMPLETED', { fabric_tx_id: selectedTxn.fabric_tx_id || `fabric-tx-${Date.now()}`, completed_at: new Date().toISOString() })}><Icon name="check" size={16} /> Complete</button>
              <button className="danger-button" type="button" disabled={['COMPLETED', 'REJECTED'].includes(selectedTxn?.status)} onClick={() => changeTxnStatus(selectedTxn, 'REJECTED', 'TRANSACTION_REJECTED', { rejection_reason: 'Rejected from bank officer dashboard' })}><Icon name="x" size={16} /> Reject</button>
            </div>
          </aside>
        </section>

        <section className="detail-grid dummy-detail-block">
          <article className="card card-padded">
            <div className="section-head"><div><p className="eyebrow">Peer and HSM</p><h3>Bank Profile</h3></div><span className="badge success">Ready</span></div>
            <dl className="detail-list">
              <DetailRow label="MSP ID" value={BANK_PROFILE.msp_id} />
              <DetailRow label="Org Domain" value={BANK_PROFILE.org_domain} />
              <DetailRow label="PKCS#11 Library" value={BANK_PROFILE.hsm_pkcs11_library} />
              <DetailRow label="Token Label" value={BANK_PROFILE.hsm_token_label} />
              <DetailRow label="Key Export" value={BANK_PROFILE.key_export_enabled ? 'enabled' : 'disabled'} />
              <DetailRow label="Private Key Storage" value={BANK_PROFILE.private_key_storage_enabled ? 'enabled' : 'disabled'} />
            </dl>
          </article>
          <article className="card card-padded">
            <div className="section-head"><div><p className="eyebrow">Audit Logs</p><h3>Bank-Side Trail</h3></div></div>
            <ul className="audit-list dummy-audit-list">
              {auditLogs.slice(0, 8).map((log) => (
                <li key={log.id}>
                  <span className={`timeline-dot ${log.new_status === 'REJECTED' ? 'danger' : log.new_status?.includes('PENDING') ? 'warning' : 'success'}`} />
                  <div><strong>{log.action}</strong><p>{log.actor_type} · {log.actor_id} · {log.entity_id}</p></div>
                  <span>{formatDate(log.created_at)}</span>
                </li>
              ))}
            </ul>
          </article>
        </section>
      </PageSection>
    );
  }

  return (
    <div className="app-shell">
      <ToastContainer />
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-mark dummy-mark">DB</div>
          <div><p className="eyebrow">Dummy Bank</p><h1>Simulation</h1></div>
        </div>
        <div className="nav-section">
          <p className="nav-section-label">Dashboards</p>
          <nav className="nav-list">
            <button className={`nav-item ${view === 'customer' ? 'active' : ''}`} type="button" onClick={() => setView('customer')}><Icon name="users" /> Customer Dashboard</button>
            <button className={`nav-item ${view === 'bank' ? 'active' : ''}`} type="button" onClick={() => setView('bank')}><Icon name="building" /> Bank Dashboard</button>
          </nav>
        </div>
        <div className="sidebar-footer">
          <button className="secondary-button full-width" type="button" onClick={onBack}><Icon name="back" size={16} /> Dashboard Chooser</button>
          <div className="network-panel">
            <p className="panel-label">Runtime</p>
            <div className="network-status">
              <span className="status-dot success" />
              <div><strong>{BANK_PROFILE.bank_name}</strong><p>{BANK_PROFILE.fabric_channel} · {BANK_PROFILE.fabric_chaincode}</p></div>
            </div>
            <dl className="network-meta">
              <div><dt>Peer</dt><dd>{BANK_PROFILE.peer_status}</dd></div>
              <div><dt>HSM</dt><dd>{BANK_PROFILE.hsm_enabled ? 'Enabled' : 'Disabled'}</dd></div>
              <div><dt>Token</dt><dd>{BANK_PROFILE.hsm_token_label}</dd></div>
            </dl>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><p className="eyebrow">Document-backed Simulation</p><h2>{view === 'customer' ? 'Customer Dashboard' : 'Bank Dashboard'}</h2></div>
          <div className="topbar-actions">
            <div className="status-pill"><span className="status-dot success" /><span>PostgreSQL seed model</span></div>
            <div className="status-pill"><span className="status-dot success" /><span>Private keys stay in HSM</span></div>
          </div>
        </header>
        {view === 'customer' ? renderCustomerDashboard() : renderBankDashboard()}
      </main>
    </div>
  );
}
