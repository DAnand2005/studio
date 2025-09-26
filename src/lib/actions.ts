'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { generateInterviewQuestions } from '@/ai/flows/generate-interview-questions';
import { provideInterviewFeedback, type ProvideInterviewFeedbackOutput } from '@/ai/flows/provide-interview-feedback';
import { sendConfirmationEmail } from '@/ai/flows/send-confirmation-email';
import { auth, adminAuth } from './firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { cookies } from 'next/headers';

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
    const fieldErrors = validatedFields.error.flatten().fieldErrors;
    return {
      error:
        fieldErrors.role?.[0] ||
        fieldErrors.datetime?.[0] ||
        fieldErrors.email?.[0] ||
        'Invalid form data.',
    };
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

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  email: z.string().email('Invalid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export async function signup(prevState: any, formData: FormData) {
  const validatedFields = signupSchema.safeParse(Object.fromEntries(formData));

  if (!validatedFields.success) {
    return { error: validatedFields.error.flatten().fieldErrors.password?.[0] || validatedFields.error.flatten().fieldErrors.email?.[0] || validatedFields.error.flatten().fieldErrors.name?.[0] || 'Invalid data.' };
  }

  const { email, password, name } = validatedFields.data;

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await adminAuth.updateUser(userCredential.user.uid, { displayName: name });
    const idToken = await userCredential.user.getIdToken();
    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });
    cookies().set('session', sessionCookie, { maxAge: expiresIn, httpOnly: true, secure: true });
  } catch (e: any) {
    return { error: e.message };
  }
  redirect('/dashboard');
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function login(prevState: any, formData: FormData) {
  const validatedFields = loginSchema.safeParse(Object.fromEntries(formData));

  if (!validatedFields.success) {
    return { error: 'Invalid email or password.' };
  }

  const { email, password } = validatedFields.data;

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const idToken = await userCredential.user.getIdToken();
    const expiresIn = 60 * 60 * 24 * 5 * 1000;
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });
    cookies().set('session', sessionCookie, { maxAge: expiresIn, httpOnly: true, secure: true });
  } catch (e: any) {
    return { error: 'Incorrect email or password.' };
  }

  redirect('/dashboard');
}

export async function logout() {
  cookies().delete('session');
  redirect('/login');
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
