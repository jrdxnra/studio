'use server';

/**
 * @fileOverview This file defines a Genkit flow for drafting an email notification to the portfolio owner
 * when a new comment is submitted, including a summary of the comment.
 *
 * - emailNotification - A function that handles sending the email notification.
 * - EmailNotificationInput - The input type for the emailNotification function.
 * - EmailNotificationOutput - The return type for the emailNotification function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EmailNotificationInputSchema = z.object({
  commentText: z.string().describe('The text content of the comment.'),
  projectName: z.string().describe('The name of the project the comment belongs to.'),
  commentAuthor: z.string().describe('The author of the comment.'),
});
export type EmailNotificationInput = z.infer<typeof EmailNotificationInputSchema>;

const EmailNotificationOutputSchema = z.object({
  emailSubject: z.string().describe('The subject of the email.'),
  emailBody: z.string().describe('The body of the email, summarizing the comment.'),
});
export type EmailNotificationOutput = z.infer<typeof EmailNotificationOutputSchema>;

export async function emailNotification(input: EmailNotificationInput): Promise<EmailNotificationOutput> {
  return emailNotificationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'emailNotificationPrompt',
  input: {schema: EmailNotificationInputSchema},
  output: {schema: EmailNotificationOutputSchema},
  prompt: `You are an AI assistant tasked with drafting an email notification to a portfolio owner when a new comment is submitted on one of their projects.\n\nThe email should:\n- Have a concise and informative subject line.\n- Briefly summarize the comment, highlighting key points or questions.\n- Include the project name and the comment author.\n- Be professional and easy to read.\n\nHere's the comment information:\nProject Name: {{{projectName}}}\nComment Author: {{{commentAuthor}}}\nComment Text: {{{commentText}}}\n\nDraft the email subject and body accordingly. Focus on summarizing the comment effectively.\nSubject:\nEmail Body:\n`,
});

const emailNotificationFlow = ai.defineFlow(
  {
    name: 'emailNotificationFlow',
    inputSchema: EmailNotificationInputSchema,
    outputSchema: EmailNotificationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
