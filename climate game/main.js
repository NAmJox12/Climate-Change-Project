/**
 * MAIN.JS - Cốt lõi điều khiển vòng lặp game và trạng thái
 */

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Khử răng cưa cho Pixel Art (Giúp hình ảnh sắc nét hơn)
ctx.imageSmoothingEnabled = false;

// --- BIẾN TRẠNG THÁI ---
let gameState = "menu"; // menu, playing, gameover
let lastTime = 0;
let cameraX = 0;

// --- HỆ THỐNG ĐIỀU KHIỂN (INPUT) ---
let keys = {};
let keyPressed = {}; // Dùng để kiểm tra phím vừa mới nhấn (single press)

// --- QUẢN LÝ CAMERA ---
/**
 * Cập nhật vị trí camera bám theo player
 * Sử dụng Linear Interpolation (Lerp) để tạo độ mượt
 */
function updateCamera(player, canvasWidth, rc) {
    // Điểm mà camera muốn hướng tới (tâm màn hình)
    let targetX = player.worldX - canvasWidth / 2 + player.width / 2;
    
    // Độ mượt (0.1 là khá mượt, số càng nhỏ càng trễ)
    let smoothness = 0.1 * rc;
    cameraX += (targetX - cameraX) * smoothness;
}

// --- KHỞI TẠO LẠI GAME ---
function resetGame() {
    // 1. Gọi hàm reset từ world.js để làm mới môi trường, mây, cây và các mốc spawn
    if (typeof resetWorld === "function") {
        resetWorld();
    }

    // 2. Reset nhân vật (player.js)
    player.worldX = 0;
    player.velocityX = 0;
    player.velocityY = 0;
    player.y = canvas.height - 140; // Đặt nhân vật lên mặt đất
    player.jumpCount = 0;
    player.isDashing = false;
    player.lastDash = 0;
    if (typeof dashTrails !== 'undefined') dashTrails = [];

    // 3. Reset camera
    cameraX = 0;

    // 4. Reset phím
    keys = {};
    keyPressed = {};

    gameState = "playing";
}

// --- XỬ LÝ KÍCH THƯỚC MÀN HÌNH ---
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Đảm bảo nhân vật không bị lún dưới đất khi resize
    if (gameState !== "playing" && typeof player !== 'undefined') {
        player.y = canvas.height - 140;
    }
}

window.addEventListener("resize", resize);
resize();

// --- LẮNG NGHE BÀN PHÍM ---
document.addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    
    // Ngăn chặn cuộn trang khi nhấn phím mũi tên/space
    if ([" ", "arrowup", "arrowdown", "w", "s"].includes(k)) {
        e.preventDefault();
    }

    // Xử lý logic phím nhấn một lần (Single Press)
    if (!keyPressed[k]) {
        // Nhảy (Chỉ nhảy khi game đang chơi)
        if ((k === "w" || k === " " || k === "arrowup") && gameState === "playing") {
            if (player.jumpCount < player.maxJump) {
                player.velocityY = player.jumpForce;
                player.jumpCount++;
                // Phát âm thanh nhảy nhẹ
                if (typeof playTone === "function") playTone(200 + player.jumpCount * 100, "sine", 0.1, 0.05);
            }
        }

        // Bắt đầu hoặc Chơi lại
        if ((k === "w" || k === " ") && (gameState === "menu" || gameState === "gameover")) {
            resetGame();
        }
    }

    keys[k] = true;
    keyPressed[k] = true;
});

document.addEventListener("keyup", e => {
    const k = e.key.toLowerCase();
    keys[k] = false;
    keyPressed[k] = false;
});

// --- VÒNG LẶP CHÍNH (GAME LOOP) ---
function gameLoop(time) {
    // Tính toán Delta Time để game chạy ổn định trên mọi màn hình
    let deltaTime = time - lastTime;
    lastTime = time;

    // Giới hạn deltaTime để tránh nhảy cóc khi lag
    if (deltaTime > 35) deltaTime = 35;
    
    // Rate Constant (rc) - Hệ số điều chỉnh tốc độ dựa trên 60FPS
    let rc = Math.min(deltaTime / 16.66, 2);

    // 1. Xóa màn hình
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 2. Vẽ thế giới (Background luôn vẽ kể cả khi ở Menu)
    if (typeof drawWorld === "function") {
        drawWorld(ctx, canvas.width, canvas.height);
    }

    // 3. Xử lý theo trạng thái Game
    if (gameState === "playing") {
        // Cập nhật Logic
        if (typeof updatePlayer === "function") updatePlayer(keys, rc, canvas.width, canvas.height, time);
        if (typeof updateWorld === "function") updateWorld(keys, canvas.width, canvas.height, rc);
        updateCamera(player, canvas.width, rc);

        // Vẽ nhân vật & Giao diện
        if (typeof drawPlayer === "function") drawPlayer(ctx);
        if (typeof UI !== 'undefined') UI.drawHUD(ctx, distance, pollution, health);

        // Kiểm tra điều kiện thua
        if (health <= 0) {
            gameState = "gameover";
            if (typeof playTone === "function") playTone(50, "sawtooth", 0.5, 0.2);
        }

    } else if (gameState === "menu") {
        if (typeof UI !== 'undefined') UI.drawMenu(ctx, canvas.width, canvas.height);

    } else if (gameState === "gameover") {
        if (typeof UI !== 'undefined') UI.drawGameOver(ctx, canvas.width, canvas.height, distance);
    }

    // Tiếp tục vòng lặp
    requestAnimationFrame(gameLoop);
}

// KHỞI CHẠY GAME
requestAnimationFrame(gameLoop);