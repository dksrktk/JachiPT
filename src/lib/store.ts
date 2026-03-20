import type { Post } from './types';

// 임시 메모리 저장소 (나중에 DB로 교체)
export const posts: Post[] = [
	{
		id: '1',
		title: '안녕하세요! JachiPT 커뮤니티입니다',
		content: '자유롭게 이야기 나눠주세요.',
		author: '관리자',
		createdAt: new Date(),
		comments: []
	}
];

export function generateId(): string {
	return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
