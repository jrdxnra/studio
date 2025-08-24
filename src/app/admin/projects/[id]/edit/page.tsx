import EditProjectForm from "@/components/admin/EditProjectForm";

export default async function EditProjectPage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise;
  return <EditProjectForm projectId={params.id} />;
}
