const entryScreen = document.querySelector("#entry-screen");
const mainScreen = document.querySelector("#main-screen");
const startButton = document.querySelector("#start-button");
const player = document.querySelector("#player");
const firstNpc = document.querySelector("#first-npc");
const npcDialogue = document.querySelector("#npc-dialogue");
const npcDialogueMessage = document.querySelector("#npc-dialogue-message");
const moveTarget = document.querySelector("#move-target");
const world = document.querySelector("#world");
const mainRoom = document.querySelector("#main-room");
const testroom = document.querySelector("#testroom");
const testroomGrid = document.querySelector("#testroom-grid");
const testroomGridContext = testroomGrid.getContext("2d");
const testroomCorridor = document.querySelector("#testroom-corridor");
const workroom = document.querySelector("#workroom");
const workroomCorridor = document.querySelector("#workroom-corridor");
const workroomPassage = document.querySelector("#workroom-passage");
const testroomPassage = document.querySelector("#testroom-passage");
const settingsButton = document.querySelector("#settings-button");
const workroomCrate = document.querySelector("#workroom-crate");
const hammer = document.querySelector("#hammer");
const targetHighlight = document.querySelector("#target-highlight");

const BOX_SIZE_RATIO = 0.06;
const MOVE_SPEED_PER_GAME_WIDTH = 220 / 768;
const NPC_SPEED_MULTIPLIER = 0.5;
const CAMERA_LERP_PER_SECOND = 4.5;
const DOOR_LEFT_RATIO = 0.12;
const DOOR_WIDTH_RATIO = 0.12;
const DOOR_HEIGHT_RATIO = 0.09;
const PASSAGE_HEIGHT_RATIO = 0.055;
const ROOM_BORDER_WIDTH_RATIO = 0.004;
const SETTINGS_WIDTH_RATIO = 0.115;
const SETTINGS_HEIGHT_RATIO = 0.05;
const SETTINGS_CENTER_X_RATIO = 0.82;
const SETTINGS_TOP_OFFSET_RATIO = 0.018;
const SCRIPT_RIGHT_X_RATIO = 0.82;
const SCRIPT_LEFT_X_RATIO = 0.18;
const SCRIPT_Y_OFFSET_RATIO = 0.105;
const DOOR_POINTER_TOLERANCE_RATIO = 0.018;
const WORKROOM_ENTRY_Y_OFFSET_RATIO = 0.15;
const WORKROOM_SETTLE_RIGHT_OFFSET_RATIO = 0.25;
const CRATE_WIDTH_RATIO = 0.14;
const CRATE_HEIGHT_RATIO = 0.11;
const CRATE_RIGHT_MARGIN_RATIO = 0.055;
const CRATE_BOTTOM_MARGIN_RATIO = 0.06;
const CRATE_APPROACH_GAP_RATIO = 0.01;
const GIFT_CLOSE_DISTANCE_BOXES = 1.5;
const GIFT_PHASE_DELAY_MS = 500;
const GIFT_SECOND_LINE_READ_MS = 1000;
const HAMMER_DAMAGE = 1n;
const HAMMER_ATTACK_RANGE_BOXES = 1.5;
const HAMMER_ATTACK_INTERVAL_MS = 350;
const HAMMER_SWING_DURATION_MS = 180;
const NPC_PAIN_DURATION_MS = 1000;
const TESTROOM_ANNOUNCEMENT_DELAY_MS = 1000;
const TESTROOM_DOOR_WIDTH_RATIO = 0.12;
const TESTROOM_DOOR_HEIGHT_RATIO = 0.075;
const TESTROOM_PASSAGE_WIDTH_RATIO = 0.105;
const TESTROOM_PASSAGE_HEIGHT_RATIO = 0.075;
const TESTROOM_GRID_COLUMNS = 400;
const TESTROOM_GRID_ROWS = 300;
const TESTROOM_CENTER_OPEN_COLUMNS = 50;
const TESTROOM_CENTER_OPEN_ROWS = 50;
const TESTROOM_PATH_ROWS = Math.round(
  TESTROOM_GRID_COLUMNS * TESTROOM_DOOR_HEIGHT_RATIO,
);
const TESTROOM_SQUARE_HIT_FLASH_MS = 120;
const TESTROOM_GRID_CELL_COUNT =
  TESTROOM_GRID_COLUMNS * TESTROOM_GRID_ROWS;

const testroomGridCells = new Uint8Array(TESTROOM_GRID_CELL_COUNT);
const testroomGridHealth = new Array(TESTROOM_GRID_CELL_COUNT).fill(0n);
let isTestroomGridInitialized = false;
let testroomGridCollisionBounds = null;

const DIALOGUE_LINES = [
  "你好，新来的家伙！",
  "欢迎来到，呃，这里是方框之家！",
  "好吧，其实就是我家。",
  "我是一个方框，你应该看到了吧。",
  "就是长得像“回”字形的那种。",
  "——哦当然，我看到你也是方框。",
  "你以后就住这里？我看我这里好像也没有别的地方能住了。",
  "我吗？我当然也住这里啊。",
  "以后你可能还会见到其他方框，但是我很好辨认的！",
  "你看，我的左半边是青色的，右半边是紫色的。",
  "你只要看到这个颜色的方框，那就是我了哦。",
  "所以——你可以直接按外观叫我左青右紫！直接叫青紫也行。",
  "我自己的名字？",
  "倒是有一个啦，但是我不喜欢，莫名其妙的。",
  "所以还是直接按外观叫我就好！",
  "至少有点道理，又便于分辨识别。",
  "啊对不起！我是不是说得太多了？",
  "本来应该干什么来着……对对！",
  "我得把一些按钮和区域调出来……",
];

const BUBBLE_APOLOGY_LINES = [
  "对不起！我的气泡是不是把你挡住了？",
  "稍微等一下，我改一下它的图层。",
  "改好了。你看看效果，应该没被挡住了吧？",
  "连这个都能直接改，很惊讶吧。",
  "很正常！我第一次发现能直接改图层顺序的时候也很惊讶……",
  "对不起对不起！我们刚才说到哪里了来着？",
];
const WORKROOM_INVITE_LINES = [
  "搞定了！快跟我进来，我有东西要给你看。"
];
const GIFT_OFFERING_LINES = ["这把锤子，送给你的！"];
const GIFT_SECOND_LINES = ["作为欢迎礼物！"];
const GIFT_FOLLOW_UP_LINES = [
  "这把锤子能自动索敌最近的它够得着、锤得动的目标。",
  "按你的键盘上的A就可以让它尝试着锤一下啦！",
  "怎么，觉得我知道“键盘”是一件很奇特的事情？",
  "虽然我手头没有键盘，但键盘我还是会用的。",
  "而且用键盘操控锤子是很合理的操控方式吧。",
];
const TESTROOM_ANNOUNCEMENT_LINES = ["我给你准备了一个测试房间！"];
const NPC_PAIN_LINES = ["嗷！疼！"];
const DIALOGUE_EXTRA_ADVANCE_KEYS = new Map([
  [GIFT_FOLLOW_UP_LINES[1], ["KeyA"]],
]);

let isTransitioning = false;
let hasStarted = false;
let isRightDragging = false;
let animationFrameId = 0;
let lastFrameTime = 0;
let npcRevealTimer = 0;
let dialogueRevealTimer = 0;
let dialogueStep = 0;
let dialogueMode = "normal";
let currentDialogueLine = DIALOGUE_LINES[0];
let apologyStep = 0;
let interruptedDialogueStep = 0;
let hasHandledBubbleOverlap = false;
let dialogueLayerTimer = 0;
let finalDialogueTimer = 0;
let npcBehavior = "random";
let isWorkroomRevealed = false;
let isTestroomRevealed = false;
let isSettingsRevealed = false;
let cameraArea = "main";
let npcBlockedSeconds = 0;
let npcWanderBothRooms = false;
let npcWanderDoorPhase = false;
let hasGiftSequenceStarted = false;
let isGiftSequenceComplete = false;
let npcTestroomDoorPhase = false;
let hammerOwner = null;
let giftTimer = 0;
let giftDialogueStep = 0;
let hammerSwingTimer = 0;
let npcPainTimer = 0;
let isNpcPainDialogueActive = false;
let npcPainCameFromHiddenDialogue = false;
let dialogueChangedDuringPain = false;
let attackCooldownSeconds = 0;
let isAttackHeld = false;
let testroomHitFlashCell = null;
let testroomHitFlashTimer = 0;

const position = { x: 0, y: 0 };
const target = { x: 0, y: 0 };
const npcPosition = { x: 0, y: 0 };
const npcTarget = { x: 0, y: 0 };
const npcWanderDestination = { x: 0, y: 0 };
const camera = { x: 0, y: 0 };
const cameraTarget = { x: 0, y: 0 };
const gameMetrics = { width: 0, height: 0 };
const dialogueBubbleMetrics = { width: 0, height: 0, left: 0, top: 0 };

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getBoxSize() {
  return gameMetrics.width * BOX_SIZE_RATIO;
}

function getMainTop() {
  return gameMetrics.height;
}

function getWorkroomCrateBounds() {
  const width = gameMetrics.width;
  const height = gameMetrics.height;
  const crateWidth = width * CRATE_WIDTH_RATIO;
  const crateHeight = width * CRATE_HEIGHT_RATIO;
  const left = width - width * CRATE_RIGHT_MARGIN_RATIO - crateWidth;
  const top = height - height * CRATE_BOTTOM_MARGIN_RATIO - crateHeight;

  return {
    minX: left,
    maxX: left + crateWidth,
    minY: top,
    maxY: top + crateHeight,
  };
}

