# 카멜리아레터 shared-types

비상업 청첩장 플랫폼 카멜리아레터의 web, admin, api가 함께 쓰는 공유 타입 패키지입니다.

## 프로젝트 소개

카멜리아레터는 비상업 청첩장 플랫폼입니다. 실제 결혼식에서 하객 약 500명이 사용한 개인 청첩장 [your-wedding](https://github.com/rebi13/your-wedding)(Next.js, Supabase)을 바탕으로, 한 사람만을 위한 청첩장을 여러 사람이 각자 만들 수 있는 플랫폼으로 넓혔습니다. 웹, 관리자, API를 레포로 나누고 공유 타입 패키지를 버전으로 관리해서, 여러 앱이 같은 타입을 쓰게 했습니다.

## 레포 구성

모노레포가 아닌 멀티레포입니다. 네 레포는 각각 따로 빌드하고 배포합니다.

| 레포 | 역할 | 스택 | 배포 |
| --- | --- | --- | --- |
| [web](https://github.com/camellia-letter/web) | 하객이 보는 청첩장 페이지, 소셜 로그인, 내 청첩장 목록 | Next.js 15, NextAuth | Vercel |
| [admin](https://github.com/camellia-letter/admin) | 청첩장 블록 편집기와 관리자 화면(사용자 승인 등) | React, Vite, React Query | Vercel |
| api (비공개) | 청첩장, 방명록, RSVP, 사진 업로드, 사용자 승인 API | NestJS, Prisma, PostgreSQL | Cloudtype |
| **[shared-types](https://github.com/camellia-letter/shared-types)** | 세 앱이 함께 쓰는 타입과 Zod 스키마 패키지 | TypeScript, Zod | GitHub Packages |

업로드한 이미지는 Cloudflare R2에 저장합니다.

## 타입 공유 흐름

```mermaid
flowchart LR
    T["shared-types<br/>@camellia-letter/shared-types"] -->|"npm version, npm publish"| R[("GitHub Packages")]
    R -->|"npm install"| W["web"]
    R -->|"npm install"| A["admin"]
    R -->|"npm install"| P["api"]
```

타입을 바꿀 때는 shared-types에서 버전을 올려 배포하고, web, admin, api가 각자 `package.json`의 버전을 올려서 받습니다. 지금은 세 레포 모두 1.3.1을 씁니다.

---

## 왜 따로 뺐나

web, admin, api는 같은 청첩장 데이터를 주고받습니다. admin 편집기가 만든 블록을 api가 받아 저장하고, web이 그 블록을 읽어 화면에 그립니다. 세 앱이 타입을 각자 들고 있으면 한쪽만 바뀌었을 때 어긋나도 컴파일러가 잡아 주지 못합니다.

레포가 나뉘어 있어 서로의 소스를 직접 가져올 수 없으므로, 공용 타입을 이 패키지 하나에 모으고 GitHub Packages에 버전을 매겨 배포합니다. 각 앱은 `package.json`에 적힌 버전으로 어떤 정의를 쓰는지 드러나고, 새 버전을 언제 받을지 앱마다 정할 수 있습니다.

실제로 겪은 예가 1.3.1입니다. `UserStatus` 값이 소문자(`'pending'`)로 정의돼 있어 Prisma가 돌려주는 대문자(`'PENDING'`)와 맞지 않았고, web의 승인 대기 화면 분기가 동작하지 않았습니다. 이 패키지에서 값을 고쳐 1.3.1로 배포하고, web, admin, api가 각각 "shared-types 1.3.1로 업그레이드" 커밋으로 받았습니다.

## 들어 있는 것

| 파일 | 주요 타입 |
| --- | --- |
| `user.ts` | `User`, `UserRole`(USER, ADMIN), `UserStatus`(PENDING, ACTIVE, REJECTED), `Session` |
| `invitation.ts` | `Invitation`, `BlockType`(13종), `InvitationBlock`, 블록별 데이터 타입, `InvitationTheme`, `THEME_PRESETS` |
| `guestbook.ts`, `rsvp.ts` | 방명록, 참석 응답과 생성, 수정 DTO |
| `print-invitation.ts` | 실물 청첩장 PDF 설정, 인쇄 커스텀 폰트 허용 목록 `PRINT_CUSTOM_FONTS` |
| `tokens.ts` | 동백 브랜드 토큰 `CAMELLIA_SCALE`(10단계), `BRAND_COLORS`, `BRAND_RADIUS_PX`. web·admin Mantine theme가 가져다 쓴다 |
| `error.ts`, `common.ts` | API 응답 형태, `ErrorCode`, 페이지네이션 |
| `schemas/` | 위 타입에 맞춘 Zod 스키마 (`InvitationBlockSchema`, `CreateInvitationDtoSchema` 등) |

타입만이 아니라 Zod 스키마도 함께 두어서, 같은 규칙으로 런타임 검증까지 할 수 있습니다.

토큰과 폰트 목록은 타입이 아니라 런타임 값입니다. 기존 `DEFAULT_THEME`처럼 패키지 진입점(`@camellia-letter/shared-types`)에서 바로 가져옵니다. `npm test`는 빌드한 `dist`를 import해 색 대비(WCAG 4.5:1)와 export를 확인합니다.

## 받아 쓰는 방법

GitHub Packages에서 받으려면 `read:packages` 권한이 있는 GitHub 토큰이 필요합니다. 각 레포의 `.npmrc`는 토큰을 직접 적지 않고 환경 변수를 읽습니다.

```
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
@camellia-letter:registry=https://npm.pkg.github.com
```

```bash
export NPM_TOKEN=<GitHub 토큰>
npm install @camellia-letter/shared-types
```

```typescript
import type { Invitation, InvitationBlock, UserStatus } from '@camellia-letter/shared-types';
import { CreateInvitationDtoSchema } from '@camellia-letter/shared-types';

const dto = CreateInvitationDtoSchema.parse(body);
```

## 버전 올리는 절차

1. 이 레포에서 타입을 고치고 `npm run typecheck`
2. 변경 종류에 맞게 버전 올리기
   - `npm version patch`: 설명 보완, 호환되는 수정
   - `npm version minor`: 새 타입이나 필드 추가
   - `npm version major`: 필드 삭제, 이름 변경, enum 값 삭제처럼 호환이 깨지는 변경
3. `npm publish` (`prepublishOnly`에서 빌드가 먼저 돌고, GitHub Packages로 올라갑니다)
4. web, admin, api에서 각각 `package.json`의 버전을 올리고 `npm install`, 타입 검사 후 커밋

배포할 때는 `write:packages` 권한이 있는 토큰을 `NPM_TOKEN`으로 넣습니다.

## 변경 이력

커밋으로 확인되는 주요 버전만 적었습니다.

| 버전 | 날짜 | 내용 |
| --- | --- | --- |
| 1.3.1 | 2026-08-17 | `UserStatus` 값을 Prisma와 같은 대문자로 통일 |
| 1.3.0 | 2026-07-19 | 관리자 승인 기능을 위한 `UserStatus`와 `User`의 승인, 거부 필드 추가 |
| 1.1.0 | 2026-06-03 | 하객 사진 업로드용 `SNAP_UPLOAD` 블록 타입 추가 |
| 1.0.3 | 2026-05-31 | 지도 블록에 `destinationName` 필드 추가 |
| 1.0.1 | 2026-05-26 | 빌드 결과를 CommonJS로 변경 |
| 1.0.0 | 2026-05-25 | GitHub Packages 첫 배포 |

## 개발

```bash
npm install
npm run build       # dist/ 생성
npm run typecheck
```

## 관련 레포

- [web](https://github.com/camellia-letter/web): 청첩장 페이지와 로그인
- [admin](https://github.com/camellia-letter/admin): 청첩장 편집기와 관리자 화면
- api (비공개): API 서버
