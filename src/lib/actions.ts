'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { generateInterviewQuestions } from '@/ai/flows/generate-interview-questions';
import { provideInterviewFeedback, type ProvideInterviewFeedbackOutput } from '@/ai/flows/provide-interview-feedback';
import { sendConfirmationEmail } from '@/ai/flows/send-confirmation-email';
import { adminAuth } from './firebase';
import { cookies } from 'next/headers';
import { FirebaseError } from 'firebase-admin';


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
    const fieldErrors = validatedFields.error.flatten().fieldErrors;
    return { error: fieldErrors.name?.[0] || fieldErrors.email?.[0] || fieldErrors.password?.[0] || 'Invalid data.' };
  }

  const { email, password, name } = validatedFields.data;

  try {
    await adminAuth.createUser({
        email,
        password,
        displayName: name,
    });
  } catch (e: unknown) {
    if (typeof e === 'object' && e !== null && 'code' in e && e.code === 'auth/email-already-exists') {
        return { error: 'An account with this email already exists.' };
    }
    console.error(e);
    return { error: 'Something went wrong during sign-up. Please try again.' };
  }
  redirect('/login?message=Account created. Please log in.');
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// This is a simplified fetch to verify password since Admin SDK can't do it directly
async function verifyPassword(email: string, oobCode: string): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: oobCode, returnSecureToken: true }),
  });

  if (!res.ok) {
    throw new Error('Password verification failed');
  }
  
  const data = await res.json();
  return data.idToken;
}


export async function login(prevState: any, formData: FormData) {
  const validatedFields = loginSchema.safeParse(Object.fromEntries(formData));

  if (!validatedFields.success) {
    return { error: 'Invalid email or password.' };
  }

  const { email, password } = validatedFields.data;

  try {
    // There's no admin.signInWithPassword. We need to verify the password.
    // The standard way is to use the client SDK and send the token, but to keep it
    // in server actions, we can use the REST API.
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    });

    if (!res.ok) {
      return { error: 'Incorrect email or password.' };
    }

    const { idToken } = await res.json();
    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });
    cookies().set('session', sessionCookie, { maxAge: expiresIn, httpOnly: true, secure: true });

  } catch (e: any) {
    console.error(e);
    return { error: 'An unexpected error occurred during login.' };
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
