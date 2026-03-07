# DICHROIA MVP -- Context & Key Decisions

## 1. Current State

빈 Vite 7 + React 19 + TypeScript 프로젝트. 게임 코드 없음.

**기존 파일:**
- `package.json` -- react, react-dom, dev 도구만 설치
- `src/App.tsx` -- Vite 기본 카운터 템플릿
- `src/main.tsx` -- ReactDOM.createRoot
- `vite.config.ts` -- react 플러그인만
- `카드 디자인.txt` -- DualanceCard SVG 컴포넌트 레퍼런스

## 2. Inspiration

**Stacklands** 스타일의 카드 스태킹 게임을 기반으로 하되:
- 개인 마을 육성이 **메인 콘텐츠**
- 멀티플레이는 보스전/협동 콘텐츠용
- RGB 이중 인격 시스템이 차별점

## 3. Planned File Structure

```
src/
  types/
    card.ts             -- CardType, CardInstance, CardDefinition
    unit.ts             -- UnitGrade, UnitStats, Personality
    building.ts         -- BuildingDefinition, BuildingTier, Recipe
    resource.ts         -- ResourceType, ResourceDefinition
    enemy.ts            -- EnemyDefinition, EnemyType
    game.ts             -- GamePhase, TimeOfDay, GameState

  stores/
    useGameStore.ts     -- 게임 틱, 페이즈, 낮/밤 주기
    useCardStore.ts     -- 카드 인스턴스 배열, CRUD, 위치
    useResourceStore.ts -- 자원 카운터
    useUIStore.ts       -- 선택 카드, 인스펙터, 알림

  game/
    engine/
      physics.ts        -- Matter.js 월드, 벽, 중력
      bodies.ts         -- createCardBody() 팩토리
      collision.ts      -- 충돌 이벤트, 겹침 감지
      sync.ts           -- Matter body -> Pixi sprite 위치 동기화
    systems/
      production.ts     -- 유닛+자원 -> 진행 -> 생산
      building.ts       -- 레시피 확인 -> 건물 생성
      hunger.ts         -- 포만감 틱, 기아 체크
      combat.ts         -- Dark 인격 전투 판정
      dayNight.ts       -- 낮/밤 주기, 적 스폰
    cards/
      definitions.ts    -- 모든 카드 정의 데이터
      recipes.ts        -- 건물 레시피, 제작 규칙
      spawner.ts        -- 카드 인스턴스 팩토리

  components/
    canvas/
      GameCanvas.tsx    -- PixiJS Application 마운트
      CardRenderer.ts   -- Pixi 스프라이트 생성/업데이트
      ProgressBar.ts    -- 진행 바 Graphics
    ui/
      HeaderBar.tsx     -- 생존 타이머, 인구, 자원
      CardInspector.tsx -- 선택 카드 상세, RGB 레이더
      ControlBar.tsx    -- 인격 전환 종, 보드 전환 스텁
      NotificationPanel.tsx -- 이벤트 로그
    cards/
      RadarChart.tsx    -- RGB 레이더 차트 (SVG)

  hooks/
    useGameLoop.ts      -- rAF + Matter.Engine.update 오케스트레이션
    useDragDrop.ts      -- 마우스/터치 -> Matter constraint 드래그
    useCardSelection.ts -- 클릭/호버 카드 감지

  utils/
    math.ts             -- clamp, lerp, distance
    id.ts               -- 고유 ID 생성
    color.ts            -- RGB->hex, 등급 분류

  constants/
    balance.ts          -- 속도, 배고픔 비율, 전투 수치
    cards.ts            -- T1 카드 정의 데이터
    physics.ts          -- 중력, 마찰, 반발, 카드 크기
    layout.ts           -- 캔버스 크기, 보드 경계
```

## 4. Key Technical Decisions

### 4.1 PixiJS + Matter.js Bridge
- Matter.js가 위치/회전 소유. 매 프레임:
  1. `Matter.Engine.update(engine, delta)` 물리 전진
  2. 모든 카드: `sprite.position = body.position; sprite.rotation = body.angle`
  3. PixiJS 렌더
- 드래그는 `Matter.Constraint`로 구현 (수동 위치 설정은 물리 깨짐)

### 4.2 CardInstance vs CardDefinition
- `CardDefinition`: 정적 데이터 (예: "나무" 자원, "가온" 유닛)
- `CardInstance`: 런타임 엔티티 (고유 ID, 위치, 상태, Matter.Body/Pixi.Sprite 참조)
- 스토어는 `CardInstance[]` 관리; 정의는 상수에 위치

### 4.3 Stacking/Snap Detection
- 각 카드 바디에 약간 큰 투명 sensor 바디 부착
- `Matter.Events.on(engine, 'collisionStart')` 센서 겹침 감지
- 유효한 조합(유닛+자원 등) + IDLE 상태 확인 후 스냅

### 4.4 Day/Night Cycle (MVP)
- 설정 가능한 시간 (예: 낮 120초, 밤 60초)
- 밤: 캔버스 어둡게 + 시안 슬라임 1마리 보드 가장자리 스폰
- 슬라임이 모닥불로 이동; 도달 시 모닥불 피해

### 4.5 Hunger/Satiety
- 유닛별 `satiety` (0-100)
- `upkeepTick = BASE_TICK * (totalRGB / 300)` -- 강한 유닛이 더 자주 먹음
- 포만감 0 = 이동 불가; 가온 0 = 게임 오버
- 음식 카드를 유닛에 스택하면 회복

## 5. External References

| Document | Path | Purpose |
|---|---|---|
| Gameplay | `개발 방향.md` | 스태킹, 보드, 진행 |
| Data | `개발 시트.md` | 유닛, 건물, 도구, 적, 공식 |
| System | `시스템.md` | UI, 공식, 튜토리얼 |
| Card Design | `카드 디자인.txt` | SVG 카드 컴포넌트 |
