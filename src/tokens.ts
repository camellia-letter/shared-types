/**
 * 동백 브랜드 디자인 토큰. web·admin의 Mantine theme가 이 값을 가져다 쓴다.
 * Mantine에 의존하지 않도록 색은 문자열, radius는 px 숫자로만 둔다(rem 변환은 각 앱에서 한다).
 * 대비 기준은 test/tokens.test.mjs에서 확인한다.
 */

/**
 * 동백 꽃잎색 #A8323A를 6번(Mantine filled 기본 단계)에 두고 OKLCH 밝기로 만든 10단계.
 * Mantine `MantineColorsTuple`에 그대로 넣을 수 있다.
 */
export const CAMELLIA_SCALE = [
  '#FFF2F1',
  '#FEDFDE',
  '#FDC1BF',
  '#F4A19F',
  '#E47E7D',
  '#C8575A',
  '#A8323A',
  '#8F202A',
  '#77101E',
  '#600212',
] as const;

/**
 * 서비스 화면 기본색
 */
export const BRAND_COLORS = {
  ink: '#2A2523', // 본문
  inkMuted: '#6B625C', // 보조 텍스트
  paper: '#FAF7F2', // 종이 배경
  line: '#E6E0D8', // 구분선. 대비가 낮아 글자나 입력 테두리에는 쓰지 않는다
  leaf: '#3E5A47', // 성공
} as const;

/**
 * 모서리 반경(px). 버튼·입력 md 8px, 카드 lg 12px
 */
export const BRAND_RADIUS_PX = {
  md: 8,
  lg: 12,
} as const;

export type BrandColorName = keyof typeof BRAND_COLORS;
