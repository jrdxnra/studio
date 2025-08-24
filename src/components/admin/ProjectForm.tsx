
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleCreateProject, handleUpdateProject, handleGenerateTags, handleGenerateSummary } from '@/lib/actions';
import type { Project } from '@/lib/types';
import { Wand2, Loader2, Tags } from 'lucide-react';
import { Separator } from '../ui/separator';
import { ImageUpload } from './ImageUpload';

const formSchema = z.object({
  title: z.string().min(2, { message: 'Title must be at least 2 characters.' }),
  summary: z.string().min(10, { message: 'Summary must be at least 10 characters.' }),
  description: z.string().min(20, { message: 'Description must be at least 20 characters.' }),
  tags: z.string().min(1, { message: 'Please provide at least one tag.' }),
  image: z.union([z.instanceof(File), z.string(), z.null()]),
  version: z.string().optional(),
  demoUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  repoUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
});

type FormValues = z.infer<typeof formSchema>;

interface ProjectFormProps {
  project?: Project;
}

export default function ProjectForm({ project }: ProjectFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isGeneratingTags, setIsGeneratingTags] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  
  const isEditMode = !!project;
  const latestVersion = isEditMode && project.versions.length > 0 ? [...project.versions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] : null;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: project?.title || '',
      summary: project?.summary || '',
      description: project?.description || '',
      tags: project?.tags?.join(', ') || '',
      image: project?.imageUrl || null,
      version: latestVersion?.version || '1.0.0',
      demoUrl: latestVersion?.demoUrl || '',
      repoUrl: latestVersion?.repoUrl || '',
    },
  });

  const generateTags = async () => {
    const description = form.getValues('description');
    if (!description) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please enter a project description first to generate tags.',
      });
      return;
    }
    
    setIsGeneratingTags(true);
    const result = await handleGenerateTags(description);
    setIsGeneratingTags(false);

    if (Array.isArray(result)) {
      form.setValue('tags', result.join(', '));
      toast({ title: 'Success', description: 'Tags have been generated!' });
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
  };

  const generateSummary = async () => {
    const description = form.getValues('description');
    if (!description) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please enter a project description first to generate a summary.',
      });
      return;
    }

    setIsGeneratingSummary(true);
    const result = await handleGenerateSummary(description);
    setIsGeneratingSummary(false);

    if (result.summary) {
      form.setValue('summary', result.summary);
      toast({ title: 'Success', description: 'Summary has been generated!' });
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
  };

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      try {
        let finalImageUrl: string | null | undefined = project?.imageUrl;
        const { image, ...projectData } = values;

        // If a new image file is selected (it will be a File object), upload it
        if (image instanceof File) {
            const storage = getStorage();
            const fileExtension = image.name.split('.').pop();
            const fileName = `proj-${Date.now()}-${Math.round(Math.random() * 1E9)}.${fileExtension}`;
            const storageRef = ref(storage, `project-images/${fileName}`);
            const uploadTask = uploadBytesResumable(storageRef, image);

            finalImageUrl = await new Promise((resolve, reject) => {
                uploadTask.on(
                    'state_changed',
                    (snapshot) => {
                      const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                      console.log('Upload is ' + progress + '% done');
                    },
                    (error) => {
                        console.error("Upload failed:", error);
                        reject(error);
                    },
                    () => {
                        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
                            resolve(downloadURL);
                        });
                    }
                );
            });
        } else if (image === null) {
            finalImageUrl = null;
        }

        const result = isEditMode
          ? await handleUpdateProject(project.id, projectData, finalImageUrl)
          : await handleCreateProject(projectData, finalImageUrl);

        if (result?.error) {
          toast({
            variant: 'destructive',
            title: `Error ${isEditMode ? 'updating' : 'creating'} project`,
            description: result.error,
          });
        } else {
          toast({
            title: `Project ${isEditMode ? 'Updated' : 'Created'}`,
            description: `The project "${values.title}" has been successfully ${isEditMode ? 'updated' : 'created'}.`,
          });
          router.push('/admin/dashboard');
          router.refresh();
        }
      } catch (error) {
          console.error("[ProjectForm] An error occurred during submission:", error);
          toast({
              variant: 'destructive',
              title: 'Submission Error',
              description: 'An unexpected error occurred. Please try again.',
          });
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Project Title</FormLabel>
              <FormControl><Input placeholder="My Awesome Project" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Project Description</FormLabel>
              <FormControl><Textarea placeholder="Describe your project in detail..." {...field} rows={6} /></FormControl>
              {!isEditMode && <FormDescription>This will be displayed on the project detail page. Use it to generate tags and a summary!</FormDescription>}
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="summary"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center justify-between">
                <span>Project Summary</span>
                {!isEditMode && (
                  <Button type="button" variant="outline" size="sm" onClick={generateSummary} disabled={isGeneratingSummary}>
                    {isGeneratingSummary ? <Loader2 className="animate-spin" /> : <Wand2 />}
                    Generate with AI
                  </Button>
                )}
              </FormLabel>
              <FormControl><Textarea placeholder="A brief, catchy summary for the project card." {...field} rows={2} /></FormControl>
              <FormDescription>This appears on the project listing card.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center justify-between">
                <span><Tags className="inline-block mr-2" />Tags</span>
                 {!isEditMode && (
                  <Button type="button" variant="outline" size="sm" onClick={generateTags} disabled={isGeneratingTags}>
                    {isGeneratingTags ? <Loader2 className="animate-spin" /> : <Wand2 />}
                    Generate with AI
                  </Button>
                )}
              </FormLabel>
              <FormControl><Input placeholder="React, Next.js, Firebase" {...field} /></FormControl>
              <FormDescription>Comma-separated list of technologies.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="image"
          render={({ field: { onChange, value, ...rest }}) => (
            <FormItem>
              <FormLabel>Project Image</FormLabel>
              <FormControl>
                <ImageUpload 
                  onFileSelect={(file) => onChange(file)}
                  currentImageUrl={typeof value === 'string' ? value : null}
                />
              </FormControl>
               <FormDescription>Upload the main project image. Max 4MB.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Separator />
        <h3 className="text-lg font-semibold font-headline pt-4">{isEditMode ? 'Latest Version Details' : 'Initial Version'}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
            control={form.control}
            name="version"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Version Number</FormLabel>
                <FormControl><Input placeholder="1.0.0" {...field} /></FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="demoUrl"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Live Demo URL</FormLabel>
                <FormControl><Input placeholder="https://myproject.com" {...field} /></FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="repoUrl"
            render={({ field }) => (
                <FormItem>
                <FormLabel>GitHub Repo URL</FormLabel>
                <FormControl><Input placeholder="https://github.com/user/repo" {...field} /></FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>


        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {isPending ? `${isEditMode ? 'Updating' : 'Creating'} Project...` : `${isEditMode ? 'Update' : 'Create'} Project`}
        </Button>
      </form>
    </Form>
  );
}
