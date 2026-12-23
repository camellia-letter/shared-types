// 배포되는 빌드 결과(dist)의 인쇄 설정 스키마를 검사한다.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PRINT_INVITATION_CONFIG,
  PRINT_CUSTOM_FONTS,
  pdfGenerationOptionsSchema,
  printCustomFontSchema,
  printInvitationConfigSchema,
} from '../dist/index.js';

const VALID_CONFIG = {
  ...DEFAULT_PRINT_INVITATION_CONFIG,
  elements: {
    ...DEFAULT_PRINT_INVITATION_CONFIG.elements,
    qrCode: { ...DEFAULT_PRINT_INVITATION_CONFIG.elements.qrCode, url: 'https://example.com' },
  },
};

describe('인쇄 커스텀 폰트 스키마', () => {
  it('PRINT_CUSTOM_FONTS의 값을 모두 받는다', () => {
    for (const font of PRINT_CUSTOM_FONTS) {
      assert.equal(printCustomFontSchema.parse(font), font);
      assert.equal(
        printInvitationConfigSchema.parse({ ...VALID_CONFIG, customFontFamily: font }).customFontFamily,
        font,
      );
    }
  });

  it('customFontFamily가 없으면 통과한다(테마 폰트)', () => {
    assert.equal(printInvitationConfigSchema.parse(VALID_CONFIG).customFontFamily, undefined);
  });

  it('목록에 없는 폰트와 경로 문자열은 막는다', () => {
    for (const value of ['CustomFont', 'nanummyeongjo-bold', '../../etc/passwd', '']) {
      const result = printInvitationConfigSchema.safeParse({ ...VALID_CONFIG, customFontFamily: value });
      assert.equal(result.success, false, value);
      assert.deepEqual(result.error.issues[0].path, ['customFontFamily']);
    }
  });

  it('PDF 생성 옵션의 config에도 같은 제한이 걸린다', () => {
    const result = pdfGenerationOptionsSchema.safeParse({
      config: { ...VALID_CONFIG, customFontFamily: 'CustomFont' },
    });
    assert.equal(result.success, false);
  });
});
