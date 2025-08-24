'use server';

/**
 * @fileOverview This file defines a Genkit flow for automatically generating relevant technology tags for a project.
 *
 * @exports generateProjectTags - An async function that generates technology tags for a given project description.
 * @exports GenerateProjectTagsInput - The input type for the generateProjectTags function.
 * @exports GenerateProjectTagsOutput - The output type for the generateProjectTags function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProjectTagsInputSchema = z.object({
  projectDescription: z
    .string()
    .describe('The description of the project for which tags need to be generated.'),
});
export type GenerateProjectTagsInput = z.infer<typeof GenerateProjectTagsInputSchema>;

const GenerateProjectTagsOutputSchema = z.object({
  tags: z
    .array(z.string())
    .describe('An array of technology tags relevant to the project.'),
});
export type GenerateProjectTagsOutput = z.infer<typeof GenerateProjectTagsOutputSchema>;

export async function generateProjectTags(input: GenerateProjectTagsInput): Promise<GenerateProjectTagsOutput> {
  return generateProjectTagsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProjectTagsPrompt',
  input: {schema: GenerateProjectTagsInputSchema},
  output: {schema: GenerateProjectTagsOutputSchema},
  prompt: `You are an expert in identifying technology tags for software projects.

  Given the following project description, generate a list of relevant technology tags that can be used to improve searchability and organization.

  Project Description: {{{projectDescription}}}

  Your response should be a JSON array of strings, where each string is a technology tag.  Do not include any introductory or concluding remarks, just the JSON.  Do not include any tags that are not directly related to technologies used in the project.`,
});

const generateProjectTagsFlow = ai.defineFlow(
  {
    name: 'generateProjectTagsFlow',
    inputSchema: GenerateProjectTagsInputSchema,
    outputSchema: GenerateProjectTagsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