function getTestroomPassageBounds() {
  const width = gameMetrics.width;
  const height = gameMetrics.height;
  const passageWidth = width * TESTROOM_PASSAGE_WIDTH_RATIO;
  const passageHeight = width * TESTROOM_PASSAGE_HEIGHT_RATIO;

  return {
    minX: 0,
    maxX: passageWidth,
    minY: getMainTop() + (height - passageHeight) / 2,
    maxY: getMainTop() + (height + passageHeight) / 2,
  };
}

function getMapHeight() {
  return gameMetrics.height * 2;
}

function getHorizontalBounds() {
  const halfSize = getBoxSize() / 2;

  return {
    minX: halfSize,
    maxX: Math.max(halfSize, gameMetrics.width - halfSize),
  };
}

function getWorldHorizontalBounds() {
  const halfSize = getBoxSize() / 2;

  return {
    minX: isTestroomRevealed
      ? -gameMetrics.width + halfSize
      : halfSize,
    maxX: Math.max(halfSize, gameMetrics.width - halfSize),
  };
}

function getMainRoomBounds() {
  const halfSize = getBoxSize() / 2;
  const horizontal = getHorizontalBounds();
  const mainTop = getMainTop();

  return {
    ...horizontal,
    minY: mainTop + halfSize,
    maxY: Math.max(mainTop + halfSize, getMapHeight() - halfSize),
  };
}

function getWorkroomBounds() {
  const halfSize = getBoxSize() / 2;
  const horizontal = getHorizontalBounds();

  return {
    ...horizontal,
    minY: halfSize,
    maxY: Math.max(halfSize, getMainTop() - halfSize),
  };
}

function getTestroomBounds() {
  const halfSize = getBoxSize() / 2;
  const mainTop = getMainTop();

  return {
    minX: -gameMetrics.width + halfSize,
    maxX: -halfSize,
    minY: mainTop + halfSize,
    maxY: Math.max(mainTop + halfSize, getMapHeight() - halfSize),
  };
}

function getTestroomGridLayout() {
  const centerMinX = Math.floor(
    (TESTROOM_GRID_COLUMNS - TESTROOM_CENTER_OPEN_COLUMNS) / 2,
  );
  const centerMinY = Math.floor(
    (TESTROOM_GRID_ROWS - TESTROOM_CENTER_OPEN_ROWS) / 2,
  );
  const pathMinY = Math.floor(
    (TESTROOM_GRID_ROWS - TESTROOM_PATH_ROWS) / 2,
  );

  return {
    cellSize: gameMetrics.width / TESTROOM_GRID_COLUMNS,
    center: {
      minX: centerMinX,
      maxX: centerMinX + TESTROOM_CENTER_OPEN_COLUMNS,
      minY: centerMinY,
      maxY: centerMinY + TESTROOM_CENTER_OPEN_ROWS,
    },
    path: {
      minX: centerMinX,
      maxX: TESTROOM_GRID_COLUMNS,
      minY: pathMinY,
      maxY: pathMinY + TESTROOM_PATH_ROWS,
    },
  };
}

function isTestroomGridCellOpen(column, row) {
  const { center, path } = getTestroomGridLayout();
  const isInCenter =
    column >= center.minX &&
    column < center.maxX &&
    row >= center.minY &&
    row < center.maxY;
  const isInPath =
    column >= path.minX &&
    column < path.maxX &&
    row >= path.minY &&
    row < path.maxY;

  return isInCenter || isInPath;
}

function getTestroomGridCellIndex(column, row) {
  return row * TESTROOM_GRID_COLUMNS + column;
}

function getTestroomGridCellLayer(column, row) {
  const { center } = getTestroomGridLayout();
  const horizontalDistance = Math.max(
    center.minX - column,
    column - center.maxX + 1,
    0,
  );
  const verticalDistance = Math.max(
    center.minY - row,
    row - center.maxY + 1,
    0,
  );

  return Math.max(horizontalDistance, verticalDistance);
}

function getTestroomGridCellMaxHealth(column, row) {
  const layer = getTestroomGridCellLayer(column, row);

  return layer > 0 ? 1n << BigInt(layer - 1) : 0n;
}

function getTestroomGridRegions(occupied) {
  const regions = [];
  let activeRegions = new Map();

  for (let row = 0; row <= TESTROOM_GRID_ROWS; row += 1) {
    const nextRegions = new Map();

    if (row < TESTROOM_GRID_ROWS) {
      let runStart = null;

      for (let column = 0; column <= TESTROOM_GRID_COLUMNS; column += 1) {
        const isInRegion =
          column < TESTROOM_GRID_COLUMNS &&
          Boolean(
            testroomGridCells[getTestroomGridCellIndex(column, row)],
          ) === occupied;

        if (isInRegion && runStart === null) {
          runStart = column;
        } else if (!isInRegion && runStart !== null) {
          const key = `${runStart}:${column}`;
          nextRegions.set(key, {
            minX: runStart,
            maxX: column,
            minY: row,
            maxY: row + 1,
          });
          runStart = null;
        }
      }
    }

    for (const [key, region] of activeRegions) {
      const continuedRegion = nextRegions.get(key);

      if (continuedRegion) {
        continuedRegion.minY = region.minY;
      } else {
        regions.push(region);
      }
    }

    activeRegions = nextRegions;
  }

  return regions;
}

function rebuildTestroomGridCollisionBounds() {
  const { cellSize } = getTestroomGridLayout();
  const roomLeft = -gameMetrics.width;
  const roomTop = getMainTop();

  testroomGridCollisionBounds = getTestroomGridRegions(true).map(
    (region) => ({
      minX: roomLeft + region.minX * cellSize,
      maxX: roomLeft + region.maxX * cellSize,
      minY: roomTop + region.minY * cellSize,
      maxY: roomTop + region.maxY * cellSize,
    }),
  );
}

function ensureTestroomGridInitialized() {
  if (isTestroomGridInitialized) {
    return;
  }

  for (let row = 0; row < TESTROOM_GRID_ROWS; row += 1) {
    for (let column = 0; column < TESTROOM_GRID_COLUMNS; column += 1) {
      const index = getTestroomGridCellIndex(column, row);
      const isOpen = isTestroomGridCellOpen(column, row);

      testroomGridCells[index] = isOpen ? 0 : 1;
      testroomGridHealth[index] = isOpen
        ? 0n
        : getTestroomGridCellMaxHealth(column, row);
    }
  }

  isTestroomGridInitialized = true;
  rebuildTestroomGridCollisionBounds();
}

function resetTestroomGrid() {
  testroomGridCells.fill(0);
  testroomGridHealth.fill(0n);
  isTestroomGridInitialized = false;
  testroomGridCollisionBounds = null;
  ensureTestroomGridInitialized();
}

function getTestroomGridCellHealth(column, row) {
  if (
    column < 0 ||
    column >= TESTROOM_GRID_COLUMNS ||
    row < 0 ||
    row >= TESTROOM_GRID_ROWS
  ) {
    return null;
  }

  ensureTestroomGridInitialized();
  return testroomGridHealth[getTestroomGridCellIndex(column, row)];
}

function getTestroomGridCellOpacity(column, row) {
  const currentHealth = getTestroomGridCellHealth(column, row);
  const maxHealth = getTestroomGridCellMaxHealth(column, row);

  if (currentHealth === null || currentHealth === 0n || maxHealth === 0n) {
    return 0;
  }

  return Number(currentHealth) / Number(maxHealth);
}

function damageTestroomGridCell(column, row) {
  if (
    column < 0 ||
    column >= TESTROOM_GRID_COLUMNS ||
    row < 0 ||
    row >= TESTROOM_GRID_ROWS
  ) {
    return false;
  }

  ensureTestroomGridInitialized();
  const index = getTestroomGridCellIndex(column, row);

  if (!testroomGridCells[index]) {
    return false;
  }

  const nextHealth = testroomGridHealth[index] - HAMMER_DAMAGE;

  if (nextHealth > 0n) {
    testroomGridHealth[index] = nextHealth;
    return true;
  }

  testroomGridCells[index] = 0;
  testroomGridHealth[index] = 0n;
  testroomGridCollisionBounds = null;
  return true;
}

function isTestroomGridCellOccupied(column, row) {
  if (
    column < 0 ||
    column >= TESTROOM_GRID_COLUMNS ||
    row < 0 ||
    row >= TESTROOM_GRID_ROWS
  ) {
    return false;
  }

  ensureTestroomGridInitialized();

  return Boolean(
    testroomGridCells[getTestroomGridCellIndex(column, row)],
  );
}

function setTestroomGridCellOccupied(column, row, occupied) {
  if (
    column < 0 ||
    column >= TESTROOM_GRID_COLUMNS ||
    row < 0 ||
    row >= TESTROOM_GRID_ROWS
  ) {
    return false;
  }

  ensureTestroomGridInitialized();
  const index = getTestroomGridCellIndex(column, row);
  const nextValue = occupied ? 1 : 0;

  if (testroomGridCells[index] === nextValue) {
    return false;
  }

  testroomGridCells[index] = nextValue;
  testroomGridHealth[index] = occupied
    ? getTestroomGridCellMaxHealth(column, row)
    : 0n;
  testroomGridCollisionBounds = null;
  return true;
}

function getTestroomGridObstacleBounds() {
  ensureTestroomGridInitialized();

  if (!testroomGridCollisionBounds) {
    rebuildTestroomGridCollisionBounds();
  }

  return testroomGridCollisionBounds;
}

