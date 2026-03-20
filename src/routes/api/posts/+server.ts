import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { posts, generateId } from '$lib/store';
import type { Post } from '$lib/types';

// 게시글 목록 조회
export const GET: RequestHandler = async () => {
	const sortedPosts = [...posts].sort(
		(a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
	);
	return json(sortedPosts);
};

// 게시글 작성
export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json();
	const { title, content, author } = body;

	if (!title?.trim() || !content?.trim()) {
		return json({ error: '제목과 내용을 입력해주세요' }, { status: 400 });
	}

	const newPost: Post = {
		id: generateId(),
		title: title.trim(),
		content: content.trim(),
		author: author?.trim() || '익명',
		createdAt: new Date(),
		comments: []
	};

	posts.push(newPost);

	return json(newPost, { status: 201 });
};
