
import { getProjects } from '@/lib/data';
import ProjectList from '@/components/projects/ProjectList';
import { SearchX } from 'lucide-react';

export default async function Home({ searchParams: searchParamsProp }: { searchParams?: Promise<{ q?: string }> }) {
  const searchParams = await searchParamsProp;
  const allProjects = await getProjects();
  const searchQuery = searchParams?.q?.toLowerCase() || '';

  const filteredProjects = searchQuery
    ? allProjects.filter(project =>
        project.title.toLowerCase().includes(searchQuery) ||
        project.summary.toLowerCase().includes(searchQuery) ||
        project.tags.some(tag => tag.toLowerCase().includes(searchQuery))
      )
    : allProjects;
  
  return (
    <div className="space-y-12">
      <section className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-2">Projects</h1>
        {searchQuery && (
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                Search results for "{searchQuery}"
            </p>
        )}
      </section>
      
      {filteredProjects.length > 0 ? (
        <ProjectList projects={filteredProjects} />
      ) : (
        <section className="text-center py-16">
            <SearchX className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-2xl font-semibold">No Projects Found</h2>
            <p className="mt-2 text-muted-foreground">Your search for "{searchQuery}" did not match any projects.</p>
        </section>
      )}
    </div>
  );
}
