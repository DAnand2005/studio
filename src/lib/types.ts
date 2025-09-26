export interface Interview {
  id: string;
  role: string;
  date: Date;
  status: 'Completed' | 'Scheduled' | 'Cancelled';
  score?: number;
}
