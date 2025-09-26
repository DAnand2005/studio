'use server';

/**
 * @fileOverview A flow to send an interview confirmation email.
 *
 * - sendConfirmationEmail - A function that generates and "sends" a confirmation email.
 * - SendConfirmationEmailInput - The input type for the sendConfirmationEmail function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { format } from 'date-fns';

const SendConfirmationEmailInputSchema = z.object({
  email: z.string().email().describe('The recipient\'s email address.'),
  role: z.string().describe('The role for which the interview is scheduled.'),
  datetime: z.string().describe('The date and time of the interview in ISO format.'),
});

export type SendConfirmationEmailInput = z.infer<typeof SendConfirmationEmailInputSchema>;

export async function sendConfirmationEmail(
  input: SendConfirmationEmailInput
): Promise<void> {
  await sendConfirmationEmailFlow(input);
}

const prompt = ai.definePrompt({
  name: 'sendConfirmationEmailPrompt',
  input: {schema: SendConfirmationEmailInputSchema},
  prompt: `You are an email assistant. Generate a confirmation email for a mock interview.

To: {{email}}
Subject: Confirmation for your Mock Interview for {{role}}

Hi,

This email confirms that your mock interview for the **{{role}}** position has been scheduled.

**Interview Details:**
- **Date & Time:** {{datetime}}
- **Duration:** Approximately 30 minutes

You will receive another email with a link to join the session 3 hours before your scheduled time.

We look forward to helping you practice!

Best regards,
The AISpeak Team`,
});

const sendConfirmationEmailFlow = ai.defineFlow(
  {
    name: 'sendConfirmationEmailFlow',
    inputSchema: SendConfirmationEmailInputSchema,
  },
  async (input) => {
    const { output } = await prompt({
        ...input,
        // Format the date for the email body
        datetime: format(new Date(input.datetime), "eeee, MMMM do, yyyy 'at' p"),
    });

    console.log("Email content generated:", output);

    // In a real application, you would integrate an email sending service here.
    // For example, using a tool like Nodemailer or an API like SendGrid.
    // e.g., await emailTool.send({ to: input.email, subject: "...", body: output });
    
    console.log(`Simulating sending email to ${input.email}`);
  }
);