function getDoorBounds() {
  const left = gameMetrics.width * DOOR_LEFT_RATIO;

  return {
    left,
    right: left + gameMetrics.width * DOOR_WIDTH_RATIO,
  };
}

function getDoorPassageBounds() {
  const door = getDoorBounds();
  const halfSize = getBoxSize() / 2;

  return {
    minX: door.left + halfSize,
    maxX: door.right - halfSize,
  };
}

function isInsideDoorX(x) {
  const door = getDoorBounds();
  return x >= door.left && x <= door.right;
}

function isInsideDoorPassageX(x) {
  const passage = getDoorPassageBounds();
  return x >= passage.minX && x <= passage.maxX;
}

function getTestroomCorridorBounds() {
  const corridorWidth = gameMetrics.width * TESTROOM_DOOR_WIDTH_RATIO;
  const corridorHeight = gameMetrics.width * TESTROOM_DOOR_HEIGHT_RATIO;
  const top = getMainTop() + (gameMetrics.height - corridorHeight) / 2;

  return {
    minX: -corridorWidth,
    maxX: gameMetrics.width * ROOM_BORDER_WIDTH_RATIO,
    minY: top,
    maxY: top + corridorHeight,
  };
}

function isInsideTestroomPassageY(y) {
  const corridor = getTestroomCorridorBounds();
  const halfSize = getBoxSize() / 2;

  return (
    y >= corridor.minY + halfSize &&
    y <= corridor.maxY - halfSize
  );
}

function getWalkableBoundsAt(x, y) {
  const horizontal = getHorizontalBounds();
  const halfSize = getBoxSize() / 2;
  const canUseDoor = isWorkroomRevealed && isInsideDoorPassageX(x);

  if (canUseDoor) {
    return {
      ...horizontal,
      minY: halfSize,
      maxY: Math.max(halfSize, getMapHeight() - halfSize),
    };
  }

  if (
    isTestroomRevealed &&
    y >= getMainTop() &&
    isInsideTestroomPassageY(y)
  ) {
    return {
      ...getWorldHorizontalBounds(),
      minY: getMainTop() + halfSize,
      maxY: Math.max(
        getMainTop() + halfSize,
        getMapHeight() - halfSize,
      ),
    };
  }

  const isInTestroom =
    isTestroomRevealed && x < 0 && y >= getMainTop();
  const roomBounds =
    y < getMainTop()
      ? getWorkroomBounds()
      : isInTestroom
        ? getTestroomBounds()
        : getMainRoomBounds();

  return roomBounds;
}

function clampPoint(point) {
  let bounds = getWalkableBoundsAt(point.x, point.y);
  point.x = clamp(point.x, bounds.minX, bounds.maxX);
  bounds = getWalkableBoundsAt(point.x, point.y);
  point.y = clamp(point.y, bounds.minY, bounds.maxY);
}

function getExpandedBoxBounds(center) {
  const gap = getBoxSize();

  return {
    minX: center.x - gap,
    maxX: center.x + gap,
    minY: center.y - gap,
    maxY: center.y + gap,
  };
}

function getExpandedObstacleBounds(bounds) {
  const halfSize = getBoxSize() / 2;

  return {
    minX: bounds.minX - halfSize,
    maxX: bounds.maxX + halfSize,
    minY: bounds.minY - halfSize,
    maxY: bounds.maxY + halfSize,
  };
}

function getSettingsBounds() {
  const width = gameMetrics.width * SETTINGS_WIDTH_RATIO;
  const height = gameMetrics.width * SETTINGS_HEIGHT_RATIO;
  const left =
    gameMetrics.width * SETTINGS_CENTER_X_RATIO - width / 2;
  const top =
    getMainTop() + gameMetrics.width * SETTINGS_TOP_OFFSET_RATIO;

  return {
    minX: left,
    maxX: left + width,
    minY: top,
    maxY: top + height,
  };
}

function getStaticCollisionBounds() {
  const obstacles = [];

  if (isSettingsRevealed) {
    obstacles.push(getExpandedObstacleBounds(getSettingsBounds()));
  }

  if (isWorkroomRevealed) {
    if (!workroomCrate.hidden) {
      obstacles.push(getExpandedObstacleBounds(getWorkroomCrateBounds()));
    }
  }

  if (isTestroomRevealed) {
    for (const bounds of getTestroomGridObstacleBounds()) {
      obstacles.push(getExpandedObstacleBounds(bounds));
    }
  }

  return obstacles;
}

function renderWorld() {
  world.style.transform = `translate(${-camera.x}px, ${-camera.y}px)`;
}

function getCameraPosition(area) {
  if (area === "workroom") {
    return { x: 0, y: 0 };
  }

  if (area === "testroom") {
    return { x: -gameMetrics.width, y: getMainTop() };
  }

  return { x: 0, y: getMainTop() };
}

function setCameraArea(area) {
  if (cameraArea === area) {
    return;
  }

  cameraArea = area;
  const nextTarget = getCameraPosition(area);
  cameraTarget.x = nextTarget.x;
  cameraTarget.y = nextTarget.y;
}

function snapCameraToArea(area) {
  cameraArea = area;
  const nextPosition = getCameraPosition(area);
  camera.x = nextPosition.x;
  camera.y = nextPosition.y;
  cameraTarget.x = nextPosition.x;
  cameraTarget.y = nextPosition.y;
  renderWorld();
}

function updateCameraAreaFromPlayer() {
  const nextArea =
    isWorkroomRevealed && position.y < getMainTop()
      ? "workroom"
      : isTestroomRevealed && position.x < 0
        ? "testroom"
        : "main";
  setCameraArea(nextArea);
}

function updateCamera(deltaSeconds) {
  const blend = 1 - Math.exp(-CAMERA_LERP_PER_SECOND * deltaSeconds);
  camera.x += (cameraTarget.x - camera.x) * blend;
  camera.y += (cameraTarget.y - camera.y) * blend;

  if (
    Math.abs(cameraTarget.x - camera.x) < 0.01 &&
    Math.abs(cameraTarget.y - camera.y) < 0.01
  ) {
    camera.x = cameraTarget.x;
    camera.y = cameraTarget.y;
  }

  renderWorld();
}

function updateWorldLayout() {
  const { width, height } = gameMetrics;
  const door = getDoorBounds();
  const doorWidth = width * DOOR_WIDTH_RATIO;
  const doorHeight = width * DOOR_HEIGHT_RATIO;
  const settingsWidth = width * SETTINGS_WIDTH_RATIO;
  const settingsHeight = width * SETTINGS_HEIGHT_RATIO;
  const mainTop = height;

  world.style.width = `${width}px`;
  world.style.height = `${getMapHeight()}px`;

  mainRoom.style.left = "0";
  mainRoom.style.top = `${mainTop}px`;
  mainRoom.style.width = `${width}px`;
  mainRoom.style.height = `${height}px`;

  workroom.style.left = "0";
  workroom.style.top = "0";
  workroom.style.width = `${width}px`;
  workroom.style.height = `${height}px`;

  testroom.style.left = `${-width}px`;
  testroom.style.top = `${mainTop}px`;
  testroom.style.width = `${width}px`;
  testroom.style.height = `${height}px`;

  workroomCorridor.style.left = `${door.left}px`;
  workroomCorridor.style.top = `${mainTop - doorHeight / 2}px`;
  workroomCorridor.style.width = `${doorWidth}px`;
  workroomCorridor.style.height = `${doorHeight}px`;

  const testroomCorridorBounds = getTestroomCorridorBounds();

  testroomCorridor.style.left = `${testroomCorridorBounds.minX}px`;
  testroomCorridor.style.top = `${testroomCorridorBounds.minY}px`;
  testroomCorridor.style.width = `${
    testroomCorridorBounds.maxX - testroomCorridorBounds.minX
  }px`;
  testroomCorridor.style.height = `${
    testroomCorridorBounds.maxY - testroomCorridorBounds.minY
  }px`;

  workroomPassage.style.left = `${door.left}px`;
  workroomPassage.style.top = `${
    mainTop + width * ROOM_BORDER_WIDTH_RATIO
  }px`;
  workroomPassage.style.width = `${doorWidth}px`;
  workroomPassage.style.height = `${width * PASSAGE_HEIGHT_RATIO}px`;

  const testroomPassageBounds = getTestroomPassageBounds();

  testroomPassage.style.left = `${testroomPassageBounds.minX}px`;
  testroomPassage.style.top = `${testroomPassageBounds.minY}px`;
  testroomPassage.style.width = `${
    testroomPassageBounds.maxX - testroomPassageBounds.minX
  }px`;
  testroomPassage.style.height = `${
    testroomPassageBounds.maxY - testroomPassageBounds.minY
  }px`;

  const settingsBounds = getSettingsBounds();

  settingsButton.style.left = `${settingsBounds.minX}px`;
  settingsButton.style.top = `${settingsBounds.minY}px`;
  settingsButton.style.width = `${settingsWidth}px`;
  settingsButton.style.height = `${settingsHeight}px`;

  const crateBounds = getWorkroomCrateBounds();

  workroomCrate.style.left = `${crateBounds.minX}px`;
  workroomCrate.style.top = `${crateBounds.minY}px`;
  workroomCrate.style.width = `${crateBounds.maxX - crateBounds.minX}px`;
  workroomCrate.style.height = `${crateBounds.maxY - crateBounds.minY}px`;
}

