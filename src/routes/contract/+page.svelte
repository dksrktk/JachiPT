<script lang="ts">
	import { CONTRACT_TYPES, CONTRACT_STAGES, type ContractAnalysisResult } from '$lib/prompts/contract';

	let contractType = $state('');
	let stage = $state('');
	let situation = $state('');
	let loading = $state(false);
	let result: ContractAnalysisResult | null = $state(null);
	let error = $state('');

	async function analyze() {
		if (!contractType || !stage || !situation.trim()) {
			error = '모든 항목을 입력해주세요';
			return;
		}

		error = '';
		loading = true;
		result = null;

		try {
			const res = await fetch('/api/contract', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ contractType, stage, situation })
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

	function toggleCheck(index: number) {
		if (result) {
			result.checklist[index].checked = !result.checklist[index].checked;
		}
	}

	function copyToClipboard(text: string) {
		navigator.clipboard.writeText(text);
	}

	function getSeverityColor(severity: string) {
		switch (severity) {
			case 'high': return '#ff6b6b';
			case 'medium': return '#ffa94d';
			default: return '#69db7c';
		}
	}

	function getSeverityLabel(severity: string) {
		switch (severity) {
			case 'high': return '중요';
			case 'medium': return '주의';
			default: return '참고';
		}
	}
</script>

<svelte:head>
	<title>계약 체크리스트 - JachiPT</title>
</svelte:head>

<main>
	<header>
		<h1>계약 체크리스트</h1>
		<p>계약 상황을 입력하면 체크리스트와 주의사항을 알려드려요</p>
	</header>

	<form onsubmit={(e) => { e.preventDefault(); analyze(); }}>
		<div class="form-group">
			<label>계약 유형</label>
			<div class="options">
				{#each CONTRACT_TYPES as type}
					<button
						type="button"
						class="option-btn"
						class:selected={contractType === type.id}
						onclick={() => contractType = type.id}
					>
						<strong>{type.label}</strong>
						<span>{type.description}</span>
					</button>
				{/each}
			</div>
		</div>

		<div class="form-group">
			<label>계약 단계</label>
			<div class="options">
				{#each CONTRACT_STAGES as s}
					<button
						type="button"
						class="option-btn"
						class:selected={stage === s.id}
						onclick={() => stage = s.id}
					>
						<strong>{s.label}</strong>
						<span>{s.description}</span>
					</button>
				{/each}
			</div>
		</div>

		<div class="form-group">
			<label for="situation">상황 설명</label>
			<textarea
				id="situation"
				bind:value={situation}
				placeholder="예: 보증금 1000만원에 월세 50만원인 원룸을 계약하려고 합니다. 건물이 좀 오래되어 보이고, 반지하입니다."
				rows="4"
			></textarea>
		</div>

		{#if error}
			<p class="error">{error}</p>
		{/if}

		<button type="submit" class="submit-btn" disabled={loading}>
			{loading ? '분석 중...' : '체크리스트 생성'}
		</button>
	</form>

	{#if result}
		<div class="results">
			<!-- 체크리스트 -->
			<section class="result-section">
				<h2>체크리스트</h2>
				<div class="checklist">
					{#each result.checklist as item, i}
						<label class="check-item" class:checked={item.checked}>
							<input type="checkbox" checked={item.checked} onchange={() => toggleCheck(i)} />
							<div class="check-content">
								<strong>{item.item}</strong>
								<span>{item.reason}</span>
							</div>
						</label>
					{/each}
				</div>
			</section>

			<!-- 질문 목록 -->
			<section class="result-section">
				<h2>꼭 물어볼 질문</h2>
				<div class="questions">
					{#each result.questions as q}
						<div class="question-card">
							<div class="question-text">
								<strong>"{q.question}"</strong>
								<span>{q.why}</span>
							</div>
							<button class="copy-btn" onclick={() => copyToClipboard(q.question)} title="복사">
								복사
							</button>
						</div>
					{/each}
				</div>
			</section>

			<!-- 주의사항 -->
			<section class="result-section">
				<h2>주의사항</h2>
				<div class="warnings">
					{#each result.warnings as w}
						<div class="warning-card" style="border-left-color: {getSeverityColor(w.severity)}">
							<div class="warning-header">
								<span class="severity-badge" style="background: {getSeverityColor(w.severity)}">
									{getSeverityLabel(w.severity)}
								</span>
								<strong>{w.title}</strong>
							</div>
							<p>{w.description}</p>
						</div>
					{/each}
				</div>
			</section>

			<!-- 팁 -->
			<section class="result-section">
				<h2>꿀팁</h2>
				<ul class="tips">
					{#each result.tips as tip}
						<li>{tip}</li>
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

	.options {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
		gap: 0.75rem;
	}

	.option-btn {
		padding: 1rem;
		border: 2px solid #333;
		border-radius: 8px;
		background: #0f3460;
		color: #eee;
		cursor: pointer;
		text-align: left;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.option-btn strong {
		font-size: 1rem;
	}

	.option-btn span {
		font-size: 0.8rem;
		color: #aaa;
	}

	.option-btn.selected {
		border-color: #00d9ff;
		background: #1a3a5c;
	}

	.option-btn:hover {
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

	.result-section h2 {
		margin: 0 0 1rem;
		color: #00d9ff;
		font-size: 1.2rem;
	}

	.checklist {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.check-item {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		padding: 1rem;
		background: #16213e;
		border-radius: 8px;
		cursor: pointer;
	}

	.check-item.checked {
		opacity: 0.6;
	}

	.check-item.checked .check-content strong {
		text-decoration: line-through;
	}

	.check-item input[type="checkbox"] {
		width: 20px;
		height: 20px;
		margin-top: 2px;
		cursor: pointer;
	}

	.check-content {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.check-content strong {
		color: #eee;
	}

	.check-content span {
		color: #aaa;
		font-size: 0.9rem;
	}

	.questions {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.question-card {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
		padding: 1rem;
		background: #16213e;
		border-radius: 8px;
	}

	.question-text {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.question-text strong {
		color: #eee;
	}

	.question-text span {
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
		white-space: nowrap;
	}

	.copy-btn:hover {
		border-color: #00d9ff;
		color: #00d9ff;
	}

	.warnings {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.warning-card {
		padding: 1rem;
		background: #16213e;
		border-radius: 8px;
		border-left: 4px solid;
	}

	.warning-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.5rem;
	}

	.severity-badge {
		padding: 0.25rem 0.5rem;
		border-radius: 4px;
		font-size: 0.75rem;
		font-weight: bold;
		color: #1a1a2e;
	}

	.warning-card p {
		margin: 0;
		color: #ccc;
	}

	.tips {
		margin: 0;
		padding-left: 1.5rem;
	}

	.tips li {
		padding: 0.5rem 0;
		color: #ccc;
	}

	@media (max-width: 600px) {
		main {
			padding: 1rem;
		}

		.options {
			grid-template-columns: 1fr 1fr;
		}

		.option-btn {
			padding: 0.75rem;
		}

		.question-card {
			flex-direction: column;
		}

		.copy-btn {
			align-self: flex-end;
		}
	}
</style>
