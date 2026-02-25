export type RefundRequest = {
  id: string;
  customer_name: string | null;
  customer_email: string | null;
  last4_card_digits: string | null;
  issue_date: string | null;
  station: string | null;
  complaint_category: string | null;
  refund_status: 'pending' | 'scheduled' | 'done' | 'fraud_flagged';
  refund_scheduled_date: string | null;
  refund_processed_date: string | null;
  payment_verified: 'unverified' | 'pending' | 'verified' | 'failed';
  fraud_flag: boolean;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
  details_completed: boolean;
};

export type DashboardStats = {
  total: number;
  pending: number;
  scheduled: number;
  done: number;
  fraud: number;
  today: number;
  weekly: number;
};

export type User = {
  name: string;
  role: string;
};