function drawTestroomGrid() {
  if (gameMetrics.width === 0 || gameMetrics.height === 0) {
    return;
  }

  ensureTestroomGridInitialized();

  const width = gameMetrics.width;
  const height = gameMetrics.height;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const canvasWidth = Math.max(1, Math.round(width * pixelRatio));
  const canvasHeight = Math.max(1, Math.round(height * pixelRatio));
  const { cellSize } = getTestroomGridLayout();

  if (
    testroomGrid.width !== canvasWidth ||
    testroomGrid.height !== canvasHeight
  ) {
    testroomGrid.width = canvasWidth;
    testroomGrid.height = canvasHeight;
  }

  testroomGridContext.setTransform(
    pixelRatio,
    0,
    0,
    pixelRatio,
    0,
    0,
  );
  testroomGridContext.clearRect(0, 0, width, height);

  testroomGridContext.fillStyle = "#d58b52";

  for (let row = 0; row < TESTROOM_GRID_ROWS; row += 1) {
    for (let column = 0; column < TESTROOM_GRID_COLUMNS; column += 1) {
      const opacity = getTestroomGridCellOpacity(column, row);

      if (opacity === 0) {
        continue;
      }

      testroomGridContext.globalAlpha = opacity;
      testroomGridContext.fillRect(
        column * cellSize,
        row * cellSize,
        cellSize,
        cellSize,
      );
    }
  }

  testroomGridContext.globalAlpha = 1;

  const lineWidth = Math.max(0.35, cellSize * 0.16);
  const isCellFilled = (column, row) =>
    column >= 0 &&
    column < TESTROOM_GRID_COLUMNS &&
    row >= 0 &&
    row < TESTROOM_GRID_ROWS &&
    Boolean(
      testroomGridCells[getTestroomGridCellIndex(column, row)],
    );

  testroomGridContext.beginPath();
  testroomGridContext.lineWidth = lineWidth;
  testroomGridContext.strokeStyle = "rgba(102, 57, 32, 0.58)";

  for (let column = 0; column <= TESTROOM_GRID_COLUMNS; column += 1) {
    let runStart = null;

    for (let row = 0; row <= TESTROOM_GRID_ROWS; row += 1) {
      const hasLine =
        row < TESTROOM_GRID_ROWS &&
        (isCellFilled(column - 1, row) || isCellFilled(column, row));

      if (hasLine && runStart === null) {
        runStart = row;
      } else if (!hasLine && runStart !== null) {
        const x = column * cellSize;

        testroomGridContext.moveTo(x, runStart * cellSize);
        testroomGridContext.lineTo(x, row * cellSize);
        runStart = null;
      }
    }
  }

  for (let row = 0; row <= TESTROOM_GRID_ROWS; row += 1) {
    let runStart = null;

    for (let column = 0; column <= TESTROOM_GRID_COLUMNS; column += 1) {
      const hasLine =
        column < TESTROOM_GRID_COLUMNS &&
        (isCellFilled(column, row - 1) || isCellFilled(column, row));

      if (hasLine && runStart === null) {
        runStart = column;
      } else if (!hasLine && runStart !== null) {
        const y = row * cellSize;

        testroomGridContext.moveTo(runStart * cellSize, y);
        testroomGridContext.lineTo(column * cellSize, y);
        runStart = null;
      }
    }
  }

  testroomGridContext.stroke();

  if (testroomHitFlashCell) {
    testroomGridContext.fillStyle = "#fff4dc";
    testroomGridContext.fillRect(
      testroomHitFlashCell.column * cellSize,
      testroomHitFlashCell.row * cellSize,
      cellSize,
      cellSize,
    );
  }
}

function flashTestroomSquare(column, row) {
  window.clearTimeout(testroomHitFlashTimer);
  testroomHitFlashCell = { column, row };
  drawTestroomGrid();
  testroomHitFlashTimer = window.setTimeout(() => {
    testroomHitFlashCell = null;
    testroomHitFlashTimer = 0;
    drawTestroomGrid();
  }, TESTROOM_SQUARE_HIT_FLASH_MS);
}

function measureGame() {
  const rect = mainScreen.getBoundingClientRect();
  gameMetrics.width = rect.width;
  gameMetrics.height = rect.height;
  testroomGridCollisionBounds = null;
  updateWorldLayout();
  drawTestroomGrid();
}

function renderPlayer() {
  player.style.left = `${position.x}px`;
  player.style.top = `${position.y}px`;
}

function renderNpc() {
  firstNpc.style.left = `${npcPosition.x}px`;
  firstNpc.style.top = `${npcPosition.y}px`;

  if (!npcDialogue.hidden) {
    renderDialogueBubble();
  }
}

function renderHammer() {
  if (hammer.hidden || !hammerOwner) {
    return;
  }

  const ownerPosition = hammerOwner === "npc" ? npcPosition : position;
  hammer.style.left = `${ownerPosition.x}px`;
  hammer.style.top = `${ownerPosition.y}px`;
}

function setHammerOwner(owner) {
  hammerOwner = owner;
  hammer.hidden = !owner;

  if (owner) {
    renderHammer();
  } else {
    isAttackHeld = false;
    attackCooldownSeconds = 0;
  }
}

function findClosestTestroomSquareTarget(attackRange) {
  if (!isTestroomRevealed) {
    return null;
  }

  const { cellSize } = getTestroomGridLayout();
  const roomLeft = -gameMetrics.width;
  const roomTop = getMainTop();
  const attackRangeCells = attackRange / cellSize;
  const playerColumn = (position.x - roomLeft) / cellSize;
  const playerRow = (position.y - roomTop) / cellSize;
  const minColumn = clamp(
    Math.floor(playerColumn - attackRangeCells),
    0,
    TESTROOM_GRID_COLUMNS - 1,
  );
  const maxColumn = clamp(
    Math.ceil(playerColumn + attackRangeCells),
    0,
    TESTROOM_GRID_COLUMNS - 1,
  );
  const minRow = clamp(
    Math.floor(playerRow - attackRangeCells),
    0,
    TESTROOM_GRID_ROWS - 1,
  );
  const maxRow = clamp(
    Math.ceil(playerRow + attackRangeCells),
    0,
    TESTROOM_GRID_ROWS - 1,
  );
  let closestTarget = null;

  for (let row = minRow; row <= maxRow; row += 1) {
    for (let column = minColumn; column <= maxColumn; column += 1) {
      if (!isTestroomGridCellOccupied(column, row)) {
        continue;
      }

      const squareCenterX = roomLeft + (column + 0.5) * cellSize;
      const squareCenterY = roomTop + (row + 0.5) * cellSize;
      const distance = Math.hypot(
        squareCenterX - position.x,
        squareCenterY - position.y,
      );

      if (
        distance <= attackRange &&
        (!closestTarget || distance < closestTarget.distance)
      ) {
        const halfCellSize = cellSize / 2;

        closestTarget = {
          id: "testroom-square",
          column,
          row,
          distance,
          minX: squareCenterX - halfCellSize,
          maxX: squareCenterX + halfCellSize,
          minY: squareCenterY - halfCellSize,
          maxY: squareCenterY + halfCellSize,
        };
      }
    }
  }

  return closestTarget;
}

function findClosestHammerTarget() {
  const attackRange = getBoxSize() * HAMMER_ATTACK_RANGE_BOXES;
  let closestTarget = null;

  if (!firstNpc.hidden) {
    const npcDistance = Math.hypot(
      npcPosition.x - position.x,
      npcPosition.y - position.y,
    );

    if (npcDistance <= attackRange) {
      const halfSize = getBoxSize() / 2;

      closestTarget = {
        id: "first-npc",
        distance: npcDistance,
        minX: npcPosition.x - halfSize,
        maxX: npcPosition.x + halfSize,
        minY: npcPosition.y - halfSize,
        maxY: npcPosition.y + halfSize,
      };
    }
  }

  const squareTarget = findClosestTestroomSquareTarget(attackRange);

  if (
    squareTarget &&
    (!closestTarget || squareTarget.distance < closestTarget.distance)
  ) {
    return squareTarget;
  }

  return closestTarget;
}

function playHammerSwing() {
  window.clearTimeout(hammerSwingTimer);
  hammer.classList.remove("is-attacking");
  void hammer.offsetWidth;
  hammer.classList.add("is-attacking");
  hammerSwingTimer = window.setTimeout(() => {
    hammer.classList.remove("is-attacking");
    hammerSwingTimer = 0;
  }, HAMMER_SWING_DURATION_MS);
}

function renderTargetHighlight() {
  const target =
    hasStarted && hammerOwner === "player"
      ? findClosestHammerTarget()
      : null;

  if (!target) {
    targetHighlight.hidden = true;
    return;
  }

  targetHighlight.style.left = `${target.minX}px`;
  targetHighlight.style.top = `${target.minY}px`;
  targetHighlight.style.width = `${target.maxX - target.minX}px`;
  targetHighlight.style.height = `${target.maxY - target.minY}px`;
  targetHighlight.hidden = false;
}

function showNpcPainDialogue() {
  window.clearTimeout(npcPainTimer);

  if (!isNpcPainDialogueActive) {
    npcPainCameFromHiddenDialogue = npcDialogue.hidden;
    dialogueChangedDuringPain = false;
    isNpcPainDialogueActive = true;
  }

  npcDialogue.hidden = false;
  npcDialogueMessage.textContent = NPC_PAIN_LINES[0];
  measureDialogueBubble();
  renderDialogueBubble();
  npcPainTimer = window.setTimeout(
    restoreDialogueAfterPain,
    NPC_PAIN_DURATION_MS,
  );
}

function performHammerAttack() {
  if (!hasStarted || hammerOwner !== "player") {
    return;
  }

  attackCooldownSeconds = HAMMER_ATTACK_INTERVAL_MS / 1000;
  playHammerSwing();

  const target = findClosestHammerTarget();

  if (target?.id === "first-npc") {
    showNpcPainDialogue();
  } else if (target?.id === "testroom-square") {
    if (damageTestroomGridCell(target.column, target.row)) {
      flashTestroomSquare(target.column, target.row);
    }
  }
}

