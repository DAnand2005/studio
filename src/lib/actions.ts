'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { analyzeResumeForInterview, type AnalyzeResumeForInterviewOutput } from '@/ai/flows/resume-analysis-for-interview';
import { generateInterviewQuestions, type GenerateInterviewQuestionsOutput } from '@/ai/flows/generate-interview-questions';
import { provideInterviewFeedback, type ProvideInterviewFeedbackOutput } from '@/ai/flows/provide-interview-feedback';

const formSchema = z.object({
  jobDescription: z.string().optional(),
  resume: z.instanceof(File),
});

interface CreateInterviewState {
  error?: string;
}

export async function createInterview(
  prevState: CreateInterviewState,
  formData: FormData
): Promise<CreateInterviewState> {
  const validatedFields = formSchema.safeParse({
    jobDescription: formData.get('jobDescription'),
    resume: formData.get('resume'),
  });

  if (!validatedFields.success) {
    return { error: 'Invalid form data. Please check your inputs.' };
  }

  const { resume, jobDescription } = validatedFields.data;

  if (resume.size === 0) {
    return { error: 'Resume file is required.' };
  }
  
  if (resume.type !== 'application/pdf' && resume.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return { error: 'Invalid file type. Please upload a PDF or DOCX file.'};
  }

  try {
    const resumeBuffer = await resume.arrayBuffer();
    const resumeBase64 = Buffer.from(resumeBuffer).toString('base64');
    const resumeDataUri = `data:${resume.type};base64,${resumeBase64}`;
    
    const analysisPromise = analyzeResumeForInterview({ resumeDataUri, jobDescription });
    const analysisResult = await analysisPromise;

    const questionsPromise = generateInterviewQuestions({ 
        resumeText: analysisResult.experience, 
        jobDescription 
    });

    const [questionsResult] = await Promise.all([questionsPromise]);

    const interviewData = {
      analysis: analysisResult,
      questions: questionsResult.interviewQuestions,
      jobDescription: jobDescription,
      resumeText: analysisResult.experience 
    };

    const encodedData = Buffer.from(JSON.stringify(interviewData)).toString('base64');
    
    redirect(`/dashboard/interview/session?data=${encodedData}`);

  } catch (e) {
    console.error(e);
    return { error: 'Failed to process resume and generate questions. Please try again.' };
  }
}

export interface InterviewData {
    analysis: AnalyzeResumeForInterviewOutput;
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
