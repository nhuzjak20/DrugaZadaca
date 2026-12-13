"use strict";
const BORDER_WIDTH = 5;
const BORDER_COLOR = "#fff";
const BACKGROUND_COLOR = "#000";
const TEXT_COLOR = "#fff";
const FONT_FAMILY = "Helvetica, Verdana, sans-serif";
const TITLE_FONT_SIZE = 36;
const SUBTITLE_FONT_SIZE = 18;
const TITLE_SUBTITLE_SPACING = 10;
const GAME_OVER_FONT_SIZE = 40;
const GAME_OVER_COLOR = "rgb(255, 255, 0)";
const WIN_FONT_SIZE = 40;
const WIN_COLOR = "rgb(0, 255, 0)";
const WIN_SUBTITLE_FONT_SIZE = 18;
const WIN_SUBTITLE_SPACING = 10;
const SCORE_FONT_SIZE = 16;
const SCORE_OFFSET_LEFT = 20;
const HIGH_SCORE_OFFSET_RIGHT = 100;
const SCORE_OFFSET_TOP = 20;
const POINTS_PER_BRICK = 1;
const HIGH_SCORE_STORAGE_KEY = "breakout-high-score";
const BRICK_ROWS = 5;
const BRICK_COLUMNS = 10;
const BRICK_COUNT = BRICK_ROWS * BRICK_COLUMNS;
const BRICK_HEIGHT = 20;
const BRICK_SPACING_X = 30;
const BRICK_SPACING_Y = 15;
const BRICK_AREA_SIDE_MARGIN = 20;
const BRICK_AREA_TOP = 60;
const BRICK_ROW_COLORS = [
    [153, 51, 0],
    [255, 0, 0],
    [255, 153, 204],
    [0, 255, 0],
    [255, 255, 153],
];
const BRICK_BEVEL = 3;
const BALL_SIZE = 10;
const BALL_COLOR = [230, 230, 230];
const BALL_BEVEL = 2;
const BALL_INITIAL_SPEED = 300; // inicijalna brzina
const BALL_LAUNCH_ANGLE_DEG = 45;
const BALL_CORNER_SPEED_FACTOR = 1.1; // udarac kutktka
const BALL_MAX_SPEED = 600; // pikseli po sekundi
const PADDLE_WIDTH = 120;
const PADDLE_HEIGHT = 15;
const PADDLE_BOTTOM_MARGIN = 10;
const PADDLE_COLOR = [230, 230, 230];
const PADDLE_BEVEL = 3;
const BEVEL_LIGHTEN = 0.6; // how far the lit edges move towards white
const BEVEL_DARKEN = 0.45; // how much of the colour the shaded edges keep
const PADDLE_SPEED = 500; // brzina igraca piksela po seskundi
const MAX_FRAME_TIME = 0.05; // sekunde, da se izbjegnu skokvi ako je tab u pozadini
function intersects(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
function toCss([r, g, b]) {
    return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
}
function lighten(color, amount) {
    return color.map((c) => c + (255 - c) * amount);
}
function darken(color, keep) {
    return color.map((c) => c * keep);
}
function fillPolygon(ctx, color, points) {
    ctx.fillStyle = toCss(color);
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.closePath();
    ctx.fill();
}
// Draws a rectangle with a bevelled edge: light from the top-left,
// shadow on the bottom-right, which gives it a raised 3D look.
function drawBeveledRect(ctx, x, y, width, height, color, bevel) {
    const b = Math.min(bevel, width / 2, height / 2);
    const right = x + width;
    const bottom = y + height;
    const light = lighten(color, BEVEL_LIGHTEN);
    const dark = darken(color, BEVEL_DARKEN);
    ctx.fillStyle = toCss(color);
    ctx.fillRect(x, y, width, height);
    // Top edge
    fillPolygon(ctx, light, [[x, y], [right, y], [right - b, y + b], [x + b, y + b]]);
    // Left edge
    fillPolygon(ctx, light, [[x, y], [x + b, y + b], [x + b, bottom - b], [x, bottom]]);
    // Bottom edge
    fillPolygon(ctx, dark, [[x, bottom], [x + b, bottom - b], [right - b, bottom - b], [right, bottom]]);
    // Right edge
    fillPolygon(ctx, dark, [[right, y], [right, bottom], [right - b, bottom - b], [right - b, y + b]]);
}
class Brick {
    constructor(row, column, color) {
        this.row = row;
        this.column = column;
        this.color = color;
        this.x = 0;
        this.y = 0;
        this.width = 0;
        this.height = BRICK_HEIGHT;
    }
    layout(brickWidth) {
        this.width = brickWidth;
        this.x = BORDER_WIDTH + BRICK_AREA_SIDE_MARGIN + this.column * (brickWidth + BRICK_SPACING_X);
        this.y = BORDER_WIDTH + BRICK_AREA_TOP + this.row * (BRICK_HEIGHT + BRICK_SPACING_Y);
    }
    draw(ctx) {
        drawBeveledRect(ctx, this.x, this.y, this.width, this.height, this.color, BRICK_BEVEL);
    }
}
class Paddle {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.width = PADDLE_WIDTH;
        this.height = PADDLE_HEIGHT;
    }
    update(dt, direction, minX, maxX) {
        this.x += direction * PADDLE_SPEED * dt;
        this.x = Math.max(minX, Math.min(this.x, maxX - this.width));
    }
    draw(ctx) {
        drawBeveledRect(ctx, this.x, this.y, this.width, this.height, PADDLE_COLOR, PADDLE_BEVEL);
    }
}
/*
klasa za lopticu, ima getere i metode za promjenu brzine u polozaja
 */
