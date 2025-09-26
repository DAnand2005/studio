'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { generateInterviewQuestions } from '@/ai/flows/generate-interview-questions';
import { provideInterviewFeedback, type ProvideInterviewFeedbackOutput } from '@/ai/flows/provide-interview-feedback';
import { sendConfirmationEmail } from '@/ai/flows/send-confirmation-email';

const scheduleInterviewSchema = z.object({
  role: z.string().min(1, 'Role is required.'),
  datetime: z.string().min(1, 'Date and time are required.'),
  email: z.string().email('Invalid email address.'),
});

interface ScheduleInterviewState {
  error?: string;
  success?: boolean;
}

export async function scheduleInterview(
  prevState: ScheduleInterviewState,
  formData: FormData
): Promise<ScheduleInterviewState> {
  const validatedFields = scheduleInterviewSchema.safeParse({
    role: formData.get('role'),
    datetime: formData.get('datetime'),
    email: formData.get('email'),
  });

  if (!validatedFields.success) {
    return { error: validatedFields.error.flatten().fieldErrors.role?.[0] || validatedFields.error.flatten().fieldErrors.datetime?.[0] || validatedFields.error.flatten().fieldErrors.email?.[0] || 'Invalid form data.' };
  }
  
  const { role, datetime, email } = validatedFields.data;

  try {
    // In a real application, you would save this to a database.
    console.log(`Interview scheduled for ${role} at ${datetime} for ${email}.`);

    // Send confirmation email immediately.
    await sendConfirmationEmail({ role, datetime, email });

    return { success: true };

  } catch (e) {
    console.error(e);
    return { error: 'Failed to schedule interview. Please try again.' };
  }
}

export async function createInterview(
  prevState: any,
  formData: FormData
): Promise<any> {
    // This function is no longer used for scheduling.
    // It can be kept for other purposes or removed.
    // For now, let's keep it but it's not active in the new flow.
    return { error: 'This action is deprecated.' };
}


export interface InterviewData {
    questions: string[];
    jobDescription?: string;
    resumeText?: string;
}

export interface FeedbackData {
    transcript: { question: string; answer: string }[];
    feedback: ProvideInterviewFeedbackOutput;
}

export async function getFeedback(transcript: { question: string; answer: string }[], jobDescription?: string, resumeText?: string) {
    const interviewTranscript = transcript.map(t => `Interviewer: ${t.question}\nCandidate: ${t.answer}`).join('\n\n');
    
    try {
        const feedback = await provideInterviewFeedback({
            interviewTranscript,
            resume: resumeText || "No resume text available.",
            jobDescription,
        });

        const feedbackData: FeedbackData = {
            transcript,
            feedback,
        };
        const encodedData = Buffer.from(JSON.stringify(feedbackData)).toString('base64');
        return { success: true, data: encodedData };

    } catch (e) {
        console.error(e);
        return { success: false, error: 'Failed to generate feedback.' };
    }
}
