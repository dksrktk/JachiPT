<script lang="ts">
	import type { Message } from '$lib/types';

	let messages: Message[] = $state([]);
	let input = $state('');
	let loading = $state(false);

	async function sendMessage() {
		if (!input.trim() || loading) return;

		const userMessage: Message = { role: 'user', content: input };
		messages = [...messages, userMessage];
		input = '';
		loading = true;

		try {
			const response = await fetch('/api/chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ messages })
			});

			const data = await response.json();

			if (response.ok) {
				const assistantMessage: Message = {
					role: 'assistant',
					content: data.message
				};
				messages = [...messages, assistantMessage];
			} else {
				alert(data.error || '오류가 발생했습니다');
			}
		} catch {
			alert('서버와 연결할 수 없습니다');
		} finally {
			loading = false;
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			sendMessage();
		}
	}
</script>

<svelte:head>
	<title>JachiPT</title>
</svelte:head>

<main>
	<header>
		<h1>JachiPT</h1>
	</header>

	<div class="chat-container">
		{#each messages as message}
			<div class="message {message.role}">
				<strong>{message.role === 'user' ? '나' : 'AI'}:</strong>
				<p>{message.content}</p>
			</div>
		{/each}

		{#if loading}
			<div class="message assistant loading">
				<strong>AI:</strong>
				<p>생각 중...</p>
			</div>
		{/if}
	</div>

	<form onsubmit={(e) => { e.preventDefault(); sendMessage(); }}>
		<textarea
			bind:value={input}
			onkeydown={handleKeydown}
			placeholder="메시지를 입력하세요..."
			disabled={loading}
		></textarea>
		<button type="submit" disabled={loading || !input.trim()}>전송</button>
	</form>
</main>

<style>
	main {
		max-width: 800px;
		margin: 0 auto;
		height: calc(100vh - 60px);
		display: flex;
		flex-direction: column;
		padding: 1rem;
		box-sizing: border-box;
	}

	header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-bottom: 1rem;
		border-bottom: 1px solid #333;
	}

	h1 {
		margin: 0;
		color: #00d9ff;
	}

	.chat-container {
		flex: 1;
		overflow-y: auto;
		padding: 1rem 0;
	}

	.message {
		margin-bottom: 1rem;
		padding: 1rem;
		border-radius: 12px;
	}

	.message.user {
		background: #0f3460;
		margin-left: 2rem;
	}

	.message.assistant {
		background: #16213e;
		margin-right: 2rem;
	}

	.message.loading {
		opacity: 0.7;
	}

	.message strong {
		color: #00d9ff;
	}

	.message p {
		margin: 0.5rem 0 0;
		white-space: pre-wrap;
	}

	form {
		display: flex;
		gap: 0.5rem;
		padding-top: 1rem;
		border-top: 1px solid #333;
	}

	textarea {
		flex: 1;
		padding: 1rem;
		border-radius: 12px;
		border: 1px solid #444;
		background: #16213e;
		color: #eee;
		resize: none;
		min-height: 50px;
		font-family: inherit;
	}

	textarea:focus {
		outline: none;
		border-color: #00d9ff;
	}

	button {
		padding: 1rem 2rem;
		border-radius: 12px;
		border: none;
		background: #00d9ff;
		color: #1a1a2e;
		font-weight: bold;
		cursor: pointer;
	}

	button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	button:hover:not(:disabled) {
		background: #00b8d9;
	}
</style>
