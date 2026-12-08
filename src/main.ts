const BORDER_WIDTH = 5;
const BORDER_COLOR = "#fff";
const BACKGROUND_COLOR = "#000";

const TEXT_COLOR = "#fff";
const FONT_FAMILY = "Helvetica, Verdana, sans-serif";
const TITLE_FONT_SIZE = 36;
const SUBTITLE_FONT_SIZE = 18;
const TITLE_SUBTITLE_SPACING = 10;

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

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

function draw(): void {
    drawBackground();
    drawStartScreen();
}

function resizeCanvas(): void {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    draw();
}

function startGame(): void {
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
}

window.addEventListener("load", startGame);
