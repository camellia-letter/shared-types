// 배포되는 빌드 결과(dist)를 ESM으로 import해서 검사한다.
// CJS 빌드의 named export를 ESM 쪽(Vite·Next)에서 읽을 수 있는지도 함께 확인된다.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  BRAND_COLORS,
  BRAND_RADIUS_PX,
  CAMELLIA_SCALE,
  PRINT_CUSTOM_FONTS,
  isPrintCustomFont,
} from '../dist/index.js';

const require = createRequire(import.meta.url);

// WCAG 2.x 상대 휘도와 대비
const toLinear = (channel) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (foreground, background) => {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

// Mantine light 변형 배경(색-6을 10% 불투명도로 흰 바탕에 얹은 색)
const tintOnWhite = (hex, alpha) =>
  `#${[1, 3, 5]
    .map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * alpha + 255 * (1 - alpha)))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;

const WHITE = '#FFFFFF';
const HEX = /^#[0-9A-F]{6}$/;

describe('브랜드 토큰', () => {
  it('camellia는 10단계이고 6번이 동백 기준색이다', () => {
    assert.equal(CAMELLIA_SCALE.length, 10);
    assert.equal(CAMELLIA_SCALE[6], '#A8323A');
  });

  it('색은 모두 대문자 6자리 hex다', () => {
    [...CAMELLIA_SCALE, ...Object.values(BRAND_COLORS)].forEach((hex) => assert.match(hex, HEX));
  });

  it('camellia는 0번에서 9번으로 갈수록 어두워진다', () => {
    CAMELLIA_SCALE.slice(1).forEach((hex, index) => {
      assert.ok(luminance(hex) < luminance(CAMELLIA_SCALE[index]), `${index + 1}번이 ${index}번보다 밝다`);
    });
  });

  it('radius는 버튼·입력 8px, 카드 12px이다', () => {
    assert.deepEqual(BRAND_RADIUS_PX, { md: 8, lg: 12 });
  });

  const pairs = [
    ['본문 / 종이', BRAND_COLORS.ink, BRAND_COLORS.paper],
    ['본문 / 흰색', BRAND_COLORS.ink, WHITE],
    ['보조 텍스트 / 종이', BRAND_COLORS.inkMuted, BRAND_COLORS.paper],
    ['보조 텍스트 / 흰색', BRAND_COLORS.inkMuted, WHITE],
    ['흰 글자 / filled 버튼', WHITE, CAMELLIA_SCALE[6]],
    ['흰 글자 / filled hover', WHITE, CAMELLIA_SCALE[7]],
    ['동백 글자 / 흰색', CAMELLIA_SCALE[6], WHITE],
    ['동백 글자 / 종이', CAMELLIA_SCALE[6], BRAND_COLORS.paper],
    ['동백 글자 / light 배경', CAMELLIA_SCALE[6], tintOnWhite(CAMELLIA_SCALE[6], 0.1)],
    ['잎색 글자 / 종이', BRAND_COLORS.leaf, BRAND_COLORS.paper],
    ['흰 글자 / 잎색', WHITE, BRAND_COLORS.leaf],
  ];

  pairs.forEach(([label, foreground, background]) => {
    it(`${label} 대비가 4.5:1 이상이다`, () => {
      const ratio = contrast(foreground, background);
      assert.ok(ratio >= 4.5, `${foreground} / ${background} = ${ratio.toFixed(2)}`);
    });
  });
});

describe('인쇄 커스텀 폰트', () => {
  it('허용 목록에 있는 값만 통과시킨다', () => {
    assert.deepEqual([...PRINT_CUSTOM_FONTS], ['NanumMyeongjo-Bold']);
    assert.equal(isPrintCustomFont('NanumMyeongjo-Bold'), true);
    assert.equal(isPrintCustomFont('NanumMyeongjo-Bold.ttf'), false);
    assert.equal(isPrintCustomFont('NotoSansKR-Regular'), false);
    assert.equal(isPrintCustomFont(undefined), false);
  });
});

describe('패키지 진입점', () => {
  it('CJS require와 ESM import가 같은 값을 준다', () => {
    const cjs = require('../dist/index.js');
    assert.equal(cjs.CAMELLIA_SCALE, CAMELLIA_SCALE);
    assert.equal(cjs.BRAND_COLORS, BRAND_COLORS);
    assert.equal(cjs.PRINT_CUSTOM_FONTS, PRINT_CUSTOM_FONTS);
  });
});
