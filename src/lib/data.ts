
import { collection, getDocs, doc, getDoc, addDoc, updateDoc, increment, deleteDoc, query, orderBy, where, Timestamp, runTransaction, QueryDocumentSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import type { Project, Comment, ProjectVersion, ProjectFormData } from './types';

const PROJECTS_COLLECTION = 'projects';
const COMMENTS_COLLECTION = 'comments';
const VERSIONS_COLLECTION = 'versions';


// Helper to convert Firestore snapshot to project object
const fromProjectSnapshot = (doc: any): Project => {
    const data = doc.data();
    return {
        id: doc.id,
        title: data.title,
        summary: data.summary,
        description: data.description,
        tags: data.tags || [],
        likes: data.likes || 0,
        imageUrl: data.imageUrl,
        createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
        versions: [], // versions and comments will be fetched separately
        comments: [],
    };
};

const fromCommentSnapshot = (doc: any): Comment => {
    const data = doc.data();
    return {
        id: doc.id,
        author: data.author,
        text: data.text,
        createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
        projectId: data.projectId,
        isApproved: data.isApproved || false,
    }
}

const fromVersionSnapshot = (doc: any): ProjectVersion => {
    const data = doc.data();
    return {
        id: doc.id,
        version: data.version,
        createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
        demoUrl: data.demoUrl,
        repoUrl: data.repoUrl,
    }
}


export const getProjects = async (): Promise<Project[]> => {
    const q = query(collection(db, PROJECTS_COLLECTION), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const projects = await Promise.all(snapshot.docs.map(async (doc) => {
        const project = fromProjectSnapshot(doc);
        
        // Fetch versions for each project
        const versionsQuery = query(collection(db, PROJECTS_COLLECTION, doc.id, VERSIONS_COLLECTION), orderBy('createdAt', 'desc'));
        const versionsSnapshot = await getDocs(versionsQuery);
        project.versions = versionsSnapshot.docs.map(fromVersionSnapshot);

        // Fetch comments for each project
        const commentsQuery = query(collection(db, COMMENTS_COLLECTION), where('projectId', '==', doc.id));
        const commentsSnapshot = await getDocs(commentsQuery);
        project.comments = commentsSnapshot.docs.map(fromCommentSnapshot).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        return project;
    }));
    return projects;
};

export const getAdminProjects = async (): Promise<Project[]> => {
    const q = query(collection(db, PROJECTS_COLLECTION), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    // Less data needed for the admin list view
    return Promise.all(snapshot.docs.map(async (d) => {
        const project = fromProjectSnapshot(d);
        const commentsQuery = query(collection(db, COMMENTS_COLLECTION), where('projectId', '==', d.id));
        const commentsSnapshot = await getDocs(commentsQuery);
        project.comments = commentsSnapshot.docs.map(fromCommentSnapshot);
        return project;
    }));
}

export const getAdminComments = async (): Promise<(Comment & { projectTitle: string })[]> => {
    const commentsQuery = query(collection(db, COMMENTS_COLLECTION), orderBy('createdAt', 'desc'));
    const commentsSnapshot = await getDocs(commentsQuery);
    
    const comments = await Promise.all(commentsSnapshot.docs.map(async (commentDoc) => {
        const comment = fromCommentSnapshot(commentDoc);
        let projectTitle = 'Unknown Project';
        if (comment.projectId) {
            const projectDoc = await getDoc(doc(db, PROJECTS_COLLECTION, comment.projectId));
            if (projectDoc.exists()) {
                projectTitle = projectDoc.data().title;
            }
        }
        return { ...comment, projectTitle };
    }));

    return comments;
}


export const getProjectById = async (id: string): Promise<Project | undefined> => {
    const projectDoc = await getDoc(doc(db, PROJECTS_COLLECTION, id));
    if (!projectDoc.exists()) {
        return undefined;
    }
    
    const project = fromProjectSnapshot(projectDoc);
    
    // Fetch versions
    const versionsQuery = query(collection(db, PROJECTS_COLLECTION, id, VERSIONS_COLLECTION), orderBy('createdAt', 'desc'));
    const versionsSnapshot = await getDocs(versionsQuery);
    project.versions = versionsSnapshot.docs.map(fromVersionSnapshot);

    // Fetch comments
    const commentsQuery = query(collection(db, COMMENTS_COLLECTION), where('projectId', '==', id));
    const commentsSnapshot = await getDocs(commentsQuery);
    project.comments = commentsSnapshot.docs.map(fromCommentSnapshot).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return project;
};

export const addComment = async (projectId: string, comment: { author: string; text: string }): Promise<Comment> => {
    const projectRef = doc(db, PROJECTS_COLLECTION, projectId);
    const projectDoc = await getDoc(projectRef);
    if (!projectDoc.exists()) throw new Error('Project not found');

    const newComment = {
        projectId,
        ...comment,
        isApproved: false, // Comments start as unapproved
        createdAt: Timestamp.fromDate(new Date()),
    };

    const docRef = await addDoc(collection(db, COMMENTS_COLLECTION), newComment);
    
    return {
      id: docRef.id,
      ...comment,
      isApproved: false,
      createdAt: newComment.createdAt.toDate().toISOString()
    };
};

export const likeProject = async (projectId: string): Promise<number> => {
    const projectRef = doc(db, PROJECTS_COLLECTION, projectId);
    const projectDoc = await getDoc(projectRef);
    if (!projectDoc.exists()) throw new Error('Project not found');

    await updateDoc(projectRef, {
        likes: increment(1)
    });
    
    const updatedDoc = await getDoc(projectRef);
    return updatedDoc.data()?.likes || 0;
};

export const createProject = async (data: Omit<ProjectFormData, 'image'>, imageUrl: string | null | undefined): Promise<string> => {
  return runTransaction(db, async (transaction) => {
    const projectRef = doc(collection(db, PROJECTS_COLLECTION));

    const newProjectData: { [key: string]: any } = {
      title: data.title,
      summary: data.summary,
      description: data.description,
      tags: data.tags.split(',').map(tag => tag.trim()).filter(Boolean),
      likes: 0,
      createdAt: Timestamp.fromDate(new Date()),
      imageUrl: imageUrl || null
    };
    
    transaction.set(projectRef, newProjectData);

    const versionRef = doc(collection(db, PROJECTS_COLLECTION, projectRef.id, VERSIONS_COLLECTION));
    
    const newVersionData: { [key: string]: any } = {
      version: data.version || '1.0.0',
      createdAt: Timestamp.fromDate(new Date()),
      demoUrl: data.demoUrl || null,
      repoUrl: data.repoUrl || null
    };

    transaction.set(versionRef, newVersionData);
    
    return projectRef.id;
  });
};


export const updateProject = async (projectId: string, data: Omit<ProjectFormData, 'image'>, imageUrl: string | null | undefined): Promise<void> => {
    const versionsQuery = query(collection(db, PROJECTS_COLLECTION, projectId, VERSIONS_COLLECTION), orderBy('createdAt', 'desc'));
    const versionsSnapshot = await getDocs(versionsQuery);
    const latestVersionDoc = versionsSnapshot.empty ? null : versionsSnapshot.docs[0];

    return runTransaction(db, async (transaction) => {
        const projectRef = doc(db, PROJECTS_COLLECTION, projectId);
        
        const projectDataToUpdate: { [key: string]: any } = {
            title: data.title,
            summary: data.summary,
            description: data.description,
            tags: data.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        };

        if(typeof imageUrl !== 'undefined') {
            projectDataToUpdate.imageUrl = imageUrl;
        }

        transaction.update(projectRef, projectDataToUpdate);

        if (latestVersionDoc) {
            const versionRef = doc(db, PROJECTS_COLLECTION, projectId, VERSIONS_COLLECTION, latestVersionDoc.id);
            
            const versionDataToUpdate: { [key: string]: any } = {
                version: data.version || latestVersionDoc.data().version,
                demoUrl: data.demoUrl || null,
                repoUrl: data.repoUrl || null,
            };
            
            transaction.update(versionRef, versionDataToUpdate);
        }
    });
};

export const deleteProject = async (projectId: string): Promise<void> => {
    await deleteDoc(doc(db, PROJECTS_COLLECTION, projectId));
};

export const deleteComment = async (commentId: string): Promise<void> => {
    const commentRef = doc(db, COMMENTS_COLLECTION, commentId);
    await deleteDoc(commentRef);
};

export const approveComment = async (commentId: string): Promise<void> => {
    const commentRef = doc(db, COMMENTS_COLLECTION, commentId);
    await updateDoc(commentRef, { isApproved: true });
};
