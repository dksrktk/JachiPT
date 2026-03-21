import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';
import OpenAI from 'openai';
import { DEFECT_SYSTEM_PROMPT, type DefectAnalysisResult } from '$lib/prompts/defect';

function getDeepSeek() {
	return new OpenAI({
		apiKey: env.DEEPSEEK_API_KEY,
		baseURL: 'https://api.deepseek.com'
	});
}

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { defectType, situation } = body;

		if (!defectType || !situation?.trim()) {
			return json({ error: '하자 유형과 상황을 입력해주세요' }, { status: 400 });
		}

		const userPrompt = `
하자 유형: ${defectType}
상황 설명: ${situation}

위 상황에 맞는 대응 가이드를 JSON 형식으로 제공해주세요.`;

		const deepseek = getDeepSeek();
		const response = await deepseek.chat.completions.create({
			model: 'deepseek-chat',
			messages: [
				{ role: 'system', content: DEFECT_SYSTEM_PROMPT },
				{ role: 'user', content: userPrompt }
			],
			temperature: 0.7
		});

		const content = response.choices[0]?.message?.content ?? '';

		// JSON 파싱 시도
		let result: DefectAnalysisResult;
		try {
			const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) ||
			                  content.match(/```\s*([\s\S]*?)\s*```/);
			const jsonStr = jsonMatch ? jsonMatch[1] : content;
			result = JSON.parse(jsonStr.trim());
		} catch {
			// JSON 파싱 실패 시 기본 응답
			result = {
				steps: [
					{ order: 1, action: '상황 기록', detail: '사진과 영상으로 현재 상태를 기록하세요', important: true }
				],
				evidence: [
					{ type: '사진', item: '하자 발생 부위', howTo: '날짜가 보이도록 촬영' }
				],
				message: {
					to: '집주인',
					subject: '하자 보수 요청',
					body: '분석 중 오류가 발생했습니다. 다시 시도해주세요.'
				},
				rights: ['전문가 상담을 권장합니다'],
				timeline: '가능한 빨리 대응하세요'
			};
		}

		return json({ result });
	} catch (error) {
		console.error('Defect API error:', error);
		return json(
			{ error: '하자 분석 중 오류가 발생했습니다' },
			{ status: 500 }
		);
	}
};
