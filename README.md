# Tweet Search Filter

Twitter/X 트윗을 디테일하게 필터링해 검색할 수 있는 웹 앱.  
[twitter-cli](https://github.com/public-clis/twitter-cli) 기반으로 동작하며 API 키 없이 브라우저 쿠키 인증을 사용합니다.

## Features

- 키워드 검색 (Top / Latest / Photos / Videos 탭)
- 유저, 언어, 날짜 범위, 미디어/링크 포함 여부 필터
- 리트윗 제외 필터
- 좋아요·리트윗·댓글·북마크·조회수 가중치 기반 랭킹 필터
- 결과 JSON / YAML / CSV 내보내기
- URL 기반 검색 조건 공유/북마크

## Prerequisites

```bash
# twitter-cli 설치 (Python 필요)
uv tool install twitter-cli

# 브라우저에서 x.com 로그인 (Arc / Chrome / Edge / Firefox / Brave)
```

## Getting Started

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Configuration

`.env.local` 파일로 브라우저를 지정할 수 있습니다.

```env
# Supported: arc, chrome, edge, firefox, brave
TWITTER_BROWSER=chrome

# Chrome 멀티 프로필 사용 시
TWITTER_CHROME_PROFILE=Profile 2

# 프록시 사용 시
# TWITTER_PROXY=http://127.0.0.1:7890
```

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- React Query
- twitter-cli (Python)
