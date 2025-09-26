'use server';
/**
 * @fileOverview Analyzes a resume to extract skills, experience, and keywords for more relevant interview questions.
 *
 * - analyzeResumeForInterview - A function that handles the resume analysis process.
 * - AnalyzeResumeForInterviewInput - The input type for the analyzeResumeForInterview function.
 * - AnalyzeResumeForInterviewOutput - The return type for the analyzeResumeForInterview function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeResumeForInterviewInputSchema = z.object({
  resumeDataUri: z
    .string()
    .describe(
      "A resume file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  jobDescription: z.string().optional().describe('Optional job description to map with resume.'),
});
export type AnalyzeResumeForInterviewInput = z.infer<typeof AnalyzeResumeForInterviewInputSchema>;

const AnalyzeResumeForInterviewOutputSchema = z.object({
  skills: z.array(z.string()).describe('List of skills extracted from the resume.'),
  experience: z.string().describe('Summary of the candidate\'s experience.'),
  keywords: z.array(z.string()).describe('List of keywords extracted from the resume.'),
});
export type AnalyzeResumeForInterviewOutput = z.infer<typeof AnalyzeResumeForInterviewOutputSchema>;

export async function analyzeResumeForInterview(input: AnalyzeResumeForInterviewInput): Promise<AnalyzeResumeForInterviewOutput> {
  return analyzeResumeForInterviewFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeResumeForInterviewPrompt',
  input: {schema: AnalyzeResumeForInterviewInputSchema},
  output: {schema: AnalyzeResumeForInterviewOutputSchema},
  prompt: `You are an expert AI resume analyzer.

You will extract skills, experience, and keywords from the resume. If a job description is provided, map the resume to the job description.

Resume:
{{media url=resumeDataUri}}

Job Description (if provided):
{{jobDescription}}

Analyze the resume and extract the following information:
- skills: A list of skills mentioned in the resume.
- experience: A summary of the candidate's experience.
- keywords: A list of keywords relevant to the resume and job description.

Return the output in JSON format.`, 
});

const analyzeResumeForInterviewFlow = ai.defineFlow(
  {
    name: 'analyzeResumeForInterviewFlow',
    inputSchema: AnalyzeResumeForInterviewInputSchema,
    outputSchema: AnalyzeResumeForInterviewOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
