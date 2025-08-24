import ProjectForm from "@/components/admin/ProjectForm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { getProjectById } from "@/lib/data";
import { notFound } from "next/navigation";

export default async function EditProjectForm({ projectId }: { projectId: string }) {
  const project = await getProjectById(projectId);

  if (!project) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Edit Project</CardTitle>
          <CardDescription>Update the details for your project "{project.title}".</CardDescription>
        </CardHeader>
        <CardContent>
            <ProjectForm project={project} />
        </CardContent>
      </Card>
    </div>
  );
}