function updateHammerAttack(deltaSeconds) {
  attackCooldownSeconds = Math.max(
    0,
    attackCooldownSeconds - deltaSeconds,
  );

  if (
    isAttackHeld &&
    hammerOwner === "player" &&
    attackCooldownSeconds === 0
  ) {
    performHammerAttack();
  }
}

function clearGiftTimer() {
  window.clearTimeout(giftTimer);
  giftTimer = 0;
}

function scheduleGift(delay, callback) {
  clearGiftTimer();
  giftTimer = window.setTimeout(() => {
    giftTimer = 0;

    if (!hasStarted) {
      return;
    }

    callback();
  }, delay);
}

function renderMoveTarget() {
  moveTarget.style.left = `${target.x}px`;
  moveTarget.style.top = `${target.y}px`;
}

function showMoveTarget() {
  renderMoveTarget();
  moveTarget.hidden = false;
}

function hideMoveTarget() {
  moveTarget.hidden = true;
}

function placePlayerAtStart() {
  const halfSize = getBoxSize() / 2;

  position.x = gameMetrics.width / 2;
  position.y = getMainTop() + halfSize;
  target.x = position.x;
  target.y = position.y;
  hideMoveTarget();
  renderPlayer();
}

function setTargetFromPointer(clientX, clientY) {
  const rect = mainScreen.getBoundingClientRect();
  const worldX = clientX - rect.left + camera.x;
  const worldY = clientY - rect.top + camera.y;
  const halfSize = getBoxSize() / 2;
  const mainTop = getMainTop();
  const doorPassage = getDoorPassageBounds();
  const testroomPassage = getTestroomPassageBounds();
  const pointerTolerance =
    gameMetrics.width * DOOR_POINTER_TOLERANCE_RATIO;

  if (isWorkroomRevealed && isInsideDoorPassageX(worldX)) {
    if (cameraArea === "main" && worldY <= mainTop + pointerTolerance) {
      target.x = clamp(worldX, doorPassage.minX, doorPassage.maxX);
      target.y = mainTop - halfSize;
      showMoveTarget();
      return;
    }

    if (
      cameraArea === "workroom" &&
      worldY >= mainTop - pointerTolerance
    ) {
      target.x = clamp(worldX, doorPassage.minX, doorPassage.maxX);
      target.y = mainTop + halfSize;
      showMoveTarget();
      return;
    }
  }

  if (
    isTestroomRevealed &&
    worldX >= -pointerTolerance &&
    worldX <= testroomPassage.maxX + pointerTolerance &&
    worldY >= testroomPassage.minY - pointerTolerance &&
    worldY <= testroomPassage.maxY + pointerTolerance
  ) {
    const playerIsInTestroom = position.x < 0;

    target.x = playerIsInTestroom ? halfSize : -halfSize;
    target.y = (testroomPassage.minY + testroomPassage.maxY) / 2;
    showMoveTarget();
    return;
  }

  target.x = clamp(
    worldX,
    getWorldHorizontalBounds().minX,
    getWorldHorizontalBounds().maxX,
  );
  target.y = worldY;

  const playerIsInWorkroom = position.y < mainTop;
  const targetIsInWorkroom = target.y < mainTop;

  if (
    !isInsideDoorX(target.x) &&
    playerIsInWorkroom !== targetIsInWorkroom
  ) {
    target.y = playerIsInWorkroom ? mainTop - halfSize : mainTop + halfSize;
  }

  clampPoint(target);

  const distance = Math.hypot(target.x - position.x, target.y - position.y);

  if (distance === 0) {
    hideMoveTarget();
  } else {
    showMoveTarget();
  }
}

function getNpcCollisionBounds() {
  if (firstNpc.hidden) {
    return null;
  }

  return getExpandedBoxBounds(npcPosition);
}

function getPlayerCollisionBounds() {
  return getExpandedBoxBounds(position);
}

function moveAlongAxis(point, axis, delta, obstacleBounds, roomBounds) {
  const isX = axis === "x";
  const otherAxis = isX ? "y" : "x";
  const nextValue = point[axis] + delta;
  const obstacles = Array.isArray(obstacleBounds)
    ? obstacleBounds
    : obstacleBounds
      ? [obstacleBounds]
      : [];
  let blockedValue = null;

  for (const obstacleBoundsItem of obstacles) {
    const obstacleMin =
      obstacleBoundsItem[isX ? "minX" : "minY"];
    const obstacleMax =
      obstacleBoundsItem[isX ? "maxX" : "maxY"];
    const otherObstacleMin =
      obstacleBoundsItem[isX ? "minY" : "minX"];
    const otherObstacleMax =
      obstacleBoundsItem[isX ? "maxY" : "maxX"];
    const overlapsOtherAxis =
      point[otherAxis] > otherObstacleMin &&
      point[otherAxis] < otherObstacleMax;

    if (overlapsOtherAxis) {
      if (
        delta > 0 &&
        point[axis] <= obstacleMin &&
        nextValue >= obstacleMin
      ) {
        blockedValue =
          blockedValue === null
            ? obstacleMin
            : Math.min(blockedValue, obstacleMin);
      }

      if (
        delta < 0 &&
        point[axis] >= obstacleMax &&
        nextValue <= obstacleMax
      ) {
        blockedValue =
          blockedValue === null
            ? obstacleMax
            : Math.max(blockedValue, obstacleMax);
      }
    }
  }

  if (blockedValue !== null) {
    point[axis] = blockedValue;
    return;
  }

  point[axis] = clamp(
    nextValue,
    roomBounds[isX ? "minX" : "minY"],
    roomBounds[isX ? "maxX" : "maxY"],
  );
}

function moveBoxToward(
  point,
  destination,
  obstacleBounds,
  roomBounds,
  deltaSeconds,
  speedMultiplier = 1,
) {
  const deltaX = destination.x - point.x;
  const deltaY = destination.y - point.y;
  const distance = Math.hypot(deltaX, deltaY);

  if (distance === 0) {
    return { arrived: true, movedDistance: 0, travelDistance: 0 };
  }

  const travelDistance = Math.min(
    gameMetrics.width *
      MOVE_SPEED_PER_GAME_WIDTH *
      speedMultiplier *
      deltaSeconds,
    distance,
  );
  const stepX = (deltaX / distance) * travelDistance;
  const stepY = (deltaY / distance) * travelDistance;
  const previousX = point.x;
  const previousY = point.y;

  moveAlongAxis(point, "x", stepX, obstacleBounds, roomBounds);
  moveAlongAxis(point, "y", stepY, obstacleBounds, roomBounds);

  return {
    arrived: Math.hypot(destination.x - point.x, destination.y - point.y) < 0.01,
    movedDistance: Math.hypot(point.x - previousX, point.y - previousY),
    travelDistance,
  };
}

function movePlayer(deltaSeconds) {
  const npcBounds = getNpcCollisionBounds();
  const collisionBounds = [
    ...(npcBounds ? [npcBounds] : []),
    ...getStaticCollisionBounds(),
  ];
  const walkableBounds = getWalkableBoundsAt(position.x, position.y);
  const result = moveBoxToward(
    position,
    target,
    collisionBounds,
    walkableBounds,
    deltaSeconds,
  );

  if (result.arrived) {
    hideMoveTarget();
  }

  updateCameraAreaFromPlayer();
  renderPlayer();
}

function getNpcArea() {
  return npcPosition.y < getMainTop() ? "workroom" : "main";
}

function getDoorWaypointForArea(area) {
  const door = getDoorBounds();
  const halfSize = getBoxSize() / 2;

  return {
    x: (door.left + door.right) / 2,
    y:
      area === "workroom"
        ? getMainTop() - halfSize
        : getMainTop() + halfSize,
  };
}

function isPointClearOfStaticObstacles(point) {
  return getStaticCollisionBounds().every(
    (bounds) =>
      point.x <= bounds.minX ||
      point.x >= bounds.maxX ||
      point.y <= bounds.minY ||
      point.y >= bounds.maxY,
  );
}

function chooseRandomNpcPoint(area) {
  const roomBounds =
    area === "workroom" ? getWorkroomBounds() : getMainRoomBounds();
  const boxSize = getBoxSize();

  for (let attempt = 0; attempt < 24; attempt += 1) {
    const nextTarget = {
      x:
        roomBounds.minX +
        Math.random() * (roomBounds.maxX - roomBounds.minX),
      y:
        roomBounds.minY +
        Math.random() * (roomBounds.maxY - roomBounds.minY),
    };
    const isClearOfPlayer =
      Math.abs(nextTarget.x - position.x) >= boxSize ||
      Math.abs(nextTarget.y - position.y) >= boxSize;
    const isFarEnough =
      Math.hypot(
        nextTarget.x - npcPosition.x,
        nextTarget.y - npcPosition.y,
      ) >=
      boxSize / 2;

    if (
      isClearOfPlayer &&
      isFarEnough &&
      isPointClearOfStaticObstacles(nextTarget)
    ) {
      return nextTarget;
    }
  }

  return {
    x: (roomBounds.minX + roomBounds.maxX) / 2,
    y: (roomBounds.minY + roomBounds.maxY) / 2,
  };
}

