# DICHROIA MVP -- Task Checklist

Legend: [S] ~1-2h, [M] ~3-5h, [L] ~6-10h

## Progress Summary
0 / 37 tasks complete (0%)

---

## Epic 1: Project Setup

- [ ] **1.1 [S]** Install dependencies
  - `npm install pixi.js matter-js zustand tailwindcss @tailwindcss/vite`
  - `npm install -D @types/matter-js`
  - File: `package.json`
  - Acceptance: `import * as PIXI from 'pixi.js'` compiles

- [ ] **1.2 [S]** Configure Tailwind CSS
  - `@tailwindcss/vite` plugin to `vite.config.ts`
  - `src/index.css` -> `@import "tailwindcss"`
  - Delete `src/App.css`
  - Acceptance: Tailwind 유틸리티 클래스 동작

- [ ] **1.3 [M]** Type definitions
  - Files: `src/types/card.ts`, `unit.ts`, `building.ts`, `resource.ts`, `enemy.ts`, `game.ts`
  - Key: CardType, CardState, CardInstance, UnitGrade, Personality, ResourceType
  - Acceptance: strict mode 컴파일 에러 없음

- [ ] **1.4 [S]** Constants files
  - Files: `src/constants/balance.ts`, `cards.ts`, `physics.ts`, `layout.ts`
  - Acceptance: 상수 import/타입 정상

- [ ] **1.5 [S]** Utility functions
  - Files: `src/utils/math.ts`, `id.ts`, `color.ts`
  - Acceptance: clamp, lerp, generateId, rgbToHex 동작

---

## Epic 2: Zustand Stores

- [ ] **2.1 [M]** Game store
  - File: `src/stores/useGameStore.ts`
  - State: tick, phase, timeOfDay, dayTimer, isPaused, isGameOver, population
  - Acceptance: 틱 증가, 시간대 전환

- [ ] **2.2 [M]** Card store
  - File: `src/stores/useCardStore.ts`
  - State: `cards: Map<string, CardInstance>`
  - Actions: add, remove, update, snap/unsnap
  - Acceptance: 스냅/언스냅 시 양쪽 카드 업데이트

- [ ] **2.3 [S]** Resource store
  - File: `src/stores/useResourceStore.ts`
  - Acceptance: 자원 음수 방지

- [ ] **2.4 [S]** UI store
  - File: `src/stores/useUIStore.ts`
  - Acceptance: 카드 선택 시 인스펙터 열림

---

## Epic 3: Physics Engine (Matter.js)

- [ ] **3.1 [L]** Physics world setup
  - File: `src/game/engine/physics.ts`
  - Zero gravity (탑다운 테이블 뷰) + 마찰
  - Acceptance: 월드 초기화, 경계벽 존재

- [ ] **3.2 [M]** Card body factory
  - File: `src/game/engine/bodies.ts`
  - sensor body for snap detection
  - Acceptance: 센서는 물리 충돌 안 함

- [ ] **3.3 [M]** Collision and snap detection
  - File: `src/game/engine/collision.ts`
  - sensor-to-sensor 겹침 필터링
  - Acceptance: 유닛+자원 겹침 시 스냅 콜백 발동

- [ ] **3.4 [S]** Physics-to-render sync
  - File: `src/game/engine/sync.ts`
  - Acceptance: 스프라이트 위치 = 바디 위치 (1px 이내)

---

## Epic 4: Rendering (PixiJS)

- [ ] **4.1 [L]** Game canvas setup
  - File: `src/components/canvas/GameCanvas.tsx`
  - Pixi Application 생성, 리사이즈, 클린업
  - Acceptance: 올바른 크기, 배경 렌더, 메모리 누수 없음

- [ ] **4.2 [L]** Card renderer
  - File: `src/components/canvas/CardRenderer.ts`
  - 카드 배경, 이름, 타입 아이콘, Light/Dark 비주얼
  - Acceptance: 타입별 시각 구분; Dark = 붉은 글로우

- [ ] **4.3 [M]** Progress bar renderer
  - File: `src/components/canvas/ProgressBar.ts`
  - Acceptance: 스냅 쌍 위에 바 표시; 부드러운 채움

---

## Epic 5: Input System

- [ ] **5.1 [L]** Drag and drop hook
  - File: `src/hooks/useDragDrop.ts`
  - Matter.Query.point로 카드 탐지 -> Matter.Constraint로 드래그
  - WORKING 상태 카드 드래그 방지
  - Acceptance: 카드 집기/이동/던지기; 모멘텀 슬라이드

- [ ] **5.2 [S]** Card selection hook
  - File: `src/hooks/useCardSelection.ts`
  - Acceptance: 클릭 = 인스펙터 열림; 빈 공간 클릭 = 닫힘

---

## Epic 6: Game Systems

- [ ] **6.1 [L]** Production system (stacking)
  - File: `src/game/systems/production.ts`
  - 스냅 -> WORKING -> 진행 타이머 -> spawn output -> IDLE
  - 속도: `baseDuration / (1 + unit.r / 255)`
  - Acceptance: 가온+나무 = 목재 생산; 포만감 감소

- [ ] **6.2 [M]** Building construction
  - File: `src/game/systems/building.ts`
  - 레시피 확인 -> 입력 카드 소비 -> 건물 카드 생성
  - MVP: 텐트(목재2+잎2), 조리터(모닥불+돌1), 바구니(목재2)
  - Acceptance: 목재2+잎2 스택 = 텐트 생성

- [ ] **6.3 [M]** Hunger system
  - File: `src/game/systems/hunger.ts`
  - `upkeepInterval = BASE * (totalRGB / 300)`
  - 포만감 <= 20: 경고 / <= 0: 게임 오버
  - Acceptance: 구운 열매가 생 열매보다 더 회복

