# 조담이 프론트엔드 환경 설정 가이드

새로운 협업자(동료) 분들 환영합니다! 👋
조담이 챗봇 프론트엔드 프로젝트를 로컬 환경에 세팅하고 실행하는 방법을 안내합니다.

## 1. 사전 요구사항 (Prerequisites)

- **Node.js**: `v18.17.0` 이상 (Next.js 14 버전을 구동하기 위해 필수입니다)
- **Git**: 소스 코드 관리를 위해 필요합니다.
- **IDE**: VSCode 또는 WebStorm (VSCode의 경우 `Tailwind CSS IntelliSense` 확장 프로그램 설치를 적극 권장합니다)

## 2. 프로젝트 설치 및 실행

1. **레포지토리 클론**
   ```bash
   git clone https://github.com/jodamjabot/frontend.git
   cd frontend
   ```

2. **패키지 의존성 설치**
   ```bash
   npm install
   ```

3. **로컬 개발 서버 실행**
   ```bash
   npm run dev
   ```
   > 서버가 실행되면 브라우저에서 `http://localhost:3000/chat` 으로 접속하여 조담이 챗봇 화면이 잘 나오는지 확인하세요!

## 3. 기술 스택 및 개발 규칙

우리 프로젝트는 아래 기술 스택을 기반으로 합니다. 개발 전 `.agents/rule/` 폴더 내의 아키텍처 및 코딩 컨벤션 마크다운 문서들을 반드시 한 번씩 정독해 주세요!

- **Core**: Next.js 14 (App Router 방식), React 18, JavaScript(ES6+)
- **Styling**: Tailwind CSS
- **UI Components**: `shadcn/ui`, `lucide-react` (아이콘)

### 💡 새로운 UI 컴포넌트 추가 방법 (`shadcn/ui`)
기본 HTML 태그나 커스텀 CSS로 직접 UI를 만들지 마세요! 필요한 기본 UI 부품이 있다면 터미널에서 아래 명령어로 추가하여 조립합니다.
```bash
npx shadcn@latest add [컴포넌트명]
# 예시: npx shadcn@latest add button
```
설치된 컴포넌트는 `src/components/ui/`에 저장됩니다.

## 4. 커밋 및 푸시 가이드
- 작업 완료 전 프롬프트 상에서 '.agents 의 rule을 모두 준수했는지 확인해줘' 라고 치시면 코드 리팩토링 후 작업을 종료할 수 있습니다. 
- 작업을 완료하면 알맞은 브랜치명(`feature/xxx` 등)을 사용하여 커밋과 푸시를 진행해 주세요.
- **중요**: 새로운 UI 패턴을 만들거나 기존 로직을 크게 수정하셨다면, 추후 AI 에이전트와 동료들이 혼동하지 않도록 관련된 `.agents/` 설계 문서도 꼭 함께 업데이트해 주시길 부탁드립니다!

## 도움이 필요하신가요?
환경 설정 중 문제가 발생하거나 패키지 설치 시 `peer dependency` 충돌 등 붉은 에러가 뜬다면 팀 슬랙/메신저 채널에 편하게 물어봐 주세요! 함께 해결해 나갑시다. 화이팅! 🚀
