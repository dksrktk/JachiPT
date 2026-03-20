<script lang="ts">
	import type { Post, Comment } from '$lib/types';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';

	let post: Post | null = $state(null);
	let commentContent = $state('');
	let commentAuthor = $state('');
	let isAnonymous = $state(false);
	let loading = $state(false);
	let error = $state('');

	onMount(async () => {
		await loadPost();
	});

	async function loadPost() {
		const res = await fetch(`/api/posts/${$page.params.id}`);
		if (res.ok) {
			post = await res.json();
		} else {
			error = '게시글을 찾을 수 없습니다';
		}
	}

	async function submitComment() {
		if (!commentContent.trim() || !post) return;
		loading = true;

		try {
			const res = await fetch(`/api/posts/${post.id}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					content: commentContent,
					author: isAnonymous ? '익명' : commentAuthor
				})
			});

			if (res.ok) {
				commentContent = '';
				commentAuthor = '';
				isAnonymous = false;
				await loadPost();
			}
		} finally {
			loading = false;
		}
	}

	function formatDate(date: Date | string) {
		return new Date(date).toLocaleDateString('ko-KR', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

<svelte:head>
	<title>{post?.title || '게시글'} - JachiPT</title>
</svelte:head>

<main>
	{#if error}
		<div class="error">
			<p>{error}</p>
			<a href="/community">목록으로</a>
		</div>
	{:else if post}
		<article>
			<header>
				<h1>{post.title}</h1>
				<div class="meta">
					<span>{post.author}</span>
					<span>{formatDate(post.createdAt)}</span>
				</div>
			</header>

			<div class="content">
				{post.content}
			</div>

			<a href="/community" class="back-link">목록으로</a>
		</article>

		<section class="comments">
			<h2>댓글 ({post.comments.length})</h2>

			<form onsubmit={(e) => { e.preventDefault(); submitComment(); }} class="comment-form">
				<div class="author-row">
					<input
						type="text"
						bind:value={commentAuthor}
						placeholder="닉네임"
						disabled={isAnonymous}
					/>
					<label class="anon-checkbox">
						<input type="checkbox" bind:checked={isAnonymous} />
						익명
					</label>
				</div>
				<textarea bind:value={commentContent} placeholder="댓글을 입력하세요" rows="3" required
				></textarea>
				<button type="submit" disabled={loading}>
					{loading ? '등록 중...' : '댓글 등록'}
				</button>
			</form>

			<div class="comment-list">
				{#each post.comments as comment}
					<div class="comment">
						<div class="comment-header">
							<strong>{comment.author}</strong>
							<span>{formatDate(comment.createdAt)}</span>
						</div>
						<p>{comment.content}</p>
					</div>
				{/each}

				{#if post.comments.length === 0}
					<p class="empty">아직 댓글이 없습니다.</p>
				{/if}
			</div>
		</section>
	{:else}
		<p>로딩 중...</p>
	{/if}
</main>

<style>
	main {
		max-width: 800px;
		margin: 0 auto;
		padding: 2rem;
	}

	article header {
		margin-bottom: 2rem;
		padding-bottom: 1rem;
		border-bottom: 1px solid #333;
	}

	h1 {
		margin: 0 0 0.5rem;
		color: #00d9ff;
	}

	.meta {
		display: flex;
		gap: 1rem;
		color: #666;
	}

	.content {
		white-space: pre-wrap;
		line-height: 1.8;
		margin-bottom: 2rem;
	}

	.back-link {
		display: inline-block;
		padding: 0.5rem 1rem;
		background: #16213e;
		border-radius: 8px;
		color: #aaa;
	}

	.comments {
		margin-top: 3rem;
		padding-top: 2rem;
		border-top: 1px solid #333;
	}

	.comments h2 {
		margin: 0 0 1.5rem;
		color: #eee;
	}

	.comment-form {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-bottom: 2rem;
	}

	.author-row {
		display: flex;
		gap: 1rem;
		align-items: center;
	}

	.author-row input[type="text"] {
		flex: 1;
	}

	.author-row input:disabled {
		opacity: 0.5;
	}

	.anon-checkbox {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: #aaa;
		cursor: pointer;
		white-space: nowrap;
	}

	.anon-checkbox input[type="checkbox"] {
		width: 18px;
		height: 18px;
		cursor: pointer;
	}

	.comment-form input,
	.comment-form textarea {
		padding: 0.75rem;
		border-radius: 8px;
		border: 1px solid #444;
		background: #16213e;
		color: #eee;
		font-family: inherit;
	}

	.comment-form input:focus,
	.comment-form textarea:focus {
		outline: none;
		border-color: #00d9ff;
	}

	.comment-form button {
		padding: 0.75rem;
		border-radius: 8px;
		border: none;
		background: #00d9ff;
		color: #1a1a2e;
		font-weight: bold;
		cursor: pointer;
		align-self: flex-end;
	}

	.comment-form button:disabled {
		opacity: 0.5;
	}

	.comment-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.comment {
		padding: 1rem;
		background: #16213e;
		border-radius: 8px;
	}

	.comment-header {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.5rem;
	}

	.comment-header strong {
		color: #00d9ff;
	}

	.comment-header span {
		color: #666;
		font-size: 0.85rem;
	}

	.comment p {
		margin: 0;
		white-space: pre-wrap;
	}

	.empty {
		text-align: center;
		color: #666;
		padding: 2rem;
	}

	.error {
		text-align: center;
		padding: 3rem;
	}

	.error p {
		color: #ff6b6b;
		margin-bottom: 1rem;
	}
</style>
