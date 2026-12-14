export type PointReason =
  | 'SAVE_LEAD'
  | 'GENERATE_DEMO'
  | 'APPROVE_DEMO'
  | 'SEND_OUTREACH'
  | 'INTERESTED_REPLY'
  | 'START_PROJECT'
  | 'ACCEPT_REQUEST'
  | 'AI_REPLY'
  | 'COMPLETE_MILESTONE'
  | 'APPROVE_TEMPLATE'
  | 'COMPLETE_PROJECT'
  | 'INVOICE_PAID'
  | 'PUBLISH_PORTFOLIO';

export interface PointEvent {
  id: string;
  freelancerId: string;
  reason: PointReason;
  points: number;
  label: string;
  refId: string;
  createdAt: string;
}
