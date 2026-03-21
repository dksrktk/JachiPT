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
	<title>챗봇 - JachiPT</title>
</svelte:head>

<main>
	<header>
		<h1>자취 도우미 챗봇</h1>
		<p>자취 생활에 대해 무엇이든 물어보세요</p>
	</header>

	<div class="chat-container">
		{#if messages.length === 0}
			<div class="empty-state">
				<p>아래에 질문을 입력해보세요!</p>
				<div class="examples">
					<button onclick={() => { input = '자취 첫 달에 꼭 사야 할 물건이 뭐야?'; }}>
						자취 첫 달에 꼭 사야 할 물건이 뭐야?
					</button>
					<button onclick={() => { input = '원룸 전기세 아끼는 방법 알려줘'; }}>
						원룸 전기세 아끼는 방법 알려줘
					</button>
					<button onclick={() => { input = '혼자 해먹기 쉬운 요리 추천해줘'; }}>
						혼자 해먹기 쉬운 요리 추천해줘
					</button>
				</div>
			</div>
		{/if}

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
		padding-bottom: 1rem;
		border-bottom: 1px solid #333;
	}

	header h1 {
		margin: 0 0 0.25rem;
		color: #00d9ff;
		font-size: 1.5rem;
	}

	header p {
		margin: 0;
		color: #aaa;
		font-size: 0.9rem;
	}

	.chat-container {
		flex: 1;
		overflow-y: auto;
		padding: 1rem 0;
	}

	.empty-state {
		text-align: center;
		padding: 2rem;
		color: #aaa;
	}

	.examples {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-top: 1rem;
	}

	.examples button {
		padding: 0.75rem 1rem;
		border: 1px solid #333;
		border-radius: 8px;
		background: #16213e;
		color: #aaa;
		cursor: pointer;
		text-align: left;
	}

	.examples button:hover {
		border-color: #00d9ff;
		color: #eee;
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

	button[type="submit"] {
		padding: 1rem 2rem;
		border-radius: 12px;
		border: none;
		background: #00d9ff;
		color: #1a1a2e;
		font-weight: bold;
		cursor: pointer;
	}

	button[type="submit"]:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	button[type="submit"]:hover:not(:disabled) {
		background: #00b8d9;
	}

	@media (max-width: 600px) {
		main {
			padding: 0.75rem;
		}

		.message.user {
			margin-left: 1rem;
		}

		.message.assistant {
			margin-right: 1rem;
		}

		button[type="submit"] {
			padding: 1rem;
		}
	}
</style>
