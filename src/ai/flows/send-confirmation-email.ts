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
import nodemailer from 'nodemailer';

const SendConfirmationEmailInputSchema = z.object({
  email: z.string().email().describe("The recipient's email address."),
  role: z.string().describe('The role for which the interview is scheduled.'),
  datetime: z.string().describe('The date and time of the interview in ISO format.'),
});

export type SendConfirmationEmailInput = z.infer<typeof SendConfirmationEmailInputSchema>;

const EmailContentSchema = z.object({
    subject: z.string().describe('The subject line of the email.'),
    body: z.string().describe('The HTML body content of the email.'),
});

export async function sendConfirmationEmail(
  input: SendConfirmationEmailInput
): Promise<void> {
  await sendConfirmationEmailFlow(input);
}

const prompt = ai.definePrompt({
  name: 'sendConfirmationEmailPrompt',
  input: {schema: z.object({
    role: z.string(),
    formattedDateTime: z.string(),
  })},
  output: {schema: EmailContentSchema},
  prompt: `You are an email assistant. Generate the subject and a professional, friendly HTML body for a mock interview confirmation email.

Role: {{role}}
Date & Time: {{formattedDateTime}}

Generate the subject and body. The body should be nicely formatted HTML.
`,
});

const sendConfirmationEmailFlow = ai.defineFlow(
  {
    name: 'sendConfirmationEmailFlow',
    inputSchema: SendConfirmationEmailInputSchema,
  },
  async (input) => {
    const formattedDateTime = format(new Date(input.datetime), "eeee, MMMM do, yyyy 'at' p");

    const { output } = await prompt({
        role: input.role,
        formattedDateTime: formattedDateTime,
    });

    if (!output) {
      console.error('Failed to generate email content.');
      return;
    }

    const { subject, body } = output;
    
    // In a real application, you would integrate an email sending service here.
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_EMAIL,
            pass: process.env.GMAIL_APP_PASSWORD,
        },
    });

    const mailOptions = {
        from: process.env.GMAIL_EMAIL,
        to: input.email,
        subject: subject,
        html: body,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Confirmation email sent to ${input.email}`);
    } catch (error) {
        console.error('Error sending email:', error);
        // Depending on requirements, you might want to throw an error here
        // so the calling function knows the email failed to send.
    }
  }
);
