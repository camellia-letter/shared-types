# 변경 이력

`@camellia-letter/shared-types`의 버전별 변경을 적는다. 새 버전은 맨 위에 추가한다. `v*` 태그를 push하면 GitHub Packages에 배포된다.

## 2.0.0 (2026-12-23)

### 깨지는 변경
- 인쇄 설정 `customFontFamily`를 허용 목록 `PRINT_CUSTOM_FONTS`의 enum(`printCustomFontSchema`)으로 좁혔다. 쓰기 검증과 `PrintInvitationConfig` 타입이 목록 밖 값을 거절한다 (#12)

### 추가
- 저장된 값을 읽을 때 쓰는 `StoredPrintInvitationConfig` 타입. `customFontFamily`가 string이라 예전 값도 읽을 수 있다 (#12)

### 옮겨 갈 때
- api는 쓰기 검증 실패를 400으로 돌려주고 읽기 타입을 `StoredPrintInvitationConfig`로 바꿨다 (api#55)
- admin은 불러올 때 목록 밖 폰트를 지운다 (admin#37)

## 1.4.0 (2026-12-18)
- 동백 브랜드 토큰과 인쇄 커스텀 폰트 목록(`PRINT_CUSTOM_FONTS`)을 공유 패키지로 옮겼다 (#11)

## 1.3.2 (2026-12-18)
- 버전만 올린 배포 (#9)
- GitHub Actions CI와 태그 기반 패키지 배포를 추가했다 (#5)
- package.json 저장소 주소를 고쳤다 (#7)

## 1.3.1 이전
2026-05 ~ 2026-08에 배포했다(v0.1.1 ~ v1.3.1). 자세한 내용은 git 기록을 본다.