class Ball {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.size = BALL_SIZE;
    }
    get width() {
        return this.size;
    }
    get height() {
        return this.size;
    }
    get centerX() {
        return this.x + this.size / 2;
    }
    get centerY() {
        return this.y + this.size / 2;
    }
    get speed() {
        return Math.hypot(this.vx, this.vy);
    }
    launch() {
        const angle = (BALL_LAUNCH_ANGLE_DEG * Math.PI) / 180;
        const horizontalDirection = Math.random() < 0.5 ? -1 : 1;
        this.vx = horizontalDirection * BALL_INITIAL_SPEED * Math.cos(angle);
        this.vy = -BALL_INITIAL_SPEED * Math.sin(angle);
    }
    speedUp(factor) {
        const newSpeed = Math.min(this.speed * factor, BALL_MAX_SPEED);
        const scale = newSpeed / this.speed;
        this.vx *= scale;
        this.vy *= scale;
    }
    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }
    draw(ctx) {
        drawBeveledRect(ctx, this.x, this.y, this.size, this.size, BALL_COLOR, BALL_BEVEL);
    }
}
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let state = "start";
let bricks = [];
const paddle = new Paddle();
const ball = new Ball();
let score = 0;
let highScore = loadHighScore();
function loadHighScore() {
    const stored = Number(localStorage.getItem(HIGH_SCORE_STORAGE_KEY));
    return Number.isFinite(stored) ? stored : 0;
}
function addScore(points) {
    score += points;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(highScore));
    }
}
let leftPressed = false;
let rightPressed = false;
function createBricks() {
    const result = [];
    for (let i = 0; i < BRICK_COUNT; i++) {
        const row = Math.floor(i / BRICK_COLUMNS);
        const column = i % BRICK_COLUMNS;
        result.push(new Brick(row, column, BRICK_ROW_COLORS[row]));
    }
    return result;
}
function layoutBricks() {
    const availableWidth = canvas.width - 2 * (BORDER_WIDTH + BRICK_AREA_SIDE_MARGIN) - (BRICK_COLUMNS - 1) * BRICK_SPACING_X;
    const brickWidth = Math.max(availableWidth / BRICK_COLUMNS, 1);
    for (const brick of bricks) {
        brick.layout(brickWidth);
    }
}
function resetPaddleAndBall() {
    paddle.x = (canvas.width - paddle.width) / 2;
    paddle.y = canvas.height - BORDER_WIDTH - PADDLE_BOTTOM_MARGIN - paddle.height;
    ball.x = paddle.x + (paddle.width - ball.size) / 2;
    ball.y = paddle.y - ball.size;
}
function initGame() {
    bricks = createBricks();
    layoutBricks();
    resetPaddleAndBall();
    ball.launch();
    score = 0;
    state = "playing";
}
function bounceOffWalls() {
    const left = BORDER_WIDTH;
    const right = canvas.width - BORDER_WIDTH;
    const top = BORDER_WIDTH;
    if (ball.x < left) {
        ball.x = left;
        ball.vx = Math.abs(ball.vx);
    }
    else if (ball.x + ball.size > right) {
        ball.x = right - ball.size;
        ball.vx = -Math.abs(ball.vx);
    }
    if (ball.y < top) {
        ball.y = top;
        ball.vy = Math.abs(ball.vy);
    }
}
function bounceOffPaddle() {
    if (ball.vy > 0 && intersects(ball, paddle)) {
        ball.y = paddle.y - ball.size;
        ball.vy = -Math.abs(ball.vy);
    }
}
function hitBricks() {
    const index = bricks.findIndex((brick) => intersects(ball, brick));
    if (index === -1) {
        return;
    }
    const brick = bricks[index];
    const withinX = ball.centerX >= brick.x && ball.centerX <= brick.x + brick.width;
    const withinY = ball.centerY >= brick.y && ball.centerY <= brick.y + brick.height;
    const ballIsLeft = ball.centerX < brick.x + brick.width / 2;
    const ballIsAbove = ball.centerY < brick.y + brick.height / 2;
    if (!withinX && !withinY) {
        // udarac kuta, promjeni smjer i brzinu
        ball.vx = ballIsLeft ? -Math.abs(ball.vx) : Math.abs(ball.vx);
        ball.vy = ballIsAbove ? -Math.abs(ball.vy) : Math.abs(ball.vy);
        ball.speedUp(BALL_CORNER_SPEED_FACTOR);
    }
    else if (withinY && !withinX) {
        //lijevo desno
        ball.vx = ballIsLeft ? -Math.abs(ball.vx) : Math.abs(ball.vx);
    }
    else {
        //gore dolje
        ball.vy = ballIsAbove ? -Math.abs(ball.vy) : Math.abs(ball.vy);
    }
    bricks.splice(index, 1);
    addScore(POINTS_PER_BRICK);
}
function updateGame(dt) {
    //micanje u malim inkrementima
    const steps = Math.max(1, Math.ceil((ball.speed * dt) / (BALL_SIZE / 2)));
    const stepDt = dt / steps;
    const paddleDirection = (rightPressed ? 1 : 0) - (leftPressed ? 1 : 0);
    for (let i = 0; i < steps; i++) {
        paddle.update(stepDt, paddleDirection, BORDER_WIDTH, canvas.width - BORDER_WIDTH);
        ball.update(stepDt);
        bounceOffWalls();
        bounceOffPaddle();
        hitBricks();
        if (bricks.length === 0) {
            state = "won";
            return;
        }
        if (ball.y > canvas.height) {
            state = "over";
            return;
        }
    }
}
let lastFrameTime = 0;
function gameLoop(time) {
    const dt = Math.min((time - lastFrameTime) / 1000, MAX_FRAME_TIME);
    lastFrameTime = time;
    updateGame(dt);
    draw();
    if (state === "playing") {
        requestAnimationFrame(gameLoop);
    }
}
function startLoop() {
    lastFrameTime = performance.now();
    requestAnimationFrame(gameLoop);
}
function drawBackground() {
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = BORDER_COLOR;
    ctx.lineWidth = BORDER_WIDTH;
    ctx.strokeRect(BORDER_WIDTH / 2, BORDER_WIDTH / 2, canvas.width - BORDER_WIDTH, canvas.height - BORDER_WIDTH);
}
function drawStartScreen() {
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
function drawGame() {
    for (const brick of bricks) {
        brick.draw(ctx);
    }
    paddle.draw(ctx);
    ball.draw(ctx);
}
function drawScores() {
    ctx.fillStyle = TEXT_COLOR;
    ctx.font = `${SCORE_FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText(`Score: ${score}`, SCORE_OFFSET_LEFT, SCORE_OFFSET_TOP);
    ctx.textAlign = "right";
    ctx.fillText(`High score: ${highScore}`, canvas.width - HIGH_SCORE_OFFSET_RIGHT, SCORE_OFFSET_TOP);
}
function drawWin() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    ctx.textAlign = "center";
    ctx.fillStyle = WIN_COLOR;
    ctx.font = `bold ${WIN_FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.textBaseline = "middle";
    ctx.fillText("YOU WIN!", centerX, centerY);
    const titleBottom = centerY + WIN_FONT_SIZE / 2;
    ctx.fillStyle = TEXT_COLOR;
    ctx.font = `bold ${WIN_SUBTITLE_FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.textBaseline = "top";
    ctx.fillText(`Final score: ${score}`, centerX, titleBottom + WIN_SUBTITLE_SPACING);
}
function drawGameOver() {
    ctx.fillStyle = GAME_OVER_COLOR;
    ctx.font = `bold ${GAME_OVER_FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
}
function draw() {
    drawBackground();
    if (state === "start") {
        drawStartScreen();
    }
    else {
        drawGame();
        drawScores();
        if (state === "over") {
            drawGameOver();
        }
        else if (state === "won") {
            drawWin();
        }
    }
}
function setCanvasSize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
function onKeyDown(event) {
    if (event.code === "ArrowLeft") {
        event.preventDefault();
        leftPressed = true;
    }
    else if (event.code === "ArrowRight") {
        event.preventDefault();
        rightPressed = true;
    }
    else if (event.code === "Space") {
        event.preventDefault();
        if (state === "start") {
            initGame();
            startLoop();
        }
    }
}
function onKeyUp(event) {
    if (event.code === "ArrowLeft") {
        leftPressed = false;
    }
    else if (event.code === "ArrowRight") {
        rightPressed = false;
    }
}
function startGame() {
    setCanvasSize();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    draw();
}
window.addEventListener("load", startGame);
