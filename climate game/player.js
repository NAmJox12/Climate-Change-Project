const playerSprite = new Image();
playerSprite.src = "player.png";

let frameX = 0, frameY = 0;
let frameWidth = 0, frameHeight = 0;
let frameTimer = 0;
let state = "idle";

const player = {
    x: 0,
    y: 0,
    width: 80,
    height: 80,

    worldX: 0,

    velocityY: 0,
    gravity: 0.8,
    jumpForce: -16,

    onGround: false,
    direction: 1,

    jumpCount: 0,
    maxJump: 2,

    isDashing: false,
    dashSpeed: 22,
    dashTime: 0,
    dashDuration: 150,
    dashCooldown: 600,
    lastDash: 0,

    velocityX: 0
};

playerSprite.onload = () => {
    frameWidth = playerSprite.width / 4;
    frameHeight = playerSprite.height / 2;
};

function updatePlayer(keys, rc, canvasW, canvasH, time) {
    player.x = canvasW / 2 - player.width / 2;

    // move
    let target = 0;
    if (keys["d"] || keys["arrowright"]) { target = 8; player.direction = 1; }
    if (keys["a"] || keys["arrowleft"]) { target = -8; player.direction = -1; }

    player.velocityX += (target - player.velocityX) * 0.2 * rc;

    if (!player.isDashing) {
        player.worldX += player.velocityX * rc;
    }

    // dash
    if (keys["shift"] && !player.isDashing && time - player.lastDash > player.dashCooldown) {
        player.isDashing = true;
        player.dashTime = 0;
        player.lastDash = time;
    }

    if (player.isDashing) {
        player.dashTime += 16 * rc;
        player.worldX += player.direction * player.dashSpeed * rc;

        if (player.dashTime > player.dashDuration) {
            player.isDashing = false;
        }
    }

    // gravity
    if (!player.isDashing) {
        player.velocityY += player.gravity * rc;
        player.y += player.velocityY * rc;
    }

    let ground = canvasH - 140;

    if (player.y >= ground) {
        player.y = ground;
        player.velocityY = 0;
        player.onGround = true;
        player.jumpCount = 0;
    } else player.onGround = false;

    // jump
    if (keys["w"] && player.jumpCount < player.maxJump) {
        player.velocityY = player.jumpForce;
        player.jumpCount++;
        keys["w"] = false;
    }

    // state
    if (player.isDashing) state = "dash";
    else if (!player.onGround) state = player.velocityY < 0 ? "jump" : "fall";
    else if (Math.abs(player.velocityX) > 0.5) state = "run";
    else state = "idle";

    // animation
    frameTimer += 16 * rc;
    if (frameTimer > 90) {
        frameTimer = 0;

        if (state === "run") frameX = (frameX + 1) % 4, frameY = 0;
        else if (state === "idle") frameX = (frameX + 1) % 2, frameY = 0;
        else if (state === "jump") frameX = 1, frameY = 1;
        else if (state === "fall") frameX = 2, frameY = 1;
        else if (state === "dash") frameX = 3, frameY = 1;
    }
}

function drawPlayer(ctx, cameraX) {
    ctx.save();

    let x = Math.floor(player.x);
    let y = Math.floor(player.y);

    if (player.direction === -1) {
        ctx.scale(-1, 1);
        ctx.drawImage(playerSprite,
            frameX * frameWidth, frameY * frameHeight,
            frameWidth, frameHeight,
            -x - player.width, y,
            player.width, player.height
        );
    } else {
        ctx.drawImage(playerSprite,
            frameX * frameWidth, frameY * frameHeight,
            frameWidth, frameHeight,
            x, y,
            player.width, player.height
        );
    }

    ctx.restore();
}