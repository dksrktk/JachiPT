import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { chat } from '$lib/ai';
import type { ChatRequest, AIProvider } from '$lib/types';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body: ChatRequest = await request.json();
		const { messages, provider = 'deepseek' } = body;

		if (!messages || messages.length === 0) {
			return json({ error: '메시지가 필요합니다' }, { status: 400 });
		}

		const validProvider: AIProvider =
			provider === 'anthropic' ? 'anthropic' : provider === 'deepseek' ? 'deepseek' : 'openai';

		const response = await chat(messages, validProvider);

		return json({
			message: response,
			provider: validProvider
		});
	} catch (error) {
		console.error('Chat API error:', error);
		return json(
			{ error: '챗봇 응답 생성 중 오류가 발생했습니다' },
			{ status: 500 }
		);
	}
};
