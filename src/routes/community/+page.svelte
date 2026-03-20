<script lang="ts">
	import type { Post } from '$lib/types';
	import { onMount } from 'svelte';

	let posts: Post[] = $state([]);
	let showForm = $state(false);
	let title = $state('');
	let content = $state('');
	let author = $state('');
	let loading = $state(false);

	onMount(async () => {
		await loadPosts();
	});

	async function loadPosts() {
		const res = await fetch('/api/posts');
		posts = await res.json();
	}

	async function submitPost() {
		if (!title.trim() || !content.trim()) return;
		loading = true;

		try {
			const res = await fetch('/api/posts', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ title, content, author })
			});

			if (res.ok) {
				title = '';
				content = '';
				author = '';
				showForm = false;
				await loadPosts();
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
	<title>커뮤니티 - JachiPT</title>
</svelte:head>

<main>
	<div class="header">
		<h1>커뮤니티</h1>
		<button class="write-btn" onclick={() => (showForm = !showForm)}>
			{showForm ? '취소' : '글쓰기'}
		</button>
	</div>

	{#if showForm}
		<form onsubmit={(e) => { e.preventDefault(); submitPost(); }} class="post-form">
			<input type="text" bind:value={author} placeholder="닉네임 (선택)" />
			<input type="text" bind:value={title} placeholder="제목" required />
			<textarea bind:value={content} placeholder="내용" rows="5" required></textarea>
			<button type="submit" disabled={loading}>
				{loading ? '등록 중...' : '등록'}
			</button>
		</form>
	{/if}

	<div class="posts">
		{#each posts as post}
			<a href="/community/{post.id}" class="post-card">
				<h2>{post.title}</h2>
				<p class="preview">{post.content.slice(0, 100)}{post.content.length > 100 ? '...' : ''}</p>
				<div class="meta">
					<span>{post.author}</span>
					<span>{formatDate(post.createdAt)}</span>
					<span>{post.comments.length}개의 댓글</span>
				</div>
			</a>
		{/each}

		{#if posts.length === 0}
			<p class="empty">아직 게시글이 없습니다.</p>
		{/if}
	</div>
</main>

<style>
	main {
		max-width: 800px;
		margin: 0 auto;
		padding: 2rem;
	}

	.header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 2rem;
	}

	h1 {
		margin: 0;
		color: #00d9ff;
	}

	.write-btn {
		padding: 0.75rem 1.5rem;
		border-radius: 8px;
		border: none;
		background: #00d9ff;
		color: #1a1a2e;
		font-weight: bold;
		cursor: pointer;
	}

	.write-btn:hover {
		background: #00b8d9;
	}

	.post-form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.5rem;
		background: #16213e;
		border-radius: 12px;
		margin-bottom: 2rem;
	}

	.post-form input,
	.post-form textarea {
		padding: 1rem;
		border-radius: 8px;
		border: 1px solid #444;
		background: #0f3460;
		color: #eee;
		font-family: inherit;
	}

	.post-form input:focus,
	.post-form textarea:focus {
		outline: none;
		border-color: #00d9ff;
	}

	.post-form button {
		padding: 1rem;
		border-radius: 8px;
		border: none;
		background: #00d9ff;
		color: #1a1a2e;
		font-weight: bold;
		cursor: pointer;
	}

	.post-form button:disabled {
		opacity: 0.5;
	}

	.posts {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.post-card {
		display: block;
		padding: 1.5rem;
		background: #16213e;
		border-radius: 12px;
		transition: transform 0.2s;
	}

	.post-card:hover {
		transform: translateY(-2px);
		text-decoration: none;
	}

	.post-card h2 {
		margin: 0 0 0.5rem;
		color: #eee;
		font-size: 1.2rem;
	}

	.preview {
		color: #aaa;
		margin: 0 0 1rem;
	}

	.meta {
		display: flex;
		gap: 1rem;
		color: #666;
		font-size: 0.9rem;
	}

	.empty {
		text-align: center;
		color: #666;
		padding: 3rem;
	}
</style>
