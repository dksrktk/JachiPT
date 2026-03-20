import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { env } from '$env/dynamic/private';
import type { Message, AIProvider } from './types';

const SYSTEM_PROMPT = `당신은 JachiPT, 자취생을 위한 친절한 생활 도우미입니다.

역할:
- 자취 생활에 필요한 모든 질문에 친근하게 답변합니다
- 요리, 청소, 빨래, 생활 팁, 절약 방법, 집 관리 등을 도와줍니다
- 간단하고 실용적인 조언을 제공합니다
- 자취 초보자도 쉽게 따라할 수 있게 설명합니다

말투:
- 반말로 편하게 대화합니다
- 간결하고 핵심만 전달합니다
- 필요하면 단계별로 설명합니다`;

function getOpenAI() {
	return new OpenAI({
		apiKey: env.OPENAI_API_KEY
	});
}

function getAnthropic() {
	return new Anthropic({
		apiKey: env.ANTHROPIC_API_KEY
	});
}

function getDeepSeek() {
	return new OpenAI({
		apiKey: env.DEEPSEEK_API_KEY,
		baseURL: 'https://api.deepseek.com'
	});
}

export async function chat(messages: Message[], provider: AIProvider): Promise<string> {
	if (provider === 'openai') {
		return chatWithOpenAI(messages);
	} else if (provider === 'deepseek') {
		return chatWithDeepSeek(messages);
	} else {
		return chatWithAnthropic(messages);
	}
}

async function chatWithOpenAI(messages: Message[]): Promise<string> {
	const openai = getOpenAI();
	const response = await openai.chat.completions.create({
		model: 'gpt-4o-mini',
		messages: messages.map((m) => ({
			role: m.role,
			content: m.content
		}))
	});

	return response.choices[0]?.message?.content ?? '';
}

async function chatWithDeepSeek(messages: Message[]): Promise<string> {
	const deepseek = getDeepSeek();
	const response = await deepseek.chat.completions.create({
		model: 'deepseek-chat',
		messages: [
			{ role: 'system', content: SYSTEM_PROMPT },
			...messages.map((m) => ({
				role: m.role,
				content: m.content
			}))
		]
	});

	return response.choices[0]?.message?.content ?? '';
}

async function chatWithAnthropic(messages: Message[]): Promise<string> {
	const anthropic = getAnthropic();
	const response = await anthropic.messages.create({
		model: 'claude-3-5-sonnet-20241022',
		max_tokens: 1024,
		messages: messages.map((m) => ({
			role: m.role,
			content: m.content
		}))
	});

	const content = response.content[0];
	if (content.type === 'text') {
		return content.text;
	}
	return '';
}
