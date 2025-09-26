'use server';

/**
 * @fileOverview An AI agent that provides interview feedback.
 *
 * - provideInterviewFeedback - A function that provides feedback based on the interview transcript and resume.
 * - ProvideInterviewFeedbackInput - The input type for the provideInterviewFeedback function.
 * - ProvideInterviewFeedbackOutput - The return type for the provideInterviewFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideInterviewFeedbackInputSchema = z.object({
  interviewTranscript: z
    .string()
    .describe('The transcript of the interview conversation.'),
  resume: z.string().describe('The text content of the candidate\'s resume.'),
  jobDescription: z
    .string()
    .optional()
    .describe('The job description for the role, if available.'),
});
export type ProvideInterviewFeedbackInput = z.infer<
  typeof ProvideInterviewFeedbackInputSchema
>;

const ProvideInterviewFeedbackOutputSchema = z.object({
  strengths: z.string().describe('The candidate\'s strengths.'),
  weaknesses: z.string().describe('The candidate\'s weaknesses.'),
  suggestedImprovements: z
    .string()
    .describe('Suggested improvements for the candidate.'),
});
export type ProvideInterviewFeedbackOutput = z.infer<
  typeof ProvideInterviewFeedbackOutputSchema
>;

export async function provideInterviewFeedback(
  input: ProvideInterviewFeedbackInput
): Promise<ProvideInterviewFeedbackOutput> {
  return provideInterviewFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'provideInterviewFeedbackPrompt',
  input: {schema: ProvideInterviewFeedbackInputSchema},
  output: {schema: ProvideInterviewFeedbackOutputSchema},
  prompt: `You are an expert interview coach providing feedback to candidates after a mock interview.

  Based on the interview transcript, the candidate's resume, and the job description (if available), provide a summary report highlighting the candidate's strengths, weaknesses, and suggested improvements.

  Interview Transcript: {{{interviewTranscript}}}
  Resume: {{{resume}}}
  Job Description (if available): {{{jobDescription}}}

  Strengths:
  Weaknesses:
  Suggested Improvements: `,
});

const provideInterviewFeedbackFlow = ai.defineFlow(
  {
    name: 'provideInterviewFeedbackFlow',
    inputSchema: ProvideInterviewFeedbackInputSchema,
    outputSchema: ProvideInterviewFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
