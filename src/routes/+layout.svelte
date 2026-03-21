<script lang="ts">
	import { page } from '$app/stores';

	let { children } = $props();
</script>

<div class="app">
	<nav>
		<a href="/" class="logo">JachiPT</a>
		<div class="tabs">
			<a href="/chat" class:active={$page.url.pathname === '/chat'}>챗봇</a>
			<a href="/contract" class:active={$page.url.pathname === '/contract'}>계약체크</a>
			<a href="/defect" class:active={$page.url.pathname === '/defect'}>하자대응</a>
			<a href="/community" class:active={$page.url.pathname.startsWith('/community')}>커뮤니티</a>
		</div>
	</nav>
	{@render children()}
</div>

<style>
	:global(body) {
		margin: 0;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
		background: #1a1a2e;
		color: #eee;
	}

	:global(a) {
		color: #00d9ff;
		text-decoration: none;
	}

	:global(a:hover) {
		text-decoration: underline;
	}

	.app {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	nav {
		display: flex;
		align-items: center;
		gap: 2rem;
		padding: 1rem 2rem;
		background: #16213e;
		border-bottom: 1px solid #333;
	}

	.logo {
		font-size: 1.5rem;
		font-weight: bold;
		color: #00d9ff;
	}

	.logo:hover {
		text-decoration: none;
	}

	.tabs {
		display: flex;
		gap: 1rem;
	}

	.tabs a {
		padding: 0.5rem 1rem;
		border-radius: 8px;
		color: #aaa;
		transition: all 0.2s;
	}

	.tabs a:hover {
		background: #0f3460;
		text-decoration: none;
		color: #eee;
	}

	.tabs a.active {
		background: #0f3460;
		color: #00d9ff;
	}
</style>
