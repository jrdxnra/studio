
import Image from 'next/image';
import type { Project } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Github, PlayCircle, Calendar, Tag } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import LikeButton from './LikeButton';
import { format } from 'date-fns';

interface ProjectDetailProps {
  project: Project;
}

export default function ProjectDetail({ project }: ProjectDetailProps) {
  const sortedVersions = [...project.versions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <article className="space-y-8">
      <header>
        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-3">{project.title}</h1>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
           <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>Created on {format(new Date(project.createdAt), 'MMMM d, yyyy')}</span>
          </div>
          <LikeButton projectId={project.id} initialLikes={project.likes} />
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
            {project.tags.map(tag => (
                <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    {tag}
                </Badge>
            ))}
        </div>
      </header>
      
      <Separator />

      <section>
          <h2 className="text-2xl font-bold font-headline mb-4">About this project</h2>
          <div className="prose prose-lg dark:prose-invert max-w-none text-foreground">
            <p>{project.description}</p>
          </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Versions & Links</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {sortedVersions.map(version => (
              <li key={version.id} className="flex flex-wrap items-center justify-between p-3 rounded-md bg-secondary/50">
                <div className="font-mono font-medium">
                  v{version.version}
                  <span className="text-muted-foreground text-xs ml-2">
                     ({format(new Date(version.createdAt), 'MMM yyyy')})
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2 sm:mt-0">
                  {version.demoUrl && (
                    <Button asChild variant="outline" size="sm">
                      <a href={version.demoUrl} target="_blank" rel="noopener noreferrer">
                        <PlayCircle /> Live Demo
                      </a>
                    </Button>
                  )}
                  {version.repoUrl && (
                    <Button asChild variant="outline" size="sm">
                      <a href={version.repoUrl} target="_blank" rel="noopener noreferrer">
                        <Github /> Source Code
                      </a>
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

    </article>
  );
}