function chooseNpcTarget() {
  const targetArea =
    npcWanderBothRooms && Math.random() < 0.5 ? "workroom" : "main";
  const nextTarget = chooseRandomNpcPoint(targetArea);
  const needsDoorRoute =
    npcWanderBothRooms && getNpcArea() !== targetArea;

  npcWanderDestination.x = nextTarget.x;
  npcWanderDestination.y = nextTarget.y;
  npcWanderDoorPhase = needsDoorRoute;

  const routeTarget = needsDoorRoute
    ? getDoorWaypointForArea(targetArea)
    : nextTarget;

  npcTarget.x = routeTarget.x;
  npcTarget.y = routeTarget.y;
}

function placeNpcAtStart() {
  const halfSize = getBoxSize() / 2;

  npcPosition.x = gameMetrics.width * 0.75;
  npcPosition.y = getMainTop() + halfSize;
  npcBlockedSeconds = 0;
  chooseNpcTarget();
  renderNpc();
}

function pushPlayerAwayFromNpc() {
  const boxSize = getBoxSize();
  const deltaX = position.x - npcPosition.x;
  const deltaY = position.y - npcPosition.y;
  const overlapX = boxSize - Math.abs(deltaX);
  const overlapY = boxSize - Math.abs(deltaY);

  if (overlapX <= 0 || overlapY <= 0) {
    return;
  }

  const npcMoveX = npcTarget.x - npcPosition.x;
  const npcMoveY = npcTarget.y - npcPosition.y;
  const resolveOnX =
    overlapX < overlapY ||
    (Math.abs(overlapX - overlapY) < 0.01 &&
      Math.abs(npcMoveX) >= Math.abs(npcMoveY));

  if (resolveOnX) {
    const direction = Math.sign(deltaX) || Math.sign(npcMoveX) || 1;
    position.x += direction * (overlapX + 0.01);
  } else {
    const direction = Math.sign(deltaY) || Math.sign(npcMoveY) || 1;
    position.y += direction * (overlapY + 0.01);
  }

  clampPoint(position);
  renderPlayer();
}

function setNpcScriptDestination(xRatio) {
  npcTarget.x = gameMetrics.width * xRatio;
  npcTarget.y = getMainTop() + gameMetrics.width * SCRIPT_Y_OFFSET_RATIO;
}

function beginNpcFinale() {
  if (
    dialogueMode !== "normal" ||
    npcBehavior !== "random" ||
    dialogueStep !== DIALOGUE_LINES.length - 1
  ) {
    return;
  }

  window.clearTimeout(finalDialogueTimer);
  finalDialogueTimer = 0;
  npcDialogue.hidden = true;
  npcBehavior = "moving-to-settings";
  npcBlockedSeconds = 0;
  setNpcScriptDestination(SCRIPT_RIGHT_X_RATIO);
}

function scheduleNpcFinale() {
  if (
    dialogueMode !== "normal" ||
    npcBehavior !== "random" ||
    dialogueStep !== DIALOGUE_LINES.length - 1
  ) {
    return;
  }

  window.clearTimeout(finalDialogueTimer);
  finalDialogueTimer = window.setTimeout(() => {
    if (
      !hasStarted ||
      npcDialogue.hidden ||
      dialogueMode !== "normal" ||
      dialogueStep !== DIALOGUE_LINES.length - 1
    ) {
      return;
    }

    beginNpcFinale();
  }, 1000);
}

function getCrateApproachTarget() {
  const crateBounds = getWorkroomCrateBounds();

  return {
    x:
      crateBounds.minX -
      getBoxSize() / 2 -
      gameMetrics.width * CRATE_APPROACH_GAP_RATIO,
    y: (crateBounds.minY + crateBounds.maxY) / 2,
  };
}

function beginGiftSequence() {
  clearGiftTimer();
  hasGiftSequenceStarted = true;
  isGiftSequenceComplete = false;
  npcBehavior = "gift-to-crate";
  npcBlockedSeconds = 0;
  npcDialogue.hidden = true;
  dialogueMode = "gift";
  npcWanderDoorPhase = false;
  giftDialogueStep = 0;

  const approachTarget = getCrateApproachTarget();
  npcTarget.x = approachTarget.x;
  npcTarget.y = approachTarget.y;
}

function maybeStartGiftSequence() {
  if (
    !isWorkroomRevealed ||
    hasGiftSequenceStarted ||
    npcBehavior !== "idle" ||
    position.y >= getMainTop()
  ) {
    return;
  }

  beginGiftSequence();
}

function arriveAtGiftCrate() {
  npcBehavior = "gift-at-crate";
  npcBlockedSeconds = 0;

  scheduleGift(GIFT_PHASE_DELAY_MS, () => {
    if (npcBehavior !== "gift-at-crate") {
      return;
    }

    setHammerOwner("npc");
    npcBehavior = "gift-hammer-visible";

    scheduleGift(GIFT_PHASE_DELAY_MS, () => {
      if (npcBehavior !== "gift-hammer-visible") {
        return;
      }

      npcBehavior = "gift-following-player";
      npcBlockedSeconds = 0;
    });
  });
}

function getTestroomWaitTarget() {
  const horizontal = getHorizontalBounds();

  return {
    x: horizontal.minX,
    y: getMainTop() + gameMetrics.height / 2,
  };
}

function beginTestroomPassageWalk() {
  if (npcBehavior !== "testroom-announcement") {
    return;
  }

  clearGiftTimer();
  npcDialogue.hidden = true;
  dialogueMode = "normal";
  isGiftSequenceComplete = true;
  npcBehavior = "moving-to-testroom-passage";
  npcBlockedSeconds = 0;

  const waitTarget = getTestroomWaitTarget();

  if (getNpcArea() === "main") {
    npcTestroomDoorPhase = false;
    npcTarget.x = waitTarget.x;
    npcTarget.y = waitTarget.y;
    return;
  }

  npcTestroomDoorPhase = true;
  const doorWaypoint = getDoorWaypointForArea("main");
  npcTarget.x = doorWaypoint.x;
  npcTarget.y = doorWaypoint.y;
}

function openTestroomPassage() {
  isTestroomRevealed = true;
  testroom.hidden = false;
  testroomCorridor.hidden = false;
  testroomPassage.hidden = false;
  npcTestroomDoorPhase = false;
  npcWanderBothRooms = true;
  npcBehavior = "random";
  npcBlockedSeconds = 0;
  npcWanderDoorPhase = false;
  chooseNpcTarget();
}

function showTestroomAnnouncement() {
  if (npcBehavior !== "gift-follow-up") {
    return;
  }

  npcBehavior = "testroom-announcement";
  npcDialogue.hidden = false;
  showDialogueLine(TESTROOM_ANNOUNCEMENT_LINES[0]);
  scheduleGift(TESTROOM_ANNOUNCEMENT_DELAY_MS, beginTestroomPassageWalk);
}

function showGiftSecondLine() {
  if (npcBehavior !== "gift-transferred") {
    return;
  }

  npcDialogue.hidden = false;
  showDialogueLine(GIFT_SECOND_LINES[0]);
  npcBehavior = "gift-second-line";
  scheduleGift(GIFT_SECOND_LINE_READ_MS, beginGiftFollowUpDialogue);
}

function beginGiftFollowUpDialogue() {
  if (npcBehavior !== "gift-second-line") {
    return;
  }

  giftDialogueStep = 0;
  npcBehavior = "gift-follow-up";
  npcDialogue.hidden = false;
  showDialogueLine(GIFT_FOLLOW_UP_LINES[giftDialogueStep]);
}

function transferHammerToPlayer() {
  if (npcBehavior !== "gift-offering") {
    return;
  }

  setHammerOwner("player");
  npcBehavior = "gift-transferred";
  scheduleGift(GIFT_PHASE_DELAY_MS, showGiftSecondLine);
}

function startGiftOffering() {
  if (npcBehavior !== "gift-following-player") {
    return;
  }

  npcBehavior = "gift-offering";
  npcDialogue.hidden = false;
  showDialogueLine(GIFT_OFFERING_LINES[0]);
  scheduleGift(GIFT_PHASE_DELAY_MS, transferHammerToPlayer);
}

function finishNpcScriptStep() {
  if (npcBehavior === "moving-to-settings") {
    isSettingsRevealed = true;
    settingsButton.hidden = false;
    npcBehavior = "moving-to-workroom";
    npcBlockedSeconds = 0;
    setNpcScriptDestination(SCRIPT_LEFT_X_RATIO);
    return;
  }

  if (npcBehavior === "moving-to-workroom") {
    isWorkroomRevealed = true;
    workroom.hidden = false;
    workroomCorridor.hidden = false;
    workroomPassage.hidden = false;
    workroomCrate.hidden = false;
    dialogueMode = "invite";
    npcDialogue.hidden = false;
    showDialogueLine(WORKROOM_INVITE_LINES[0]);
    npcBehavior = "entering-workroom";
    npcBlockedSeconds = 0;
    const door = getDoorBounds();
    npcTarget.x = (door.left + door.right) / 2;
    npcTarget.y =
      getMainTop() - gameMetrics.width * WORKROOM_ENTRY_Y_OFFSET_RATIO;
    return;
  }

  if (npcBehavior === "entering-workroom") {
    npcBehavior = "settling-in-workroom";
    npcBlockedSeconds = 0;
    npcTarget.x += gameMetrics.width * WORKROOM_SETTLE_RIGHT_OFFSET_RATIO;
    return;
  }

  if (npcBehavior === "settling-in-workroom") {
    npcBehavior = "idle";
    npcBlockedSeconds = 0;
  }
}

