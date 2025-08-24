
'use client';

import Link from 'next/link';
import type { Project } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import LikeButton from './LikeButton';
import { Button } from '../ui/button';
import { Github, PlayCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const latestVersion = [...project.versions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group">
      <Link href={`/projects/${project.id}`} className="flex flex-col flex-grow h-full text-foreground no-underline">
        <CardContent className="flex flex-col flex-grow p-6">
          <h3 className="text-xl font-bold font-headline mb-2 leading-tight">{project.title}</h3>
          <p className="text-muted-foreground text-sm mb-4 flex-grow line-clamp-3">{project.summary}</p>
          <div className="flex flex-wrap gap-1 mb-4">
            {project.tags.slice(0, 3).map(tag => (
              <Badge key={tag} variant="secondary">{tag}</Badge>
            ))}
            {project.tags.length > 3 && (
              <Badge variant="outline">+{project.tags.length - 3}</Badge>
            )}
          </div>
          <div className="flex justify-between items-center mt-auto pt-4 border-t border-border/50">
             <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{project.likes || 0} likes</span>
                <span>&bull;</span>
                <span>{project.versions.length} versions</span>
             </div>
            <div className="flex items-center gap-1">
                <LikeButton projectId={project.id} initialLikes={project.likes} />
                {latestVersion?.demoUrl && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-transparent" onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.open(latestVersion.demoUrl, '_blank'); }} aria-label="Live Demo">
                        <PlayCircle className="h-4 w-4" />
                    </Button>
                )}
                 {latestVersion?.repoUrl && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-transparent" onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.open(latestVersion.repoUrl, '_blank'); }} aria-label="Source Code">
                        <Github className="h-4 w-4" />
                    </Button>
                )}
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
