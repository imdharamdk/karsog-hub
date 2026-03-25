export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'lost' | 'won';

export type Lead = {
  _id?: string;
  name: string;
  email?: string;
  phone?: string;
  message?: string;
  source?: string;
  status: LeadStatus;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
};
