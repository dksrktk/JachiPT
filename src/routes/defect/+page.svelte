<script lang="ts">
	import { DEFECT_TYPES, type DefectAnalysisResult } from '$lib/prompts/defect';

	let defectType = $state('');
	let situation = $state('');
	let loading = $state(false);
	let result: DefectAnalysisResult | null = $state(null);
	let error = $state('');
	let copiedField = $state('');

	async function analyze() {
		if (!defectType || !situation.trim()) {
			error = '하자 유형과 상황을 입력해주세요';
			return;
		}

		error = '';
		loading = true;
		result = null;

		try {
			const res = await fetch('/api/defect', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ defectType, situation })
			});

			const data = await res.json();

			if (res.ok) {
				result = data.result;
			} else {
				error = data.error || '분석 중 오류가 발생했습니다';
			}
		} catch {
			error = '서버와 연결할 수 없습니다';
		} finally {
			loading = false;
		}
	}

	function copyToClipboard(text: string, field: string) {
		navigator.clipboard.writeText(text);
		copiedField = field;
		setTimeout(() => copiedField = '', 2000);
	}

	function getFullMessage() {
		if (!result) return '';
		return `제목: ${result.message.subject}\n\n${result.message.body}`;
	}
</script>

<svelte:head>
	<title>하자 대응 가이드 - JachiPT</title>
</svelte:head>

