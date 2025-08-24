
'use server';

import { revalidatePath } from 'next/cache';
import { addComment, getProjectById, likeProject, createProject, updateProject } from './data';
import { draftEmailNotification } from '@/ai/flows/draft-email-notification';
import { generateProjectTags } from '@/ai/flows/generate-project-tags';
import { summarizeProjectDescription } from '@/ai/flows/summarize-project-description';
import type { ProjectFormData } from '@/lib/types';


export async function handleCommentSubmit(projectId: string, formData: FormData) {
  const author = (formData.get('author') as string) || 'Anonymous';
  const text = formData.get('text') as string;

  if (!text) {
    return { error: 'Comment text cannot be empty.' };
  }

  try {
    const project = await getProjectById(projectId);
    if (!project) {
        return { error: 'Project not found.' };
    }

    await addComment(projectId, { author, text });
    
    // Trigger email notification flow
    try {
        const emailDraft = await draftEmailNotification({
            commentText: text,
            projectName: project.title,
            commentAuthor: author,
        });
        console.log("Drafted Email Notification:", emailDraft);
        // In a real app, this would be sent using an email service
    } catch (e) {
        console.error("Failed to draft email notification:", e);
    }
    
    revalidatePath(`/projects/${projectId}`);
    return { success: true };
  } catch (e) {
    console.error('Failed to submit comment:', e);
    const error = e instanceof Error ? e.message : 'An unknown error occurred';
    return { error };
  }
}

export async function handleLike(projectId: string) {
    try {
        await likeProject(projectId);
        revalidatePath('/');
        revalidatePath(`/projects/${projectId}`);
    } catch (e) {
        console.error('Failed to like project:', e);
        const error = e instanceof Error ? e.message : 'An unknown error occurred';
        return { error };
    }
}

export async function handleGenerateTags(description: string): Promise<string[] | { error: string }> {
  if (!description) {
    return { error: 'Project description is required to generate tags.' };
  }
  try {
    const result = await generateProjectTags({ projectDescription: description });
    return result.tags;
  } catch (e) {
    console.error("Failed to generate tags:", e);
    const error = e instanceof Error ? e.message : 'An unknown error occurred while generating tags.';
    return { error };
  }
}

export async function handleGenerateSummary(description: string): Promise<{ summary: string } | { error: string }> {
  if (!description) {
    return { error: 'Project description is required to generate a summary.' };
  }
  try {
    const result = await summarizeProjectDescription({ projectDescription: description });
    return { summary: result.summary };
  } catch (e) {
    console.error("Failed to generate summary:", e);
    const error = e instanceof Error ? e.message : 'An unknown error occurred while generating summary.';
    return { error };
  }
}


export async function handleCreateProject(projectData: Omit<ProjectFormData, 'image'>, imageUrl: string | null | undefined) {
    try {
        await createProject(projectData, imageUrl);

        revalidatePath('/admin/dashboard');
        revalidatePath('/');

        return { success: true };
    } catch (e) {
        console.error('[Action] handleCreateProject: An error occurred:', e);
        const error = e instanceof Error ? e.message : 'An unknown error occurred';
        return { error };
    }
}

export async function handleUpdateProject(projectId: string, projectData: Omit<ProjectFormData, 'image'>, imageUrl: string | null | undefined) {
    try {
        await updateProject(projectId, projectData, imageUrl);

        revalidatePath('/admin/dashboard');
        revalidatePath(`/projects/${projectId}`);
        revalidatePath('/');

        return { success: true };
    } catch (e) {
        console.error('[Action] handleUpdateProject: An error occurred:', e);
        const error = e instanceof Error ? e.message : 'An unknown error occurred during project update.';
        return { error };
    }
}
