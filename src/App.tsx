import React, { useState, useEffect } from 'react';
import {
  UserProfile,
  Transaction,
  DoubleEntryRecord,
  Beneficiary,
  SavingsVault,
  VirtualCard,
  ActiveLoan,
  NotificationItem,
  DisputeItem,
  ActiveTab,
} from './types';
import {
  INITIAL_USER,
  INITIAL_TRANSACTIONS,
  INITIAL_LEDGER,
  INITIAL_BENEFICIARIES,
  INITIAL_SAVINGS_VAULTS,
  INITIAL_VIRTUAL_CARDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_DISPUTES,
} from './data/mockData';
import { computeLedgerSummary, recordDoubleEntryTransaction } from './utils/ledgerEngine';

import { HeaderNav } from './components/HeaderNav';
import { BottomNav } from './components/BottomNav';
import { HeroBalanceCard } from './components/HeroBalanceCard';
import { QuickServicesGrid } from './components/QuickServicesGrid';
import { TransactionHistory } from './components/TransactionHistory';
import { TransactionReceiptModal } from './components/TransactionReceiptModal';
import { SendMoneyModal } from './components/SendMoneyModal';
import { AddMoneyModal } from './components/AddMoneyModal';
import { WithdrawModal } from './components/WithdrawModal';
import { BillsModal } from './components/BillsModal';
import { SavingsVaultModal } from './components/SavingsVaultModal';
import { VirtualCardsModal } from './components/VirtualCardsModal';
import { LoansModal } from './components/LoansModal';
import { BettingModal } from './components/BettingModal';
import { QRCodeModal } from './components/QRCodeModal';
import { KYCUpgradeModal } from './components/KYCUpgradeModal';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { AdminDashboard } from './components/AdminDashboard';
import { InsightsTab } from './components/InsightsTab';
import { ProfileTab } from './components/ProfileTab';
import { AuthModal } from './components/AuthModal';

