export type KYCTier = 'Tier 1' | 'Tier 2' | 'Tier 3';

export interface UserProfile {
  id: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  kudiTag: string;
  accountNumber: string;
  bankName: string;
  kycTier: KYCTier;
  bvnVerified: boolean;
  ninVerified: boolean;
  avatarUrl: string;
  pin: string; // 4-digit PIN
  biometricEnabled: boolean;
  dailyTransferLimit: number;
  dailySpentSoFar: number;
  referralCode: string;
  referralEarnings: number;
  referralsCount: number;
}

export type TransactionType =
  | 'send'
  | 'add'
  | 'withdraw'
  | 'airtime'
  | 'data'
  | 'bill'
  | 'savings'
  | 'loan'
  | 'betting'
  | 'card'
  | 'qr'
  | 'reward';

export type TransactionStatus = 'successful' | 'pending' | 'failed';

export interface DoubleEntryRecord {
  id: string;
  timestamp: string;
  transactionRef: string;
  debitAccount: string; // e.g., 'ACC_1001_USER_WALLET', 'ACC_5001_BANK_CLEARING'
  debitAccountName: string;
  creditAccount: string; // e.g., 'ACC_2001_MERCHANT_PAYSTACK', 'ACC_1001_USER_WALLET'
  creditAccountName: string;
  amount: number;
  currency: string;
  narration: string;
  auditHash: string;
}

export interface Transaction {
  id: string;
  reference: string;
  type: TransactionType;
  title: string;
  subtitle: string;
  amount: number;
  fee: number;
  cashBack?: number;
  status: TransactionStatus;
  date: string;
  recipient?: string;
  bankName?: string;
  accountNumber?: string;
  billerName?: string;
  tokenGenerated?: string; // For electricity tokens
  category: 'Transfers' | 'Bills & Utilities' | 'Airtime & Data' | 'Savings' | 'Shopping' | 'Entertainment' | 'Loans' | 'Rewards';
  doubleEntryRef: string;
  notes?: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  accountNumber: string;
  bankName: string;
  bankCode: string;
  kudiTag?: string;
  avatar?: string;
  type: 'bank' | 'kudi' | 'phone';
}

export interface SavingsVault {
  id: string;
  title: string;
  category: 'Flex' | 'Target' | 'Fixed Lock';
  currentAmount: number;
  targetAmount: number;
  interestRatePA: number; // e.g. 15 for 15%
  earnedInterest: number;
  lockPeriodDays: number;
  autoSaveEnabled: boolean;
  autoSaveAmount?: number;
  startDate: string;
  maturityDate: string;
  color: string;
}

export interface VirtualCard {
  id: string;
  cardHolder: string;
  cardNumber: string; // Masked or full
  expiry: string;
  cvv: string;
  cardType: 'visa' | 'mastercard';
  currency: 'USD' | 'NGN';
  balance: number;
  isFrozen: boolean;
  monthlyLimit: number;
  spentThisMonth: number;
  billingAddress: string;
  colorTheme: 'teal' | 'gold' | 'obsidian' | 'emerald';
}

export interface ActiveLoan {
  id: string;
  principalAmount: number;
  interestAmount: number;
  totalRepayable: number;
  tenureDays: number;
  dueDate: string;
  disbursedDate: string;
  status: 'active' | 'repaid';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  type: 'credit' | 'debit' | 'security' | 'promo' | 'system';
  read: boolean;
  amount?: number;
}

export interface DisputeItem {
  id: string;
  transactionRef: string;
  userName: string;
  userPhone: string;
  issue: string;
  amount: number;
  status: 'open' | 'investigating' | 'resolved';
  createdAt: string;
}

export type ActiveTab = 'home' | 'cards' | 'savings' | 'insights' | 'profile';

export type ActiveModal =
  | null
  | 'send'
  | 'add'
  | 'withdraw'
  | 'airtime'
  | 'data'
  | 'bills'
  | 'savings_create'
  | 'loan'
  | 'betting'
  | 'qr'
  | 'referral'
  | 'kyc_upgrade'
  | 'notifications'
  | 'receipt'
  | 'admin'
  | 'pin_auth';
