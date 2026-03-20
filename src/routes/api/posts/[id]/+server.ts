import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { posts, generateId } from '$lib/store';

// 게시글 상세 조회
export const GET: RequestHandler = async ({ params }) => {
	const post = posts.find((p) => p.id === params.id);

	if (!post) {
		return json({ error: '게시글을 찾을 수 없습니다' }, { status: 404 });
	}

	return json(post);
};

// 댓글 작성
export const POST: RequestHandler = async ({ params, request }) => {
	const post = posts.find((p) => p.id === params.id);

	if (!post) {
		return json({ error: '게시글을 찾을 수 없습니다' }, { status: 404 });
	}

	const body = await request.json();
	const { content, author } = body;

	if (!content?.trim()) {
		return json({ error: '댓글 내용을 입력해주세요' }, { status: 400 });
	}

	const comment = {
		id: generateId(),
		content: content.trim(),
		author: author?.trim() || '익명',
		createdAt: new Date()
	};

	post.comments.push(comment);

	return json(comment, { status: 201 });
};