export default function App() {
  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);

  // App data state
  const [ledger, setLedger] = useState<DoubleEntryRecord[]>(INITIAL_LEDGER);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(INITIAL_BENEFICIARIES);
  const [vaults, setVaults] = useState<SavingsVault[]>(INITIAL_SAVINGS_VAULTS);
  const [cards, setCards] = useState<VirtualCard[]>(INITIAL_VIRTUAL_CARDS);
  const [activeLoan, setActiveLoan] = useState<ActiveLoan | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [disputes, setDisputes] = useState<DisputeItem[]>(INITIAL_DISPUTES);

  // Tab & Modal State
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [isMobileFrame, setIsMobileFrame] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const [selectedTxForReceipt, setSelectedTxForReceipt] = useState<Transaction | null>(null);

  // Active Modals
  const [activeModal, setActiveModal] = useState<
    | null
    | 'send'
    | 'add'
    | 'withdraw'
    | 'bills'
    | 'savings'
    | 'loans'
    | 'betting'
    | 'qr'
    | 'kyc'
    | 'notifications'
    | 'admin'
  >(null);

  const [initialBillType, setInitialBillType] = useState<'airtime' | 'data' | 'electricity' | 'cable'>('airtime');

  // Double-Entry Ledger Calculated Balances
  const ledgerSummary = computeLedgerSummary(ledger);
  const userBalance = ledgerSummary.walletBalance;

  // Sync state with server backend endpoint for persistence
  const addLedgerRecordLocally = (record: DoubleEntryRecord, tx: Transaction) => {
    setLedger((prev) => [record, ...prev]);
    setTransactions((prev) => [tx, ...prev]);

    // Async post to server
    fetch('/api/ledger/record', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ record, tx }),
    }).catch((e) => console.warn('Ledger sync offline fallback'));
  };

  // --- Handlers for Financial Operations ---

  // 1. Send Money
  const handleExecuteSend = (
    amount: number,
    type: 'kudi' | 'bank',
    recipient: string,
    bankName: string,
    accountNumber: string
  ) => {
    const doubleRef = `DBL-${Date.now()}`;
    const txRef = `KUD-${Date.now().toString().slice(-8)}`;

    const { record, tx } = recordDoubleEntryTransaction({
      transactionRef: txRef,
      doubleEntryRef: doubleRef,
      amount,
      fee: 0,
      debitAccount: '1001-USER-WALLETS',
      debitAccountName: user.fullName,
      creditAccount: type === 'kudi' ? '1001-BENEFICIARY' : '2001-INTERBANK-NIBSS',
      creditAccountName: `${recipient} (${bankName})`,
      title: `Transfer to ${recipient}`,
      subtitle: `${bankName} • ${accountNumber}`,
      category: 'Transfers',
      type: 'send',
      recipient,
      bankName,
      accountNumber,
    });

    addLedgerRecordLocally(record, tx);

    // Add to notifications
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'Money Sent Successfully',
        message: `You transferred ₦${amount.toLocaleString()} to ${recipient} (${bankName}).`,
        date: 'Just now',
        read: false,
        type: 'debit',
      },
      ...prev,
    ]);
  };

  // 2. Add Money
  const handleExecuteAddMoney = (amount: number, method: string) => {
    const doubleRef = `DBL-${Date.now()}`;
    const txRef = `KUD-${Date.now().toString().slice(-8)}`;

    const { record, tx } = recordDoubleEntryTransaction({
      transactionRef: txRef,
      doubleEntryRef: doubleRef,
      amount,
      fee: 0,
      debitAccount: '2001-SETTLEMENT-POOL',
      debitAccountName: `Deposit via ${method}`,
      creditAccount: '1001-USER-WALLETS',
      creditAccountName: user.fullName,
      title: `Wallet Top-up (${method})`,
      subtitle: `Instant Deposit via ${method}`,
      category: 'Transfers',
      type: 'add',
    });

    addLedgerRecordLocally(record, tx);

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'Wallet Funded!',
        message: `Your wallet was credited with ₦${amount.toLocaleString()} via ${method}.`,
        date: 'Just now',
        read: false,
        type: 'credit',
      },
      ...prev,
    ]);
  };

  // 3. Withdraw Money
  const handleExecuteWithdraw = (amount: number, bankName: string, accNum: string) => {
    const doubleRef = `DBL-${Date.now()}`;
    const txRef = `KUD-${Date.now().toString().slice(-8)}`;

    const { record, tx } = recordDoubleEntryTransaction({
      transactionRef: txRef,
      doubleEntryRef: doubleRef,
      amount,
      fee: 0,
      debitAccount: '1001-USER-WALLETS',
      debitAccountName: user.fullName,
      creditAccount: '2001-INTERBANK-NIBSS',
      creditAccountName: `Withdrawal to ${bankName} (${accNum})`,
      title: `Withdrawal to ${bankName}`,
      subtitle: `Account: ${accNum}`,
      category: 'Transfers',
      type: 'withdraw',
    });

    addLedgerRecordLocally(record, tx);
  };

  // 4. Bills & Airtime Payment
  const handleExecuteBill = (billData: {
    title: string;
    billerName: string;
    amount: number;
    fee: number;
    cashBack?: number;
    tokenGenerated?: string;
    category: 'Airtime & Data' | 'Bills & Utilities';
  }) => {
    const doubleRef = `DBL-${Date.now()}`;
    const txRef = `KUD-${Date.now().toString().slice(-8)}`;

    const { record, tx } = recordDoubleEntryTransaction({
      transactionRef: txRef,
      doubleEntryRef: doubleRef,
      amount: billData.amount,
      fee: billData.fee,
      debitAccount: '1001-USER-WALLETS',
      debitAccountName: user.fullName,
      creditAccount: '3001-UTILITIES-CLEARING',
      creditAccountName: billData.billerName,
      title: billData.title,
      subtitle: billData.billerName,
      category: billData.category,
      type: billData.category === 'Airtime & Data' ? 'airtime' : 'bill',
      tokenGenerated: billData.tokenGenerated,
    });

    addLedgerRecordLocally(record, tx);

    // If cashback applies
    if (billData.cashBack && billData.cashBack > 0) {
      setTimeout(() => {
        const cbRef = `CB-${Date.now()}`;
        const { record: cbRecord, tx: cbTx } = recordDoubleEntryTransaction({
          transactionRef: cbRef,
          doubleEntryRef: `DBL-CB-${Date.now()}`,
          amount: billData.cashBack!,
          fee: 0,
          debitAccount: '4001-PROMOTIONS-POOL',
          debitAccountName: 'Kudi Cashback Promo',
          creditAccount: '1001-USER-WALLETS',
          creditAccountName: user.fullName,
          title: `2% Airtime Cashback Reward`,
          subtitle: `Earned on ${billData.title}`,
          category: 'Rewards',
          type: 'reward',
        });
        addLedgerRecordLocally(cbRecord, cbTx);
      }, 500);
    }
  };

  // 5. Savings Vault Create & Deposit
  const handleCreateVault = (vaultData: Omit<SavingsVault, 'id'>) => {
    const newVault: SavingsVault = {
      ...vaultData,
      id: `vault-${Date.now()}`,
    };
    setVaults((prev) => [newVault, ...prev]);

    if (vaultData.currentAmount > 0) {
      handleDepositVault(newVault.id, vaultData.currentAmount);
    }
  };

  const handleDepositVault = (vaultId: string, amount: number) => {
    const vault = vaults.find((v) => v.id === vaultId);
    if (!vault) return;

    const doubleRef = `DBL-${Date.now()}`;
    const txRef = `KUD-${Date.now().toString().slice(-8)}`;

    const { record, tx } = recordDoubleEntryTransaction({
      transactionRef: txRef,
      doubleEntryRef: doubleRef,
      amount,
      fee: 0,
      debitAccount: '1001-USER-WALLETS',
      debitAccountName: user.fullName,
      creditAccount: '5001-SAFEBOX-INTEREST-POOL',
      creditAccountName: `SafeBox: ${vault.title}`,
      title: `Deposit to SafeBox (${vault.title})`,
      subtitle: `Earning ${vault.interestRatePA}% p.a.`,
      category: 'Savings',
      type: 'savings',
    });

    addLedgerRecordLocally(record, tx);

    setVaults((prev) =>
      prev.map((v) => (v.id === vaultId ? { ...v, currentAmount: v.currentAmount + amount } : v))
    );
  };

  // 6. Virtual Card Operations
  const handleToggleFreezeCard = (cardId: string) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, isFrozen: !c.isFrozen } : c))
    );
  };

  const handleTopUpCard = (cardId: string, amount: number) => {
    const doubleRef = `DBL-${Date.now()}`;
    const txRef = `KUD-${Date.now().toString().slice(-8)}`;

    const card = cards.find((c) => c.id === cardId);
    if (!card) return;

    const { record, tx } = recordDoubleEntryTransaction({
      transactionRef: txRef,
      doubleEntryRef: doubleRef,
      amount,
      fee: 0,
      debitAccount: '1001-USER-WALLETS',
      debitAccountName: user.fullName,
      creditAccount: '6001-CARD-CLEARING-POOL',
      creditAccountName: `Virtual ${card.currency} Card`,
      title: `Virtual Card Top-up`,
      subtitle: `${card.currency} Card (${card.cardNumber.slice(-4)})`,
      category: 'Shopping',
      type: 'send',
    });

    addLedgerRecordLocally(record, tx);

    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, balance: c.balance + amount } : c))
    );
  };

  const handleCreateCard = (cardData: Omit<VirtualCard, 'id'>) => {
    const newCard: VirtualCard = { ...cardData, id: `card-${Date.now()}` };
    setCards((prev) => [...prev, newCard]);
  };

  // 7. Loans
  const handleDisburseLoan = (amount: number, tenureDays: number) => {
    const doubleRef = `DBL-${Date.now()}`;
    const txRef = `KUD-${Date.now().toString().slice(-8)}`;
    const interest = Math.round(amount * 0.05);

    const { record, tx } = recordDoubleEntryTransaction({
      transactionRef: txRef,
      doubleEntryRef: doubleRef,
      amount,
      fee: 0,
      debitAccount: '7001-LOANS-DISBURSEMENT-POOL',
      debitAccountName: 'Kudi Instant Credit',
      creditAccount: '1001-USER-WALLETS',
      creditAccountName: user.fullName,
      title: `Instant Loan Disbursement`,
      subtitle: `${tenureDays} Days Tenure`,
      category: 'Loans',
      type: 'loan',
    });

    addLedgerRecordLocally(record, tx);

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + tenureDays);

    setActiveLoan({
      id: `loan-${Date.now()}`,
      principalAmount: amount,
      interestAmount: interest,
      totalRepayable: amount + interest,
      tenureDays,
      dueDate: dueDate.toISOString().split('T')[0],
      disbursedDate: new Date().toISOString().split('T')[0],
      status: 'active',
    });

  };

  const handleRepayLoan = (loanId: string, amount: number) => {
    const doubleRef = `DBL-${Date.now()}`;
    const txRef = `KUD-${Date.now().toString().slice(-8)}`;

    const { record, tx } = recordDoubleEntryTransaction({
      transactionRef: txRef,
      doubleEntryRef: doubleRef,
      amount,
      fee: 0,
      debitAccount: '1001-USER-WALLETS',
      debitAccountName: user.fullName,
      creditAccount: '7001-LOANS-DISBURSEMENT-POOL',
      creditAccountName: 'Loan Settlement',
      title: `Loan Full Repayment`,
      subtitle: `Credit Score Boosted!`,
      category: 'Loans',
      type: 'withdraw',
    });

    addLedgerRecordLocally(record, tx);
    setActiveLoan(null);
  };

  // 8. Betting
  const handleExecuteBetting = (platform: string, userId: string, amount: number) => {
    handleExecuteBill({
      title: `${platform} Wallet Deposit`,
      billerName: `${platform} (ID: ${userId})`,
      amount,
      fee: 0,
      category: 'Bills & Utilities',
    });
  };

  // 9. QR Pay
  const handleExecuteQRPay = (recipient: string, amount: number) => {
    handleExecuteSend(amount, 'kudi', recipient, 'Kudi Pay', '0129384812');
  };

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-teal-600 selection:text-white pb-20">
      {/* Auth Modal overlay if logged out */}
      {!isLoggedIn && <AuthModal onLoginSuccess={() => setIsLoggedIn(true)} />}

      {/* Top Header Navigation */}
      <HeaderNav
        user={user}
        notifications={notifications}
        isMobileFrame={isMobileFrame}
        setIsMobileFrame={setIsMobileFrame}
        onOpenNotifications={() => setActiveModal('notifications')}
        onOpenAdmin={() => setActiveModal('admin')}
        onOpenKYC={() => setActiveModal('kyc')}
        onOpenProfile={() => setActiveTab('profile')}
        onOpenAuth={() => setIsLoggedIn(!isLoggedIn)}
        isAuthenticated={isLoggedIn}
      />

      {/* Main Container */}
      <main className={`mx-auto px-4 sm:px-8 py-6 sm:py-8 ${isMobileFrame ? 'max-w-md' : 'max-w-7xl'}`}>
        {/* HOME DASHBOARD TAB */}
        {activeTab === 'home' && (
          <div className={isMobileFrame ? 'space-y-6' : 'grid grid-cols-1 lg:grid-cols-3 gap-8'}>
            {/* Main Primary Feed */}
            <div className={isMobileFrame ? 'space-y-6' : 'lg:col-span-2 space-y-8'}>
              {/* Hero Balance Card */}
              <HeroBalanceCard
                balance={userBalance}
                user={user}
                onSend={() => setActiveModal('send')}
                onAddMoney={() => setActiveModal('add')}
                onWithdraw={() => setActiveModal('withdraw')}
                onOpenQR={() => setActiveModal('qr')}
                onOpenKYC={() => setActiveModal('kyc')}
              />

              {/* Quick Services Grid */}
              <QuickServicesGrid
                onOpenModal={(modalKey) => {
                  if (modalKey === 'airtime' || modalKey === 'data') {
                    setInitialBillType(modalKey as any);
                    setActiveModal('bills');
                  } else if (modalKey === 'bills') {
                    setActiveModal('bills');
                  } else if (modalKey === 'savings_create' || modalKey === 'savings') {
                    setActiveModal('savings');
                  } else if (modalKey === 'loan') {
                    setActiveModal('loans');
                  } else if (modalKey === 'betting') {
                    setActiveModal('betting');
                  } else if (modalKey === 'receipt') {
                    setActiveTab('cards');
                  }
                }}
              />

              {/* Transaction Feed */}
              <TransactionHistory
                transactions={transactions}
                onSelectTransaction={(tx) => setSelectedTxForReceipt(tx)}
              />
            </div>

            {/* Right Side Insights & Quick Action Cards (Desktop Rail) */}
            {!isMobileFrame && (
              <div className="space-y-6">
                {/* SafeBox Savings Widget */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-800">SafeBox Savings</h3>
                    <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">15% PA</span>
                  </div>
                  <div className="text-center py-2">
                    <p className="text-xs text-slate-500 mb-1">Available in SafeBox Vaults</p>
                    <p className="text-3xl font-black text-slate-900 tracking-tight">
                      ₦{(vaults.reduce((acc, v) => acc + v.currentBalance, 0)).toLocaleString()}
                    </p>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-teal-600 h-full w-2/3" />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Active Goals: {vaults.length}</span>
                      <span className="font-bold text-slate-700">Target: ₦1.2M</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('savings')}
                    className="w-full mt-6 py-2.5 border-2 border-teal-600 text-teal-700 hover:bg-teal-50 rounded-xl font-bold text-sm transition-colors"
                  >
                    Go to SafeBox Hub
                  </button>
                </div>

                {/* Refer & Earn Banner */}
                <div className="bg-teal-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
                  <h3 className="font-bold text-lg mb-1">Refer & Earn Rewards</h3>
                  <p className="text-teal-200 text-xs mb-4">
                    Get ₦1,000 instant credit for every friend who joins Kudi with your code.
                  </p>
                  <div className="flex items-center gap-2 p-2.5 bg-white/10 rounded-xl border border-white/20">
                    <code className="flex-1 text-xs font-mono font-bold text-emerald-300">{user.kudiTag}</code>
                    <button
                      onClick={() => navigator.clipboard.writeText(user.kudiTag)}
                      className="bg-white text-teal-900 px-3 py-1 rounded-lg text-xs font-bold hover:bg-teal-50 transition-colors"
                    >
                      Copy Code
                    </button>
                  </div>
                </div>

                {/* Virtual Card Preview Widget */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-800">My Virtual Card</h3>
                    <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">USD Active</span>
                  </div>
                  {cards[0] && (
                    <div className="aspect-[1.6/1] bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 rounded-2xl p-5 relative flex flex-col justify-between text-white shadow-md">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold uppercase tracking-wider text-teal-300">{cards[0].cardType}</span>
                        <span className="text-white/60 text-xs italic font-serif">{cards[0].brand || 'VISA'}</span>
                      </div>
                      <div>
                        <p className="text-white tracking-widest text-base font-mono mb-1">{cards[0].cardNumber}</p>
                        <div className="flex justify-between items-end">
                          <p className="text-white/70 text-[10px] uppercase font-bold">{cards[0].cardHolder}</p>
                          <p className="text-white/70 text-[10px] uppercase font-bold">{cards[0].expiryDate}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  <button
                    onClick={() => setActiveTab('cards')}
                    className="w-full mt-4 py-2 text-teal-700 text-xs font-bold hover:underline text-center block"
                  >
                    View Card Details & USD Topup →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CARDS TAB */}
        {activeTab === 'cards' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <VirtualCardsModal
              cards={cards}
              userBalance={userBalance}
              onToggleFreeze={handleToggleFreezeCard}
              onTopUpCard={handleTopUpCard}
              onCreateCard={handleCreateCard}
            />
          </div>
        )}

        {/* SAVINGS TAB */}
        {activeTab === 'savings' && (
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-teal-800 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold">SafeBox Wealth Vaults</h3>
                <p className="text-xs text-teal-200 mt-0.5">Earn up to 18% p.a. daily compound interest with zero lock fees</p>
              </div>
              <button
                onClick={() => setActiveModal('savings')}
                className="px-5 py-2.5 rounded-xl bg-white text-teal-900 hover:bg-teal-50 font-bold text-xs transition-all shadow-md"
              >
                + Create Savings Goal
              </button>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <SavingsVaultModal
                isOpen={true}
                onClose={() => setActiveTab('home')}
                vaults={vaults}
                userBalance={userBalance}
                onCreateVault={handleCreateVault}
                onDepositVault={handleDepositVault}
              />
            </div>
          </div>
        )}

        {/* INSIGHTS TAB */}
        {activeTab === 'insights' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <InsightsTab currentBalance={userBalance} />
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm max-w-2xl mx-auto">
            <ProfileTab
              user={user}
              onOpenKYC={() => setActiveModal('kyc')}
              onToggleBiometric={() =>
                setUser((prev) => ({ ...prev, biometricEnabled: !prev.biometricEnabled }))
              }
              onLogout={() => setIsLoggedIn(false)}
            />
          </div>
        )}
      </main>

      {/* BOTTOM NAVIGATION BAR */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* MODALS */}
      <SendMoneyModal
        isOpen={activeModal === 'send'}
        onClose={() => setActiveModal(null)}
        userBalance={userBalance}
        beneficiaries={beneficiaries}
        onExecuteSend={handleExecuteSend}
      />

      <AddMoneyModal
        isOpen={activeModal === 'add'}
        onClose={() => setActiveModal(null)}
        userAccount={{
          bankName: user.bankName,
          accountNumber: user.accountNumber,
          accountName: user.fullName,
        }}
        onExecuteAdd={handleExecuteAddMoney}
      />

      <WithdrawModal
        isOpen={activeModal === 'withdraw'}
        onClose={() => setActiveModal(null)}
        userBalance={userBalance}
        onExecuteWithdraw={handleExecuteWithdraw}
      />

      <BillsModal
        isOpen={activeModal === 'bills'}
        onClose={() => setActiveModal(null)}
        initialType={initialBillType}
        userBalance={userBalance}
        userPhone={user.phoneNumber}
        onExecuteBill={handleExecuteBill}
      />

      {activeModal === 'savings' && activeTab !== 'savings' && (
        <SavingsVaultModal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          vaults={vaults}
          userBalance={userBalance}
          onCreateVault={handleCreateVault}
          onDepositVault={handleDepositVault}
        />
      )}

      <LoansModal
        isOpen={activeModal === 'loans'}
        onClose={() => setActiveModal(null)}
        activeLoan={activeLoan}
        onDisburseLoan={handleDisburseLoan}
        onRepayLoan={handleRepayLoan}
        kycTier={user.kycTier}
      />

      <BettingModal
        isOpen={activeModal === 'betting'}
        onClose={() => setActiveModal(null)}
        userBalance={userBalance}
        onExecuteBetting={handleExecuteBetting}
      />

      <QRCodeModal
        isOpen={activeModal === 'qr'}
        onClose={() => setActiveModal(null)}
        user={user}
        onExecuteQRPay={handleExecuteQRPay}
      />

      <KYCUpgradeModal
        isOpen={activeModal === 'kyc'}
        onClose={() => setActiveModal(null)}
        user={user}
        onUpgradeTier={(tier) => setUser((prev) => ({ ...prev, kycTier: tier }))}
      />

      <NotificationsDrawer
        isOpen={activeModal === 'notifications'}
        onClose={() => setActiveModal(null)}
        notifications={notifications}
        onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
      />

      <AdminDashboard
        isOpen={activeModal === 'admin'}
        onClose={() => setActiveModal(null)}
        ledger={ledger}
        transactions={transactions}
        disputes={disputes}
        onResolveDispute={(id) =>
          setDisputes((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'resolved' } : d)))
        }
      />

      {/* RECEIPT MODAL */}
      <TransactionReceiptModal
        transaction={selectedTxForReceipt}
        onClose={() => setSelectedTxForReceipt(null)}
      />
    </div>
  );
}
