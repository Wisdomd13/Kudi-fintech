import { DoubleEntryRecord, Transaction } from '../types';

export interface LedgerBalanceSummary {
  walletBalance: number;
  totalInflows: number;
  totalOutflows: number;
  ledgerBalanced: boolean;
  totalDebitsAllAccounts: number;
  totalCreditsAllAccounts: number;
}

export function computeLedgerSummary(
  ledger: DoubleEntryRecord[],
  userWalletAccount: string = 'ACC_1001_SODIQ_WALLET'
): LedgerBalanceSummary {
  let walletBalance = 0;
  let totalInflows = 0;
  let totalOutflows = 0;
  let totalDebitsAllAccounts = 0;
  let totalCreditsAllAccounts = 0;

  for (const record of ledger) {
    totalDebitsAllAccounts += record.amount;
    totalCreditsAllAccounts += record.amount;

    // In double-entry for a user asset account:
    // Credit to user wallet = Money coming in (Inflow)
    // Debit to user wallet = Money going out (Outflow)
    if (record.creditAccount === userWalletAccount) {
      walletBalance += record.amount;
      totalInflows += record.amount;
    }
    if (record.debitAccount === userWalletAccount) {
      walletBalance -= record.amount;
      totalOutflows += record.amount;
    }
  }

  return {
    walletBalance,
    totalInflows,
    totalOutflows,
    ledgerBalanced: Math.abs(totalDebitsAllAccounts - totalCreditsAllAccounts) < 0.001,
    totalDebitsAllAccounts,
    totalCreditsAllAccounts,
  };
}

export function recordDoubleEntryTransaction(params: {
  transactionRef: string;
  doubleEntryRef: string;
  amount: number;
  fee?: number;
  debitAccount: string;
  debitAccountName: string;
  creditAccount: string;
  creditAccountName: string;
  title: string;
  subtitle: string;
  category: 'Transfers' | 'Bills & Utilities' | 'Airtime & Data' | 'Savings' | 'Shopping' | 'Entertainment' | 'Loans' | 'Rewards';
  type: Transaction['type'];
  recipient?: string;
  bankName?: string;
  accountNumber?: string;
  billerName?: string;
  tokenGenerated?: string;
}): { record: DoubleEntryRecord; tx: Transaction } {
  const timestamp = new Date().toISOString();
  const fee = params.fee || 0;
  const totalAmount = params.amount + fee;

  const hashSeed = `${params.transactionRef}-${timestamp}-${totalAmount}-${params.debitAccount}-${params.creditAccount}`;
  let hash = 0;
  for (let i = 0; i < hashSeed.length; i++) {
    hash = (hash << 5) - hash + hashSeed.charCodeAt(i);
    hash |= 0;
  }
  const auditHash = Math.abs(hash).toString(16).padStart(16, '0') + 'c91e2026';

  const record: DoubleEntryRecord = {
    id: params.doubleEntryRef,
    timestamp,
    transactionRef: params.transactionRef,
    debitAccount: params.debitAccount,
    debitAccountName: params.debitAccountName,
    creditAccount: params.creditAccount,
    creditAccountName: params.creditAccountName,
    amount: totalAmount,
    currency: 'NGN',
    narration: `${params.title} - ${params.subtitle}`,
    auditHash,
  };

  const tx: Transaction = {
    id: `tx_${Date.now()}`,
    reference: params.transactionRef,
    type: params.type,
    title: params.title,
    subtitle: params.subtitle,
    amount: params.amount,
    fee,
    status: 'successful',
    date: 'Just now',
    recipient: params.recipient,
    bankName: params.bankName,
    accountNumber: params.accountNumber,
    billerName: params.billerName,
    tokenGenerated: params.tokenGenerated,
    category: params.category,
    doubleEntryRef: params.doubleEntryRef,
  };

  return { record, tx };
}

