import ProjectForm from "@/components/admin/ProjectForm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function NewProjectPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Create New Project</CardTitle>
          <CardDescription>Fill out the details below to add a new project to your portfolio.</CardDescription>
        </CardHeader>
        <CardContent>
            <ProjectForm />
        </CardContent>
      </Card>
    </div>
  );
}