- [ ] **6.4 [M]** Day/night cycle
  - File: `src/game/systems/dayNight.ts`
  - 밤 시작: 다크 필터 + 시안 슬라임 스폰
  - Acceptance: 밤에 어두워짐; 슬라임 등장; 새벽 복원

- [ ] **6.5 [M]** Combat system
  - File: `src/game/systems/combat.ts`
  - `damage = (BASE_ATK + toolATK) * (1 + R/255)`
  - Acceptance: Dark 가온 + 슬라임 = 데미지; 슬라임 처치 시 전리품

- [ ] **6.6 [S]** Personality flip
  - 모든 유닛 Light <-> Dark 전환
  - Dark 모드 시간 제한 (MVP: 30초)
  - Acceptance: 종 버튼 -> 비주얼 즉시 변경 + 자동 복귀

---

## Epic 7: Game Loop

- [ ] **7.1 [L]** Main game loop
  - File: `src/hooks/useGameLoop.ts`
  - rAF: delta -> physics -> systems -> sync -> render
  - Acceptance: 안정 60fps; 일시정지 동작

---

## Epic 8: React UI

- [ ] **8.1 [M]** App shell and layout
  - File: `src/App.tsx`
  - 풀스크린: 헤더(상단) + 캔버스(중앙) + 인스펙터(우측) + 컨트롤(하단)
  - Acceptance: 뷰포트 채움; 리사이즈 대응

- [ ] **8.2 [M]** Header bar
  - File: `src/components/ui/HeaderBar.tsx`
  - 생존 타이머, 인구(현재/최대), 자원 수량
  - Acceptance: 실시간 카운트다운; 자원 변경 반영

- [ ] **8.3 [M]** Card inspector
  - File: `src/components/ui/CardInspector.tsx`
  - 카드 선택 시 우측 슬라이드; RGB 레이더, 포만감, 인격, 도구
  - Acceptance: 가온 선택 시 R:210 우세 레이더 표시

- [ ] **8.4 [S]** Radar chart
  - File: `src/components/cards/RadarChart.tsx`
  - `카드 디자인.txt` 레이더 로직 포팅
  - Acceptance: RGB 값에 맞는 삼각형 렌더

- [ ] **8.5 [S]** Control bar
  - File: `src/components/ui/ControlBar.tsx`
  - 종 버튼(인격 전환), 보드 전환(비활성), 설정(스텁)
  - Acceptance: 종 클릭 -> 인격 전환; 보드 전환 비활성

- [ ] **8.6 [S]** Notification panel
  - File: `src/components/ui/NotificationPanel.tsx`
  - 5초 자동 dismiss
  - Acceptance: 게임 이벤트 시 알림 표시 + 페이드 아웃

---

## Epic 9: Card Data

- [ ] **9.1 [M]** Card definitions and recipes
  - Files: `src/game/cards/definitions.ts`, `recipes.ts`
  - 가온, 자원 8종, 건물 4종, 도구 2종, 적 1종
  - Acceptance: 모든 정의 완성; 레시피 조회 동작

- [ ] **9.2 [S]** Card spawner
  - File: `src/game/cards/spawner.ts`
  - spawnCard/despawnCard: 인스턴스+바디+스프라이트 생성/제거
  - Acceptance: spawnCard 호출 시 캔버스에 드래그 가능 카드 등장

---

## Epic 10: Integration & Polish

- [ ] **10.1 [L]** End-to-end integration
  - App.tsx에서 전체 연결: 물리 초기화 -> 캔버스 -> 초기 카드 스폰 -> 게임 루프
  - Acceptance: 채집 -> 조리 -> 먹이기 -> 밤 생존 -> 전투 전체 루프 3회 생존

- [ ] **10.2 [M]** Game over and restart
  - 가온 기아 시 게임 오버 화면; 재시작 버튼
  - Acceptance: 게임 오버 -> 재시작 깔끔 동작

- [ ] **10.3 [M]** Tutorial overlay
  - 3단계: 드래그 안내 -> 먹이기 안내 -> 전투 안내
  - Acceptance: 첫 플레이어가 기본 메카닉 이해 가능

- [ ] **10.4 [S]** Performance tuning
  - 카드 30장 시 <16ms 프레임 타임
  - Acceptance: 안정 60fps

---

## Task Dependencies

```
1.1 -> 1.2 -> 1.3 -> 1.4 -> 1.5
                |
        +-------+-------+
        v       v       v
       2.1    2.2     2.3, 2.4
        |       |
        v       v
       3.1 -> 3.2 -> 3.3 -> 3.4
        |
        v
       4.1 -> 4.2 -> 4.3
        |
        v
       5.1 -> 5.2
        |
        v
       9.1 -> 9.2
        |
        +-> 6.1, 6.2, 6.3, 6.4, 6.5, 6.6 (parallel)
              |
              v
             7.1
              |
              v
       8.1 -> 8.2~8.6 (parallel)
              |
              v
       10.1 -> 10.2 -> 10.3 -> 10.4
```

## Effort Estimate

| Epic | Tasks | Hours |
|---|---|---|
| 1. Setup | 5 | ~8h |
| 2. Stores | 4 | ~8h |
| 3. Physics | 4 | ~14h |
| 4. Rendering | 3 | ~16h |
| 5. Input | 2 | ~8h |
| 6. Systems | 6 | ~18h |
| 7. Game Loop | 1 | ~8h |
| 8. UI | 6 | ~12h |
| 9. Card Data | 2 | ~5h |
| 10. Integration | 4 | ~14h |
| **Total** | **37** | **~111h** |