function moveNpcAlongScript(deltaSeconds) {
  const travelBounds = getWalkableBoundsAt(npcPosition.x, npcPosition.y);
  const collisionBounds =
    npcBehavior === "gift-to-crate"
      ? [getExpandedObstacleBounds(getWorkroomCrateBounds())]
      : null;
  const result = moveBoxToward(
    npcPosition,
    npcTarget,
    collisionBounds,
    travelBounds,
    deltaSeconds,
  );

  pushPlayerAwayFromNpc();

  if (result.arrived) {
    if (npcBehavior === "moving-to-testroom-passage") {
      if (npcTestroomDoorPhase) {
        npcTestroomDoorPhase = false;
        const waitTarget = getTestroomWaitTarget();
        npcTarget.x = waitTarget.x;
        npcTarget.y = waitTarget.y;
      } else {
        openTestroomPassage();
      }
    } else if (npcBehavior === "gift-to-crate") {
      arriveAtGiftCrate();
    } else {
      finishNpcScriptStep();
    }
  }

  renderNpc();
}

function moveNpcFollowingPlayer(deltaSeconds) {
  const npcArea = getNpcArea();
  const playerArea =
    position.y < getMainTop() ? "workroom" : "main";
  const closeDistance = getBoxSize() * GIFT_CLOSE_DISTANCE_BOXES;
  const distanceToPlayer = Math.hypot(
    position.x - npcPosition.x,
    position.y - npcPosition.y,
  );

  if (npcArea === playerArea && distanceToPlayer <= closeDistance) {
    startGiftOffering();
    renderNpc();
    return;
  }

  const followTarget =
    npcArea === playerArea ? position : getDoorWaypointForArea(playerArea);

  moveBoxToward(
    npcPosition,
    followTarget,
    getStaticCollisionBounds(),
    getWalkableBoundsAt(npcPosition.x, npcPosition.y),
    deltaSeconds,
    1,
  );
  pushPlayerAwayFromNpc();
  renderNpc();
  renderHammer();
}

function moveNpc(deltaSeconds) {
  if (firstNpc.hidden) {
    return;
  }

  if (npcBehavior === "gift-following-player") {
    moveNpcFollowingPlayer(deltaSeconds);
    return;
  }

  if (
    npcBehavior === "idle" ||
    npcBehavior === "gift-at-crate" ||
    npcBehavior === "gift-hammer-visible" ||
    npcBehavior === "gift-offering" ||
    npcBehavior === "gift-transferred" ||
    npcBehavior === "gift-second-line" ||
    npcBehavior === "gift-follow-up" ||
    npcBehavior === "testroom-announcement"
  ) {
    return;
  }

  if (npcBehavior !== "random") {
    moveNpcAlongScript(deltaSeconds);
    return;
  }

  const collisionBounds = [
    getPlayerCollisionBounds(),
    ...getStaticCollisionBounds(),
  ];
  const result = moveBoxToward(
    npcPosition,
    npcTarget,
    collisionBounds,
    getWalkableBoundsAt(npcPosition.x, npcPosition.y),
    deltaSeconds,
    NPC_SPEED_MULTIPLIER,
  );

  if (result.arrived) {
    npcBlockedSeconds = 0;

    if (npcWanderDoorPhase) {
      npcWanderDoorPhase = false;
      npcTarget.x = npcWanderDestination.x;
      npcTarget.y = npcWanderDestination.y;
    } else {
      chooseNpcTarget();
    }
  } else if (result.movedDistance < result.travelDistance * 0.05) {
    npcBlockedSeconds += deltaSeconds;

    if (npcBlockedSeconds >= 0.35) {
      npcBlockedSeconds = 0;
      chooseNpcTarget();
    }
  } else {
    npcBlockedSeconds = 0;
  }

  renderNpc();
}

function renderSpeechBubble(element, metrics) {
  if (
    element.hidden ||
    metrics.width === 0 ||
    metrics.height === 0
  ) {
    return;
  }

  const margin = gameMetrics.width * 0.01;
  const gap = gameMetrics.width * 0.018;
  const npcHalfSize = getBoxSize() / 2;
  const viewLeft = camera.x;
  const viewTop = camera.y;
  const minLeft = viewLeft + margin;
  const maxLeft = Math.max(
    minLeft,
    viewLeft + gameMetrics.width - metrics.width - margin,
  );
  const left = clamp(
    npcPosition.x - metrics.width / 2,
    minLeft,
    maxLeft,
  );
  const belowTop = npcPosition.y + npcHalfSize + gap;
  const aboveTop = npcPosition.y - npcHalfSize - gap - metrics.height;
  const viewBottom = viewTop + gameMetrics.height;
  const fitsBelow = belowTop + metrics.height <= viewBottom - margin;
  const isAbove = !fitsBelow;
  const top = isAbove ? aboveTop : belowTop;
  const minTop = viewTop + margin;
  const maxTop = Math.max(
    minTop,
    viewBottom - metrics.height - margin,
  );
  const renderedTop = clamp(top, minTop, maxTop);
  const tailInset = gameMetrics.width * 0.03;
  const minTailX = Math.min(tailInset, metrics.width / 2);
  const tailX = clamp(
    npcPosition.x - left,
    minTailX,
    Math.max(minTailX, metrics.width - minTailX),
  );

  metrics.left = left;
  metrics.top = renderedTop;
  element.style.left = `${left}px`;
  element.style.top = `${renderedTop}px`;
  element.style.setProperty("--dialogue-tail-x", `${tailX}px`);
  element.classList.toggle("is-above", isAbove);
}

function measureDialogueBubble() {
  dialogueBubbleMetrics.width = npcDialogue.offsetWidth;
  dialogueBubbleMetrics.height = npcDialogue.offsetHeight;
}

function renderDialogueBubble() {
  renderSpeechBubble(npcDialogue, dialogueBubbleMetrics);
}

function showDialogueLine(line) {
  currentDialogueLine = line;

  if (isNpcPainDialogueActive) {
    dialogueChangedDuringPain = true;
    return;
  }

  npcDialogueMessage.textContent = line;
  measureDialogueBubble();
  renderDialogueBubble();
}

function restoreDialogueAfterPain() {
  window.clearTimeout(npcPainTimer);
  npcPainTimer = 0;
  isNpcPainDialogueActive = false;

  if (npcDialogue.hidden) {
    return;
  }

  if (npcPainCameFromHiddenDialogue && !dialogueChangedDuringPain) {
    npcDialogue.hidden = true;
    return;
  }

  npcDialogueMessage.textContent = currentDialogueLine;
  measureDialogueBubble();
  renderDialogueBubble();
}

function startBubbleApology() {
  if (
    dialogueMode !== "normal" ||
    hasHandledBubbleOverlap ||
    npcDialogue.hidden ||
    isNpcPainDialogueActive
  ) {
    return;
  }

  window.clearTimeout(finalDialogueTimer);
  finalDialogueTimer = 0;
  dialogueMode = "apology";
  apologyStep = 0;
  interruptedDialogueStep = dialogueStep;
  hasHandledBubbleOverlap = true;
  showDialogueLine(BUBBLE_APOLOGY_LINES[0]);
}

function advanceDialogue() {
  if (isNpcPainDialogueActive) {
    restoreDialogueAfterPain();
    return;
  }

  if (dialogueMode === "invite") {
    npcDialogue.hidden = true;
    return;
  }

  if (dialogueMode === "gift") {
    if (npcBehavior === "testroom-announcement") {
      beginTestroomPassageWalk();
      return;
    }

    if (npcBehavior === "gift-offering") {
      npcDialogue.hidden = true;
      clearGiftTimer();
      transferHammerToPlayer();
      return;
    }

    if (npcBehavior === "gift-transferred") {
      clearGiftTimer();
      showGiftSecondLine();
      return;
    }

    if (npcBehavior === "gift-second-line") {
      clearGiftTimer();
      beginGiftFollowUpDialogue();
      return;
    }

    if (npcBehavior !== "gift-follow-up") {
      return;
    }

    if (giftDialogueStep < GIFT_FOLLOW_UP_LINES.length - 1) {
      giftDialogueStep += 1;
      showDialogueLine(GIFT_FOLLOW_UP_LINES[giftDialogueStep]);
      return;
    }

    showTestroomAnnouncement();
    return;
  }

  if (dialogueMode === "apology") {
    if (apologyStep < BUBBLE_APOLOGY_LINES.length - 1) {
      apologyStep += 1;
      showDialogueLine(BUBBLE_APOLOGY_LINES[apologyStep]);

      if (apologyStep === 1) {
        window.clearTimeout(dialogueLayerTimer);
        dialogueLayerTimer = window.setTimeout(() => {
          npcDialogue.classList.add("is-behind-player");
          dialogueLayerTimer = 0;
        }, 1000);
      }

      return;
    }

    dialogueMode = "normal";
    dialogueStep = interruptedDialogueStep;
    showDialogueLine(DIALOGUE_LINES[dialogueStep]);

    if (dialogueStep === DIALOGUE_LINES.length - 1) {
      scheduleNpcFinale();
    }

    return;
  }

  if (dialogueStep >= DIALOGUE_LINES.length - 1) {
    beginNpcFinale();
    return;
  }

  dialogueStep += 1;
  showDialogueLine(DIALOGUE_LINES[dialogueStep]);

  if (dialogueStep === DIALOGUE_LINES.length - 1) {
    scheduleNpcFinale();
  }
}

function canAdvanceDialogueWithKey(code) {
  if (code === "KeyF") {
    return true;
  }

  if (npcDialogue.hidden || isNpcPainDialogueActive) {
    return false;
  }

  return DIALOGUE_EXTRA_ADVANCE_KEYS.get(currentDialogueLine)?.includes(
    code,
  ) ?? false;
}

