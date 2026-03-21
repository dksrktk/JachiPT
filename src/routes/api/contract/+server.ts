import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';
import OpenAI from 'openai';
import { CONTRACT_SYSTEM_PROMPT, type ContractAnalysisResult } from '$lib/prompts/contract';

function getDeepSeek() {
	return new OpenAI({
		apiKey: env.DEEPSEEK_API_KEY,
		baseURL: 'https://api.deepseek.com'
	});
}

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { contractType, stage, situation } = body;

		if (!contractType || !stage || !situation?.trim()) {
			return json({ error: '모든 항목을 입력해주세요' }, { status: 400 });
		}

		const userPrompt = `
계약 유형: ${contractType}
계약 단계: ${stage}
상황 설명: ${situation}

위 상황에 맞는 계약 체크리스트, 질문 목록, 주의사항을 JSON 형식으로 제공해주세요.`;

		const deepseek = getDeepSeek();
		const response = await deepseek.chat.completions.create({
			model: 'deepseek-chat',
			messages: [
				{ role: 'system', content: CONTRACT_SYSTEM_PROMPT },
				{ role: 'user', content: userPrompt }
			],
			temperature: 0.7
		});

		const content = response.choices[0]?.message?.content ?? '';

		// JSON 파싱 시도
		let result: ContractAnalysisResult;
		try {
			// JSON 블록 추출 (```json ... ``` 형식 처리)
			const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) ||
			                  content.match(/```\s*([\s\S]*?)\s*```/);
			const jsonStr = jsonMatch ? jsonMatch[1] : content;
			result = JSON.parse(jsonStr.trim());
		} catch {
			// JSON 파싱 실패 시 기본 응답
			result = {
				checklist: [{ item: '계약서 원본 확인', reason: '위조 방지', checked: false }],
				questions: [{ question: '관리비에 포함된 항목이 무엇인가요?', why: '추가 비용 파악' }],
				warnings: [{ title: '분석 오류', description: content.slice(0, 200), severity: 'medium' }],
				tips: ['전문가 상담을 권장합니다']
			};
		}

		return json({ result });
	} catch (error) {
		console.error('Contract API error:', error);
		return json(
			{ error: '계약 분석 중 오류가 발생했습니다' },
			{ status: 500 }
		);
	}
};
