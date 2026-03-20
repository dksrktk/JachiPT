export type AIProvider = 'openai' | 'anthropic' | 'deepseek';

export interface Message {
	role: 'user' | 'assistant';
	content: string;
}

export interface ChatRequest {
	messages: Message[];
	provider?: AIProvider;
}

export interface ChatResponse {
	message: string;
	provider: AIProvider;
}

// 커뮤니티
export interface Post {
	id: string;
	title: string;
	content: string;
	author: string;
	createdAt: Date;
	comments: Comment[];
}

export interface Comment {
	id: string;
	content: string;
	author: string;
	createdAt: Date;
}
