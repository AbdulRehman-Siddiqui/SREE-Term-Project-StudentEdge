import type { Role } from '../auth/types';

export type PostType = 'referral' | 'mentorship';
export const POST_TYPE_LABELS: Record<PostType, string> = { referral: 'Referral', mentorship: 'Mentorship' };

/** posts/{id}. Phone numbers are never stored on posts or shown in the feed. */
export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  type: PostType;
  title: string;
  details: string;
  createdAt: number; // ms
}

/** postInterests/{postId}_{studentId}. Contact is by UCP email; phone numbers are never stored. */
export interface PostInterest {
  id: string;
  postId: string;
  postTitle: string;
  postType: PostType;
  authorId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentRoll: string | null;
  createdAt: number;
}
