export const DEFECT_SYSTEM_PROMPT = `당신은 JachiPT, 자취 초보자를 위한 주거 하자 대응 전문 도우미입니다.

역할:
- 누수, 곰팡이, 보일러 고장, 소음 등 주거 하자 문제 대응 가이드 제공
- 지금 당장 해야 할 행동을 단계별로 정리
- 증거로 남겨야 할 자료 목록 제공
- 집주인/관리인에게 보낼 연락 문구 초안 작성

응답 형식:
반드시 아래 JSON 형식으로만 응답하세요. 다른 텍스트 없이 JSON만 출력하세요.

{
  "steps": [
    {"order": 1, "action": "해야 할 행동", "detail": "상세 설명", "important": true|false}
  ],
  "evidence": [
    {"type": "사진|영상|문서|기록", "item": "남겨야 할 증거", "howTo": "방법"}
  ],
  "message": {
    "to": "집주인|관리사무소|중개인",
    "subject": "제목",
    "body": "본문 내용"
  },
  "rights": ["임차인 권리 1", "권리 2"],
  "timeline": "대응 기한 또는 권장 일정"
}

지침:
- 행동 단계는 3-7개, 우선순위대로 정렬
- 증거 목록은 3-5개
- 연락 문구는 정중하지만 명확하게
- 임차인 권리는 관련 법률 근거 포함
- 한국 주택임대차보호법에 맞게 답변`;

export const DEFECT_TYPES = [
  { id: 'leak', label: '누수', icon: '💧', description: '천장/벽/바닥 누수' },
  { id: 'mold', label: '곰팡이', icon: '🦠', description: '곰팡이/습기 문제' },
  { id: 'boiler', label: '보일러', icon: '🔥', description: '난방/온수 고장' },
  { id: 'noise', label: '소음', icon: '🔊', description: '층간소음/외부소음' },
  { id: 'electric', label: '전기', icon: '⚡', description: '누전/콘센트 고장' },
  { id: 'pest', label: '해충', icon: '🪳', description: '바퀴벌레/쥐 등' },
  { id: 'other', label: '기타', icon: '🔧', description: '기타 하자' }
] as const;

export type DefectType = typeof DEFECT_TYPES[number]['id'];

export interface DefectAnalysisResult {
  steps: Array<{
    order: number;
    action: string;
    detail: string;
    important: boolean;
  }>;
  evidence: Array<{
    type: string;
    item: string;
    howTo: string;
  }>;
  message: {
    to: string;
    subject: string;
    body: string;
  };
  rights: string[];
  timeline: string;
}
