<script lang="ts">
	const features = [
		{
			icon: '📋',
			title: '계약 체크리스트',
			description: '원룸/전세/월세 계약 전 확인할 항목, 질문 목록, 주의사항을 자동으로 정리해드려요',
			href: '/contract',
			color: '#00d9ff'
		},
		{
			icon: '🔧',
			title: '하자 대응 가이드',
			description: '누수, 곰팡이, 보일러 고장 등 하자 발생 시 대응 방법과 연락 문구를 알려드려요',
			href: '/defect',
			color: '#ffa94d'
		},
		{
			icon: '💬',
			title: '자취 챗봇',
			description: '자취 생활의 모든 궁금증을 AI에게 물어보세요. 요리, 청소, 절약 팁까지!',
			href: '/chat',
			color: '#69db7c'
		},
		{
			icon: '👥',
			title: '커뮤니티',
			description: '다른 자취생들과 정보를 나누고, 공동구매도 함께해요',
			href: '/community',
			color: '#da77f2'
		}
	];
</script>

<svelte:head>
	<title>JachiPT - 자취 초보 생활 도우미</title>
</svelte:head>

<main>
	<section class="hero">
		<h1>자취가 처음이라면,<br /><span>JachiPT</span></h1>
		<p>계약부터 하자 대응까지, 자취 생활의 모든 것을 도와드려요</p>
	</section>

	<section class="features">
		{#each features as feature}
			<a href={feature.href} class="feature-card" style="--accent: {feature.color}">
				<span class="feature-icon">{feature.icon}</span>
				<h2>{feature.title}</h2>
				<p>{feature.description}</p>
				<span class="arrow">→</span>
			</a>
		{/each}
	</section>

	<section class="info">
		<div class="info-card">
			<h3>왜 JachiPT인가요?</h3>
			<ul>
				<li>처음 겪는 상황에서 뭘 확인해야 하는지 몰라 손해보지 않도록</li>
				<li>인터넷에 흩어진 정보를 내 상황에 맞게 정리해서</li>
				<li>집주인에게 어떻게 말해야 할지 막막할 때 문구까지</li>
			</ul>
		</div>
	</section>
</main>

<style>
	main {
		max-width: 900px;
		margin: 0 auto;
		padding: 2rem;
	}

	.hero {
		text-align: center;
		padding: 3rem 1rem 4rem;
	}

	.hero h1 {
		font-size: 2.5rem;
		margin: 0 0 1rem;
		line-height: 1.3;
		color: #eee;
	}

	.hero h1 span {
		color: #00d9ff;
	}

	.hero p {
		color: #aaa;
		font-size: 1.1rem;
		margin: 0;
	}

	.features {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: 1.5rem;
		margin-bottom: 3rem;
	}

	.feature-card {
		display: block;
		padding: 1.5rem;
		background: #16213e;
		border-radius: 16px;
		border: 2px solid transparent;
		transition: all 0.2s;
		position: relative;
		overflow: hidden;
	}

	.feature-card:hover {
		border-color: var(--accent);
		transform: translateY(-4px);
		text-decoration: none;
	}

	.feature-icon {
		font-size: 2.5rem;
		display: block;
		margin-bottom: 1rem;
	}

	.feature-card h2 {
		margin: 0 0 0.5rem;
		font-size: 1.25rem;
		color: #eee;
	}

	.feature-card p {
		margin: 0;
		color: #aaa;
		font-size: 0.95rem;
		line-height: 1.5;
	}

	.arrow {
		position: absolute;
		bottom: 1.5rem;
		right: 1.5rem;
		color: var(--accent);
		font-size: 1.5rem;
		opacity: 0;
		transform: translateX(-10px);
		transition: all 0.2s;
	}

	.feature-card:hover .arrow {
		opacity: 1;
		transform: translateX(0);
	}

	.info {
		padding: 2rem 0;
	}

	.info-card {
		background: linear-gradient(135deg, #0f3460, #16213e);
		padding: 2rem;
		border-radius: 16px;
		border-left: 4px solid #00d9ff;
	}

	.info-card h3 {
		margin: 0 0 1rem;
		color: #00d9ff;
	}

	.info-card ul {
		margin: 0;
		padding-left: 1.25rem;
	}

	.info-card li {
		color: #ccc;
		padding: 0.5rem 0;
		line-height: 1.5;
	}

	@media (max-width: 600px) {
		main {
			padding: 1rem;
		}

		.hero {
			padding: 2rem 0.5rem 3rem;
		}

		.hero h1 {
			font-size: 1.75rem;
		}

		.hero p {
			font-size: 1rem;
		}

		.features {
			grid-template-columns: 1fr;
			gap: 1rem;
		}

		.feature-card {
			padding: 1.25rem;
		}

		.feature-icon {
			font-size: 2rem;
		}

		.arrow {
			opacity: 1;
			transform: translateX(0);
		}
	}
</style>
