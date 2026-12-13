const BORDER_WIDTH = 5;
const BORDER_COLOR = "#fff";
const BACKGROUND_COLOR = "#000";

const TEXT_COLOR = "#fff";
const FONT_FAMILY = "Helvetica, Verdana, sans-serif";
const TITLE_FONT_SIZE = 36;
const SUBTITLE_FONT_SIZE = 18;
const TITLE_SUBTITLE_SPACING = 10;

const BRICK_ROWS = 5;
const BRICK_COLUMNS = 10;
const BRICK_HEIGHT = 20;
const BRICK_SPACING_X = 30;
const BRICK_SPACING_Y = 15;
const BRICK_AREA_SIDE_MARGIN = 20;
const BRICK_AREA_TOP = 60;
const BRICK_ROW_COLORS = [
    "rgb(153, 51, 0)",
    "rgb(255, 0, 0)",
    "rgb(255, 153, 204)",
    "rgb(0, 255, 0)",
    "rgb(255, 255, 153)",
];

const BALL_SIZE = 10;
const BALL_COLOR = "rgb(230, 230, 230)";

const PADDLE_WIDTH = 120;
const PADDLE_HEIGHT = 15;
const PADDLE_BOTTOM_MARGIN = 10;
const PADDLE_COLOR = "rgb(230, 230, 230)";

type GameState = "start" | "playing";

class Brick {
    x = 0;
    y = 0;
    width = 0;
    height = BRICK_HEIGHT;

    constructor(
        public readonly row: number,
        public readonly column: number,
        public readonly color: string
    ) {}

    layout(brickWidth: number): void {
        this.width = brickWidth;
        this.x = BORDER_WIDTH + BRICK_AREA_SIDE_MARGIN + this.column * (brickWidth + BRICK_SPACING_X);
        this.y = BORDER_WIDTH + BRICK_AREA_TOP + this.row * (BRICK_HEIGHT + BRICK_SPACING_Y);
    }

    draw(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

class Paddle {
    x = 0;
    y = 0;
    readonly width = PADDLE_WIDTH;
    readonly height = PADDLE_HEIGHT;

    draw(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = PADDLE_COLOR;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

class Ball {
    x = 0;
    y = 0;
    readonly size = BALL_SIZE;

    draw(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = BALL_COLOR;
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }
}

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

let state: GameState = "start";
let bricks: Brick[] = [];
const paddle = new Paddle();
const ball = new Ball();

function createBricks(): Brick[] {
    const result: Brick[] = [];
    for (let row = 0; row < BRICK_ROWS; row++) {
        for (let column = 0; column < BRICK_COLUMNS; column++) {
            result.push(new Brick(row, column, BRICK_ROW_COLORS[row]));
        }
    }
    return result;
}

function layoutBricks(): void {
    const availableWidth =
        canvas.width - 2 * (BORDER_WIDTH + BRICK_AREA_SIDE_MARGIN) - (BRICK_COLUMNS - 1) * BRICK_SPACING_X;
    const brickWidth = Math.max(availableWidth / BRICK_COLUMNS, 1);
    for (const brick of bricks) {
        brick.layout(brickWidth);
    }
}

function resetPaddleAndBall(): void {
    paddle.x = (canvas.width - paddle.width) / 2;
    paddle.y = canvas.height - BORDER_WIDTH - PADDLE_BOTTOM_MARGIN - paddle.height;

    ball.x = (canvas.width - ball.size) / 2;
    ball.y = paddle.y - ball.size - 1;
}

function initGame(): void {
    bricks = createBricks();
    layoutBricks();
    resetPaddleAndBall();
    state = "playing";
}

function drawBackground(): void {
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = BORDER_COLOR;
    ctx.lineWidth = BORDER_WIDTH;
    ctx.strokeRect(
        BORDER_WIDTH / 2,
        BORDER_WIDTH / 2,
        canvas.width - BORDER_WIDTH,
        canvas.height - BORDER_WIDTH
    );
}

function drawStartScreen(): void {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    ctx.fillStyle = TEXT_COLOR;
    ctx.textAlign = "center";

    ctx.font = `bold ${TITLE_FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.textBaseline = "middle";
    ctx.fillText("BREAKOUT", centerX, centerY);

    const titleBottom = centerY + TITLE_FONT_SIZE / 2;
    ctx.font = `italic bold ${SUBTITLE_FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.textBaseline = "top";
    ctx.fillText("Press SPACE to begin", centerX, titleBottom + TITLE_SUBTITLE_SPACING);
}

function drawGame(): void {
    for (const brick of bricks) {
        brick.draw(ctx);
    }
    paddle.draw(ctx);
    ball.draw(ctx);
}

function draw(): void {
    drawBackground();
    if (state === "start") {
        drawStartScreen();
    } else {
        drawGame();
    }
}

function resizeCanvas(): void {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (state === "playing") {
        layoutBricks();
        resetPaddleAndBall();
    }
    draw();
}

function onKeyDown(event: KeyboardEvent): void {
    if (event.code === "Space") {
        event.preventDefault();
        if (state === "start") {
            initGame();
            draw();
        }
    }
}

function startGame(): void {
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("keydown", onKeyDown);
    resizeCanvas();
}

window.addEventListener("load", startGame);
