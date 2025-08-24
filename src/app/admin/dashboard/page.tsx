
import { getAdminProjects, getAdminComments, approveComment, deleteComment } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FolderKanban, Heart, MessageSquare, MoreHorizontal, PlusCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { revalidatePath } from 'next/cache';
import type { Project, Comment } from '@/lib/types';
import Link from 'next/link';
import AdminProjectList from '@/components/admin/AdminProjectList';


async function getDashboardStats() {
  const projects = await getAdminProjects();
  const comments = await getAdminComments();
  
  const totalLikes = projects.reduce((acc, p) => acc + (p.likes || 0), 0);

  return {
    totalProjects: projects.length,
    totalComments: comments.length,
    totalLikes,
    projects,
    comments,
  };
}

async function handleApprove(commentId: string) {
    'use server';
    await approveComment(commentId);
    revalidatePath('/admin/dashboard');
}

async function handleDelete(commentId: string) {
    'use server';
    await deleteComment(commentId);
    revalidatePath('/admin/dashboard');
}


export default async function AdminDashboard() {
  const { totalProjects, totalComments, totalLikes, comments } = await getDashboardStats();

  return (
    <div className="space-y-6">
      <header className='flex justify-between items-center'>
        <div>
          <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage your portfolio content.</p>
        </div>
        <Button asChild>
          <Link href="/admin/projects/new">
            <PlusCircle />
            New Project
          </Link>
        </Button>
      </header>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProjects}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLikes}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Comments</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalComments}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="projects">
        <TabsList>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
        </TabsList>
        <TabsContent value="projects">
          <AdminProjectList />
        </TabsContent>
        <TabsContent value="comments">
           <Card>
            <CardHeader>
                <CardTitle>Recent Comments</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Author</TableHead>
                            <TableHead>Comment</TableHead>
                            <TableHead className="hidden md:table-cell">Project</TableHead>
                            <TableHead className="hidden md:table-cell">Status</TableHead>
                            <TableHead><span className="sr-only">Actions</span></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {comments.slice(0, 10).map(comment => (
                            <TableRow key={comment.id}>
                                <TableCell className="font-medium">{comment.author}</TableCell>
                                <TableCell className="truncate max-w-xs">{comment.text}</TableCell>
                                <TableCell className="hidden md:table-cell">{comment.projectTitle}</TableCell>
                                <TableCell className="hidden md:table-cell">
                                    <Badge variant={comment.isApproved ? "default" : "secondary"}>
                                        {comment.isApproved ? 'Approved' : 'Pending'}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button aria-haspopup="true" size="icon" variant="ghost">
                                                <MoreHorizontal className="h-4 w-4" />
                                                <span className="sr-only">Toggle menu</span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            {!comment.isApproved && (
                                                <form action={handleApprove.bind(null, comment.id)}>
                                                    <button type="submit" className="w-full text-left">
                                                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Approve</DropdownMenuItem>
                                                    </button>
                                                </form>
                                            )}
                                            <form action={handleDelete.bind(null, comment.id)}>
                                                <button type="submit" className="w-full text-left">
                                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">Delete</DropdownMenuItem>
                                                </button>
                                            </form>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