function checkDialogueOverlap() {
  if (
    dialogueMode !== "normal" ||
    hasHandledBubbleOverlap ||
    npcDialogue.hidden ||
    isNpcPainDialogueActive ||
    dialogueBubbleMetrics.width === 0
  ) {
    return;
  }

  const playerHalfSize = getBoxSize() / 2;
  const overlaps =
    position.x + playerHalfSize > dialogueBubbleMetrics.left &&
    position.x - playerHalfSize <
      dialogueBubbleMetrics.left + dialogueBubbleMetrics.width &&
    position.y + playerHalfSize > dialogueBubbleMetrics.top &&
    position.y - playerHalfSize <
      dialogueBubbleMetrics.top + dialogueBubbleMetrics.height;

  if (overlaps) {
    startBubbleApology();
  }
}

function animate(time) {
  if (!hasStarted) {
    return;
  }

  const deltaSeconds = Math.min((time - lastFrameTime) / 1000, 0.05);
  lastFrameTime = time;
  movePlayer(deltaSeconds);
  updateHammerAttack(deltaSeconds);
  maybeStartGiftSequence();
  moveNpc(deltaSeconds);
  updateCamera(deltaSeconds);
  renderPlayer();
  renderNpc();
  renderHammer();
  renderTargetHighlight();
  checkDialogueOverlap();
  animationFrameId = requestAnimationFrame(animate);
}

function isPointerInsideGame(clientX, clientY) {
  const rect = mainScreen.getBoundingClientRect();

  return (
    clientX >= rect.left &&
    clientX <= rect.right &&
    clientY >= rect.top &&
    clientY <= rect.bottom
  );
}

function blockGestureEvent(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
}

window.addEventListener(
  "pointerdown",
  (event) => {
    if (
      event.button !== 2 ||
      !hasStarted ||
      !isPointerInsideGame(event.clientX, event.clientY)
    ) {
      return;
    }

    blockGestureEvent(event);
    isRightDragging = true;
    setTargetFromPointer(event.clientX, event.clientY);
  },
  { capture: true, passive: false },
);

window.addEventListener(
  "mousedown",
  (event) => {
    if (
      event.button !== 2 ||
      !hasStarted ||
      !isPointerInsideGame(event.clientX, event.clientY)
    ) {
      return;
    }

    blockGestureEvent(event);
  },
  { capture: true, passive: false },
);

window.addEventListener(
  "pointermove",
  (event) => {
    if (!isRightDragging) {
      return;
    }

    blockGestureEvent(event);
    setTargetFromPointer(event.clientX, event.clientY);
  },
  { capture: true, passive: false },
);

window.addEventListener(
  "mousemove",
  (event) => {
    if (!isRightDragging) {
      return;
    }

    blockGestureEvent(event);
    setTargetFromPointer(event.clientX, event.clientY);
  },
  { capture: true, passive: false },
);

window.addEventListener(
  "pointerup",
  (event) => {
    if (event.button !== 2) {
      return;
    }

    if (isRightDragging || isPointerInsideGame(event.clientX, event.clientY)) {
      blockGestureEvent(event);
    }

    isRightDragging = false;
  },
  { capture: true, passive: false },
);

window.addEventListener(
  "mouseup",
  (event) => {
    if (event.button !== 2) {
      return;
    }

    if (isRightDragging || isPointerInsideGame(event.clientX, event.clientY)) {
      blockGestureEvent(event);
    }

    isRightDragging = false;
  },
  { capture: true, passive: false },
);

window.addEventListener(
  "contextmenu",
  (event) => {
    if (hasStarted) {
      blockGestureEvent(event);
    }
  },
  { capture: true, passive: false },
);

window.addEventListener(
  "auxclick",
  (event) => {
    if (
      event.button === 2 &&
      hasStarted &&
      isPointerInsideGame(event.clientX, event.clientY)
    ) {
      blockGestureEvent(event);
    }
  },
  { capture: true, passive: false },
);

window.addEventListener(
  "dragstart",
  (event) => {
    if (hasStarted && isPointerInsideGame(event.clientX, event.clientY)) {
      blockGestureEvent(event);
    }
  },
  { capture: true, passive: false },
);

window.addEventListener(
  "selectstart",
  (event) => {
    if (isRightDragging) {
      blockGestureEvent(event);
    }
  },
  { capture: true, passive: false },
);

window.addEventListener("pointercancel", () => {
  isRightDragging = false;
});

window.addEventListener("blur", () => {
  isRightDragging = false;
  isAttackHeld = false;
});

window.addEventListener("keydown", (event) => {
  if (event.code === "KeyA") {
    if (!hasStarted) {
      return;
    }

    const shouldAdvanceDialogue =
      !event.repeat && canAdvanceDialogueWithKey(event.code);

    if (hammerOwner !== "player" && !shouldAdvanceDialogue) {
      return;
    }

    event.preventDefault();

    if (shouldAdvanceDialogue) {
      advanceDialogue();
    }

    if (hammerOwner === "player" && !isAttackHeld) {
      isAttackHeld = true;

      if (attackCooldownSeconds === 0) {
        performHammerAttack();
      }
    }

    return;
  }

  if (event.code !== "KeyF" || event.repeat || npcDialogue.hidden) {
    return;
  }

  event.preventDefault();
  advanceDialogue();
});

window.addEventListener("keyup", (event) => {
  if (event.code === "KeyA") {
    isAttackHeld = false;
  }
});

window.addEventListener("resize", () => {
  if (!hasStarted) {
    return;
  }

  const previousWidth = gameMetrics.width;
  measureGame();

  if (previousWidth > 0) {
    const scale = gameMetrics.width / previousWidth;
    position.x *= scale;
    position.y *= scale;
    target.x *= scale;
    target.y *= scale;
    npcPosition.x *= scale;
    npcPosition.y *= scale;
    npcTarget.x *= scale;
    npcTarget.y *= scale;
    npcWanderDestination.x *= scale;
    npcWanderDestination.y *= scale;
    camera.x *= scale;
    camera.y *= scale;
  }

  clampPoint(position);
  clampPoint(target);
  clampPoint(npcPosition);
  clampPoint(npcTarget);
  clampPoint(npcWanderDestination);
  const nextCameraTarget = getCameraPosition(cameraArea);
  cameraTarget.x = nextCameraTarget.x;
  cameraTarget.y = nextCameraTarget.y;
  renderPlayer();
  renderNpc();
  renderMoveTarget();
  renderHammer();
  renderTargetHighlight();
  renderWorld();

  if (!npcDialogue.hidden) {
    measureDialogueBubble();
    renderDialogueBubble();
  }

});

startButton.addEventListener("click", () => {
  if (isTransitioning) {
    return;
  }

  isTransitioning = true;
  startButton.disabled = true;
  entryScreen.classList.add("is-leaving");

  window.setTimeout(() => {
    entryScreen.hidden = true;
    entryScreen.classList.remove("is-leaving");
    mainScreen.hidden = false;
    mainScreen.classList.add("is-entering");
    hasStarted = true;
    measureGame();

    window.clearTimeout(npcRevealTimer);
    window.clearTimeout(dialogueRevealTimer);
    window.clearTimeout(dialogueLayerTimer);
    window.clearTimeout(finalDialogueTimer);
    window.clearTimeout(hammerSwingTimer);
    window.clearTimeout(npcPainTimer);
    window.clearTimeout(testroomHitFlashTimer);
    clearGiftTimer();
    dialogueLayerTimer = 0;
    finalDialogueTimer = 0;
    hammerSwingTimer = 0;
    npcPainTimer = 0;
    isNpcPainDialogueActive = false;
    npcPainCameFromHiddenDialogue = false;
    dialogueChangedDuringPain = false;
    testroomHitFlashCell = null;
    testroomHitFlashTimer = 0;
    attackCooldownSeconds = 0;
    isAttackHeld = false;
    npcBehavior = "random";
    isWorkroomRevealed = false;
    isTestroomRevealed = false;
    isSettingsRevealed = false;
    npcWanderBothRooms = false;
    npcWanderDoorPhase = false;
    npcTestroomDoorPhase = false;
    hasGiftSequenceStarted = false;
    isGiftSequenceComplete = false;
    giftDialogueStep = 0;
    npcWanderDestination.x = 0;
    npcWanderDestination.y = 0;
    resetTestroomGrid();
    workroom.hidden = true;
    workroomCorridor.hidden = true;
    workroomPassage.hidden = true;
    testroom.hidden = true;
    testroomCorridor.hidden = true;
    testroomPassage.hidden = true;
    workroomCrate.hidden = true;
    settingsButton.hidden = true;
    hammer.classList.remove("is-attacking");
    setHammerOwner(null);
    targetHighlight.hidden = true;

    placePlayerAtStart();
    placeNpcAtStart();
    snapCameraToArea("main");
    lastFrameTime = performance.now();
    firstNpc.hidden = true;
    npcDialogue.hidden = true;
    currentDialogueLine = DIALOGUE_LINES[0];
    npcDialogueMessage.textContent = currentDialogueLine;
    dialogueStep = 0;
    dialogueMode = "normal";
    apologyStep = 0;
    interruptedDialogueStep = 0;
    hasHandledBubbleOverlap = false;
    npcDialogue.classList.remove("is-behind-player");
    renderHammer();
    drawTestroomGrid();

    npcRevealTimer = window.setTimeout(() => {
      firstNpc.hidden = false;
      npcBlockedSeconds = 0;
      renderNpc();

      dialogueRevealTimer = window.setTimeout(() => {
        npcDialogue.hidden = false;
        dialogueStep = 0;
        measureDialogueBubble();
        renderDialogueBubble();
      }, 1000);
    }, 1000);

    cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(animate);
  }, 320);
});
