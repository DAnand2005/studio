import { config } from 'dotenv';
config();

import '@/ai/flows/provide-interview-feedback.ts';
import '@/ai/flows/generate-interview-questions.ts';
import '@/ai/flows/resume-analysis-for-interview.ts';
import '@/ai/flows/send-confirmation-email.ts';
