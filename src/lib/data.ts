import type { Interview } from './types';

export const mockInterviews: Interview[] = [
  {
    id: '1',
    role: 'Senior Frontend Developer',
    date: new Date('2024-07-20T10:00:00Z'),
    status: 'Completed',
    score: 85,
  },
  {
    id: '2',
    role: 'Product Manager',
    date: new Date('2024-07-18T14:30:00Z'),
    status: 'Completed',
    score: 92,
  },
  {
    id: '3',
    role: 'UX/UI Designer',
    date: new Date('2024-07-15T09:00:00Z'),
    status: 'Completed',
    score: 78,
  },
  {
    id: '4',
    role: 'Data Scientist',
    date: new Date('2024-07-12T11:00:00Z'),
    status: 'Completed',
    score: 88,
  },
];