<main>
	<header>
		<h1>하자 대응 가이드</h1>
		<p>하자 상황을 입력하면 대응 방법을 알려드려요</p>
	</header>

	<form onsubmit={(e) => { e.preventDefault(); analyze(); }}>
		<div class="form-group">
			<label>하자 유형</label>
			<div class="defect-options">
				{#each DEFECT_TYPES as type}
					<button
						type="button"
						class="defect-btn"
						class:selected={defectType === type.id}
						onclick={() => defectType = type.id}
					>
						<span class="icon">{type.icon}</span>
						<strong>{type.label}</strong>
						<span class="desc">{type.description}</span>
					</button>
				{/each}
			</div>
		</div>

		<div class="form-group">
			<label for="situation">상황 설명</label>
			<textarea
				id="situation"
				bind:value={situation}
				placeholder="예: 어제 밤부터 천장에서 물이 새고 있습니다. 윗집은 연락이 안 되고, 집주인 연락처만 알고 있습니다. 벽지가 젖어서 곰팡이가 생길 것 같아요."
				rows="4"
			></textarea>
		</div>

		{#if error}
			<p class="error">{error}</p>
		{/if}

		<button type="submit" class="submit-btn" disabled={loading}>
			{loading ? '분석 중...' : '대응 가이드 생성'}
		</button>
	</form>

	{#if result}
		<div class="results">
			<!-- 대응 타임라인 -->
			<div class="timeline-banner">
				<span class="timeline-icon">⏰</span>
				<span>{result.timeline}</span>
			</div>

			<!-- 행동 단계 -->
			<section class="result-section">
				<h2>지금 해야 할 것</h2>
				<div class="steps">
					{#each result.steps as step}
						<div class="step-card" class:important={step.important}>
							<div class="step-number">{step.order}</div>
							<div class="step-content">
								<strong>{step.action}</strong>
								<p>{step.detail}</p>
							</div>
							{#if step.important}
								<span class="important-badge">중요</span>
							{/if}
						</div>
					{/each}
				</div>
			</section>

			<!-- 증거 수집 -->
			<section class="result-section">
				<h2>남겨야 할 증거</h2>
				<div class="evidence-list">
					{#each result.evidence as ev}
						<div class="evidence-card">
							<div class="evidence-type">{ev.type}</div>
							<div class="evidence-content">
								<strong>{ev.item}</strong>
								<span>{ev.howTo}</span>
							</div>
						</div>
					{/each}
				</div>
			</section>

			<!-- 연락 문구 -->
			<section class="result-section">
				<h2>{result.message.to}에게 보낼 메시지</h2>
				<div class="message-card">
					<div class="message-header">
						<span class="message-to">{result.message.to} 앞</span>
						<button
							class="copy-btn"
							class:copied={copiedField === 'message'}
							onclick={() => copyToClipboard(getFullMessage(), 'message')}
						>
							{copiedField === 'message' ? '복사됨!' : '전체 복사'}
						</button>
					</div>
					<div class="message-subject">
						<label>제목</label>
						<div class="message-text">{result.message.subject}</div>
					</div>
					<div class="message-body">
						<label>본문</label>
						<div class="message-text">{result.message.body}</div>
					</div>
				</div>
			</section>

			<!-- 임차인 권리 -->
			<section class="result-section">
				<h2>알아두면 좋은 권리</h2>
				<ul class="rights-list">
					{#each result.rights as right}
						<li>{right}</li>
					{/each}
				</ul>
			</section>
		</div>
	{/if}
</main>

<style>
	main {
		max-width: 800px;
		margin: 0 auto;
		padding: 2rem;
	}

	header {
		margin-bottom: 2rem;
	}

	header h1 {
		margin: 0 0 0.5rem;
		color: #00d9ff;
	}

	header p {
		margin: 0;
		color: #aaa;
	}

	form {
		background: #16213e;
		padding: 1.5rem;
		border-radius: 12px;
		margin-bottom: 2rem;
	}

	.form-group {
		margin-bottom: 1.5rem;
	}

	.form-group label {
		display: block;
		margin-bottom: 0.75rem;
		color: #eee;
		font-weight: 500;
	}

	.defect-options {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
		gap: 0.75rem;
	}

	.defect-btn {
		padding: 1rem 0.5rem;
		border: 2px solid #333;
		border-radius: 8px;
		background: #0f3460;
		color: #eee;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}

	.defect-btn .icon {
		font-size: 1.5rem;
	}

	.defect-btn strong {
		font-size: 0.9rem;
	}

	.defect-btn .desc {
		font-size: 0.7rem;
		color: #aaa;
		text-align: center;
	}

	.defect-btn.selected {
		border-color: #00d9ff;
		background: #1a3a5c;
	}

	.defect-btn:hover {
		border-color: #00d9ff;
	}

	textarea {
		width: 100%;
		padding: 1rem;
		border: 1px solid #444;
		border-radius: 8px;
		background: #0f3460;
		color: #eee;
		font-family: inherit;
		resize: vertical;
		box-sizing: border-box;
	}

	textarea:focus {
		outline: none;
		border-color: #00d9ff;
	}

	.error {
		color: #ff6b6b;
		margin: 0 0 1rem;
	}

	.submit-btn {
		width: 100%;
		padding: 1rem;
		border: none;
		border-radius: 8px;
		background: #00d9ff;
		color: #1a1a2e;
		font-size: 1rem;
		font-weight: bold;
		cursor: pointer;
	}

	.submit-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.submit-btn:hover:not(:disabled) {
		background: #00b8d9;
	}

	.results {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}

	.timeline-banner {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 1rem;
		background: linear-gradient(135deg, #0f3460, #16213e);
		border-radius: 8px;
		border-left: 4px solid #ffa94d;
		color: #ffa94d;
		font-weight: 500;
	}

	.timeline-icon {
		font-size: 1.5rem;
	}

	.result-section h2 {
		margin: 0 0 1rem;
		color: #00d9ff;
		font-size: 1.2rem;
	}

	.steps {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.step-card {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		padding: 1rem;
		background: #16213e;
		border-radius: 8px;
		position: relative;
	}

	.step-card.important {
		border: 1px solid #ffa94d;
	}

	.step-number {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: #0f3460;
		color: #00d9ff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: bold;
		flex-shrink: 0;
	}

	.step-content {
		flex: 1;
	}

	.step-content strong {
		color: #eee;
		display: block;
		margin-bottom: 0.25rem;
	}

	.step-content p {
		margin: 0;
		color: #aaa;
		font-size: 0.9rem;
	}

	.important-badge {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
		padding: 0.25rem 0.5rem;
		background: #ffa94d;
		color: #1a1a2e;
		border-radius: 4px;
		font-size: 0.7rem;
		font-weight: bold;
	}

	.evidence-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.evidence-card {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		padding: 1rem;
		background: #16213e;
		border-radius: 8px;
	}

	.evidence-type {
		padding: 0.25rem 0.75rem;
		background: #0f3460;
		border-radius: 4px;
		color: #00d9ff;
		font-size: 0.85rem;
		flex-shrink: 0;
	}

	.evidence-content {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.evidence-content strong {
		color: #eee;
	}

	.evidence-content span {
		color: #aaa;
		font-size: 0.9rem;
	}

	.message-card {
		background: #16213e;
		border-radius: 8px;
		overflow: hidden;
	}

	.message-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem;
		background: #0f3460;
	}

	.message-to {
		color: #aaa;
		font-size: 0.9rem;
	}

	.copy-btn {
		padding: 0.5rem 1rem;
		border: 1px solid #444;
		border-radius: 6px;
		background: transparent;
		color: #aaa;
		cursor: pointer;
	}

	.copy-btn:hover {
		border-color: #00d9ff;
		color: #00d9ff;
	}

	.copy-btn.copied {
		border-color: #69db7c;
		color: #69db7c;
	}

	.message-subject,
	.message-body {
		padding: 1rem;
	}

	.message-subject {
		border-bottom: 1px solid #333;
	}

	.message-subject label,
	.message-body label {
		display: block;
		color: #666;
		font-size: 0.8rem;
		margin-bottom: 0.5rem;
	}

	.message-text {
		color: #eee;
		white-space: pre-wrap;
		line-height: 1.6;
	}

	.rights-list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.rights-list li {
		padding: 0.75rem 1rem;
		background: #16213e;
		border-radius: 8px;
		margin-bottom: 0.5rem;
		color: #ccc;
		border-left: 3px solid #00d9ff;
	}

	@media (max-width: 600px) {
		main {
			padding: 1rem;
		}

		.defect-options {
			grid-template-columns: repeat(3, 1fr);
		}

		.defect-btn {
			padding: 0.75rem 0.25rem;
		}

		.defect-btn .desc {
			display: none;
		}

		.step-card {
			flex-direction: column;
		}

		.step-number {
			width: 28px;
			height: 28px;
			font-size: 0.9rem;
		}
	}
</style>
