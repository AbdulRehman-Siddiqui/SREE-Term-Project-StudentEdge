import type { Role } from '../../auth/rules/role';

/** postInterests/{postId}_{studentId}: one interest per student per post. */
export function interestId(postId: string, studentId: string): string {
  return `${postId}_${studentId}`;
}

/** Only students can tell an alumnus they want a referral or mentorship, and not on their own post. */
export function interestBlocker(role: Role, uid: string, post: { authorId: string }): string | null {
  if (role !== 'student') return 'Only students can respond to alumni offers.';
  if (post.authorId === uid) return 'This is your own post.';
  return null;
}

export function interestCountLabel(n: number): string {
  return n === 1 ? '1 student interested' : `${n} students interested`;
}
