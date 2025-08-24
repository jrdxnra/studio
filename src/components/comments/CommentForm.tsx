'use client';

import { useRef, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { handleCommentSubmit } from '@/lib/actions';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast"
import { Send } from 'lucide-react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Submitting...' : <><Send className="mr-2" /> Submit Comment</>}
    </Button>
  );
}

export default function CommentForm({ projectId }: { projectId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const result = await handleCommentSubmit(projectId, formData);
      if (result?.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.error,
        });
      } else {
        toast({
          title: "Success",
          description: "Your comment has been submitted.",
        });
        formRef.current?.reset();
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Leave a Comment</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={handleSubmit} className="space-y-4">
          <Input name="author" placeholder="Your Name (optional)" />
          <Textarea name="text" placeholder="Write your comment here..." required rows={4} />
          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
