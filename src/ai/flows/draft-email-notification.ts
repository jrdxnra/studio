'use server';

/**
 * @fileOverview This file defines a Genkit flow for drafting an email notification to the portfolio owner
 * when a new comment is submitted. It includes the flow definition, input/output schemas, and a wrapper function.
 *
 * - draftEmailNotification - A function that triggers the email drafting process.
 * - DraftEmailNotificationInput - The input type for the draftEmailNotification function.
 * - DraftEmailNotificationOutput - The return type for the draftEmailNotification function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DraftEmailNotificationInputSchema = z.object({
  commentText: z.string().describe('The text content of the comment.'),
  projectName: z.string().describe('The name of the project the comment belongs to.'),
  commentAuthor: z.string().describe('The author of the comment.'),
});
export type DraftEmailNotificationInput = z.infer<typeof DraftEmailNotificationInputSchema>;

const DraftEmailNotificationOutputSchema = z.object({
  emailSubject: z.string().describe('The subject of the email.'),
  emailBody: z.string().describe('The body of the email, summarizing the comment.'),
});
export type DraftEmailNotificationOutput = z.infer<typeof DraftEmailNotificationOutputSchema>;

export async function draftEmailNotification(input: DraftEmailNotificationInput): Promise<DraftEmailNotificationOutput> {
  return draftEmailNotificationFlow(input);
}

const draftEmailNotificationPrompt = ai.definePrompt({
  name: 'draftEmailNotificationPrompt',
  input: {schema: DraftEmailNotificationInputSchema},
  output: {schema: DraftEmailNotificationOutputSchema},
  prompt: `You are an AI assistant tasked with drafting an email notification to a portfolio owner when a new comment is submitted on one of their projects.

  The email should:
  - Have a concise and informative subject line.
  - Briefly summarize the comment, highlighting key points or questions.
  - Include the project name and the comment author.
  - Be professional and easy to read.

  Here's the comment information:
  Project Name: {{{projectName}}}
  Comment Author: {{{commentAuthor}}}
  Comment Text: {{{commentText}}}

  Draft the email subject and body accordingly.
  Subject:
  Email Body:
  `,
});

const draftEmailNotificationFlow = ai.defineFlow(
  {
    name: 'draftEmailNotificationFlow',
    inputSchema: DraftEmailNotificationInputSchema,
    outputSchema: DraftEmailNotificationOutputSchema,
  },
  async input => {
    const {output} = await draftEmailNotificationPrompt(input);
    return output!;
  }
);
