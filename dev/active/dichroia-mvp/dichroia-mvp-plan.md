# DICHROIA MVP (v0.1) -- Strategic Plan

## 1. Overview

DICHROIA는 **Stacklands**에서 영감을 받은 카드 기반 서바이벌/협동 웹 게임입니다. 개인 마을 육성이 메인 콘텐츠이며, 멀티플레이를 통해 보스전 등 협동 콘텐츠를 진행합니다.

MVP(v0.1)는 싱글 플레이어 서바이벌을 구현합니다: 스타터 캐릭터 "가온"과 함께 물리 엔진 기반 카드 보드에서 드래그 & 스택으로 자원을 채집하고, T1 건물을 짓고, 배고픔을 관리하며, 첫 번째 밤의 전투를 생존합니다.

**Target:** Matter.js 물리 + PixiJS 렌더링 + Zustand 상태관리 + React UI로 구성된 플레이 가능한 싱글플레이어 프로토타입.

## 2. Architecture

```
Browser
  +-- React 19 (UI layer)
  |     +-- HeaderBar         -- 코어 레벨, 생존 타이머, 인구
  |     +-- CardInspector     -- 선택 카드 RGB 레이더, 스탯, 도구 슬롯
  |     +-- ControlBar        -- 인격 전환 종, 보드 전환 (MVP에서는 비활성)
  |     +-- NotificationPanel -- 이벤트 로그
  |
  +-- PixiJS (render layer)
  |     +-- GameCanvas        -- Pixi Application 마운트
  |     +-- CardSprite        -- 개별 카드 렌더링 (앞/뒤)
  |     +-- ProgressBar       -- 스냅된 스택 위 플로팅 바
  |
  +-- Matter.js (physics layer)
  |     +-- PhysicsEngine     -- 월드, 중력, 벽
  |     +-- CardBody          -- 카드 사각형 바디 팩토리
  |     +-- CollisionSystem   -- 겹침 감지, 스냅 트리거
  |
  +-- Zustand (state layer)
        +-- useGameStore      -- 틱, 페이즈, 낮/밤, 글로벌 플래그
        +-- useCardStore      -- 모든 카드 인스턴스, 위치, 상태
        +-- useResourceStore  -- 인벤토리 카운터
        +-- useUIStore        -- 선택 카드, 인스펙터, 알림
```

### Key Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Rendering | PixiJS canvas (not DOM) | 다수의 카드를 60fps로 처리; DOM은 성능 한계 |
| Physics | Matter.js + Pixi 동기화 | 네이티브 충돌/겹침 이벤트; 검증된 라이브러리 |
| State | Zustand (not Redux) | 최소 보일러플레이트, 셀렉터 지원 |
| Card data | Static TypeScript objects | MVP는 오프라인 싱글플레이; Supabase 미사용 |
| Game loop | rAF + Matter.Engine.update | 통합 틱으로 물리 -> 시스템 -> 렌더 구동 |
| Styling | Tailwind CSS (UI only) | 캔버스는 게임 비주얼 담당; Tailwind은 React UI용 |

## 3. Phased Delivery

### Phase 1 -- MVP (v0.1) [This Plan]
- Matter.js 카드 물리 + 드래그 앤 드롭
- PixiJS 카드 렌더링 + Light/Dark 비주얼
- 적층/스냅 로직 (유닛 + 자원 = 생산)
- T1 건물: 텐트, 모닥불, 조리터, 바구니
- 게임 루프: 배고픔/포만감 타이머, 자원 생산 틱
- 첫 전투: 밤 주기, 시안 슬라임, 인격 전환
- React UI: 헤더 바, 카드 인스펙터, 컨트롤 바

### Phase 2 -- Growth (v0.5) [Future]
- RGB 훈련 시스템 (목각인형)
- T2 건물 및 도구
- 듀얼랜스 등급 (Genesis ~ Void)
- 멀티 드래그 선택
- 세이브/로드

### Phase 3 -- Multiplayer (v0.8) [Future]
- Supabase Auth + Realtime
- 공유 보드(전장) 카드 동기화
- 차원 관문 카드 전송
- 보스전 협동 콘텐츠
- 채팅 시스템

### Phase 4 -- Launch (v1.0) [Future]
- CMYK 적 AI 및 보스 레이드
- T3/T4 건물 및 도구
- 엔드게임: 차원 방주 공동 건설
- Genesis/Void 특수 기믹

## 4. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Matter.js + PixiJS 동기화 지터 | High | Medium | 고정 타임스텝 물리, 렌더에 lerp 보간 |
| 카드 겹침 감지 오탐 | Medium | High | 전용 sensor 바디로 스냅 존 분리 |
| 카드 50장+ 성능 | Medium | Medium | 스프라이트 풀링; 원거리 바디 sleep |
| 배고픔 타이머 너무 가혹 | Low | Medium | balance.ts 상수 튜닝; 개발 슬라이더 |
| 멀티플레이 스코프 크립 | Medium | High | MVP에 Supabase 코드 없음; 보드 전환 UI만 스텁 |

## 5. Dependencies

**NPM packages (MVP):**
```
npm install pixi.js matter-js zustand tailwindcss @tailwindcss/vite
npm install -D @types/matter-js
```

**초기화 순서:**
1. Tailwind CSS 설정
2. Zustand 스토어
3. Matter.js 엔진
4. PixiJS 애플리케이션
5. Matter <-> Pixi 브릿지 (매 프레임 동기화)
6. React: 캔버스 + UI 패널 마운트
7. 게임 루프 통합

## 6. Success Criteria

- [ ] 카드를 캔버스에서 드래그하면 물리 마찰로 미끄러짐
- [ ] 유닛 카드를 자원 카드 위에 놓으면 스냅 + 진행 바 표시
- [ ] 진행 바 완료 시 새 자원 카드 생성
- [ ] 가온의 포만감이 시간에 따라 감소; 음식으로 회복
- [ ] 포만감 0 = 게임 오버
- [ ] T1 건물을 레시피 카드 스택으로 건설 가능
- [ ] 밤 주기에 보드가 어두워지고 시안 슬라임 등장
- [ ] 종 버튼으로 전 유닛 Dark 인격 전환 (비주얼 + 스탯 변경)
- [ ] Dark 유닛을 슬라임에 드래그하면 전투 -> 슬라임 처치
- [ ] 헤더 바에 생존 타이머, 인구, 자원 수량 표시
