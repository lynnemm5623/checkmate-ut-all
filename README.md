# CHECKMATE – MVP1~4 UT 프로토타입

사용성 테스트(UT) 및 피드백을 위한 통합 코드 저장소입니다.

| 폴더 | UT 과업 | 원본 저장소 |
| --- | --- | --- |
| [MVP1](./MVP1) | 근로조건 등록 | [checkmate-ut](https://github.com/lynnemm5623/checkmate-ut) |
| [MVP2](./MVP2) | 근무일정 등록 | [checkmate-mvp2-ut](https://github.com/lynnemm5623/checkmate-mvp2-ut) |
| [MVP3](./MVP3) | 원하는 기간의 예상 급여 확인 | [checkmate-mvp3-ut](https://github.com/lynnemm5623/checkmate-mvp3-ut) |
| [MVP4](./MVP4) | 급여 사전점검 | [checkmate-mvp4-ut](https://github.com/lynnemm5623/checkmate-mvp4-ut) |

## 동기화 방법

- 기존 프로젝트에서 Claude Code로 수정한 뒤 원본 저장소의 main 브랜치에 커밋 및 Push합니다.
- GitHub Actions가 15분 간격으로 원본의 최신 추적 파일을 가져옵니다. GitHub 실행 상황에 따라 지연될 수 있습니다.
- 즉시 갱신하려면 [Actions](../../actions) → Sync CHECKMATE MVPs → Run workflow를 실행합니다.
- [SYNC-SOURCES.md](./SYNC-SOURCES.md)에서 반영된 원본 커밋을 확인할 수 있습니다.
- 이 저장소는 검토용이므로 MVP 폴더 내부를 직접 수정하지 않습니다. 자동 동기화 시 원본 기준으로 덮어씁니다.
- 원본 4개 저장소와 기존 로컬 프로젝트는 그대로 유지합니다.

각 폴더는 별개의 프로토타입입니다. 실제 앱 화면을 열려면 해당 폴더의 실행 방법 또는 별도의 프로토타입 배포 링크를 이용하세요. 이 GitHub 저장소는 코드 공유용입니다.
