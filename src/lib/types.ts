

export interface ProjectVersion {
  id: string;
  version: string;
  createdAt: string;
  demoUrl?: string;
  repoUrl?: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  projectId: string;
  isApproved: boolean;
}

export interface Project {
  id:string;
  title: string;
  description: string;
  summary: string;
  tags: string[];
  likes: number;
  imageUrl: string;
  createdAt: string;
  versions: ProjectVersion[];
  comments: Comment[];
}

export interface ProjectFormData {
  title: string;
  summary: string;
  description: string;
  tags: string;
  image: File | string | null;
  version?: string;
  demoUrl?: string;
  repoUrl?: string;
}

    