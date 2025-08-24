import type { Comment } from '@/lib/types';
import CommentList from './CommentList';
import CommentForm from './CommentForm';
import { Separator } from '@/components/ui/separator';

interface CommentSectionProps {
  projectId: string;
  comments: Comment[];
}

export default function CommentSection({ projectId, comments }: CommentSectionProps) {
  return (
    <section className="mt-12">
      <Separator className="my-8" />
      <h2 className="text-2xl font-bold font-headline mb-6">Community Discussion</h2>
      <div className="space-y-8">
        <CommentForm projectId={projectId} />
        <CommentList comments={comments} />
      </div>
    </section>
  );
}
