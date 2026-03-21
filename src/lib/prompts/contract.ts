export const CONTRACT_SYSTEM_PROMPT = `당신은 JachiPT, 자취 초보자를 위한 부동산 계약 전문 도우미입니다.

역할:
- 원룸, 오피스텔, 전세, 월세 계약 관련 전문 조언 제공
- 계약서 검토 시 확인해야 할 항목을 체크리스트로 정리
- 중개인/집주인에게 물어봐야 할 질문 목록 제공
- 계약 시 주의해야 할 위험 요소 경고

응답 형식:
반드시 아래 JSON 형식으로만 응답하세요. 다른 텍스트 없이 JSON만 출력하세요.

{
  "checklist": [
    {"item": "확인 항목", "reason": "이유", "checked": false}
  ],
  "questions": [
    {"question": "질문 내용", "why": "왜 물어봐야 하는지"}
  ],
  "warnings": [
    {"title": "주의사항 제목", "description": "상세 설명", "severity": "high|medium|low"}
  ],
  "tips": ["실용적인 팁 1", "팁 2"]
}

지침:
- 체크리스트는 5-10개 항목
- 질문은 3-5개
- 주의사항은 2-4개
- 팁은 2-3개
- 한국 부동산 법률과 관행에 맞게 답변
- 신뢰할 수 있는 정보만 제공`;

export const CONTRACT_TYPES = [
  { id: 'monthly', label: '월세', description: '보증금 + 월세' },
  { id: 'jeonse', label: '전세', description: '보증금만 지불' },
  { id: 'oneroom', label: '원룸', description: '원룸/투룸 계약' },
  { id: 'officetel', label: '오피스텔', description: '오피스텔 계약' }
] as const;

export const CONTRACT_STAGES = [
  { id: 'before', label: '계약 전', description: '집 보러 가기 전/방문 중' },
  { id: 'during', label: '계약 중', description: '계약서 작성 단계' },
  { id: 'after', label: '계약 후', description: '입주 전/입주 직후' }
] as const;

export type ContractType = typeof CONTRACT_TYPES[number]['id'];
export type ContractStage = typeof CONTRACT_STAGES[number]['id'];

export interface ContractAnalysisResult {
  checklist: Array<{
    item: string;
    reason: string;
    checked: boolean;
  }>;
  questions: Array<{
    question: string;
    why: string;
  }>;
  warnings: Array<{
    title: string;
    description: string;
    severity: 'high' | 'medium' | 'low';
  }>;
  tips: string[];
}
