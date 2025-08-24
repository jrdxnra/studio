import { getProjectById } from '@/lib/data';
import { notFound } from 'next/navigation';
import ProjectDetail from '@/components/projects/ProjectDetail';
import CommentSection from '@/components/comments/CommentSection';

export const revalidate = 0; // Revalidate on every request

export default async function ProjectPage({ params }: { params: { id: string } }) {
  const project = await getProjectById(params.id);

  if (!project) {
    notFound();
  }

  // Filter for approved comments only on the public page
  const approvedComments = project.comments.filter(c => c.isApproved);

  return (
    <div className="max-w-4xl mx-auto">
      <ProjectDetail project={project} />
      <CommentSection projectId={project.id} comments={approvedComments} />
    </div>
  );
}
