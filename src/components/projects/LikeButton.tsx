'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { handleLike } from '@/lib/actions';
import { cn } from '@/lib/utils';
import { Heart } from 'lucide-react';

interface LikeButtonProps {
  projectId: string;
  initialLikes: number;
}

export default function LikeButton({ projectId, initialLikes }: LikeButtonProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isPending, startTransition] = useTransition();

  const onLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLiked || isPending) return;
    
    setIsLiked(true);
    
    startTransition(() => {
      handleLike(projectId);
    });
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onLike}
      disabled={isPending || isLiked}
      className={cn(
        "h-8 w-8 text-muted-foreground hover:text-accent-foreground hover:bg-transparent",
        isLiked ? 'text-accent' : ''
        )}
    >
      <Heart
        className={cn(
          'w-4 h-4 transition-all',
           isLiked ? 'fill-current' : ''
        )}
      />
      <span className="sr-only">Like</span>
    </Button>
  );
}
