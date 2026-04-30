const UI = {
    // ... (Hàm drawBar và drawHUD giữ nguyên logic cũ)
    drawBar: function(ctx, x, y, width, height, progress, color, label) {
        ctx.fillStyle = "white";
        ctx.font = "12px 'Press Start 2P'";
        ctx.fillText(label, x, y - 10);
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(x, y, width, height);
        let grad = ctx.createLinearGradient(x, y, x, y + height);
        grad.addColorStop(0, color);
        grad.addColorStop(1, "rgba(0,0,0,0.3)");
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, width * progress, height);
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);
    },

    drawHUD: function(ctx, distance, pollution, health) {
        ctx.save();
        ctx.shadowBlur = 4;
        ctx.shadowColor = "black";
        ctx.font = "18px 'Press Start 2P'";
        ctx.fillStyle = "#FFD700";
        ctx.fillText(`${Math.floor(distance)}m`, 30, 50);
        let healthColor = "#4CAF50";
        if (health < 30) {
            healthColor = (Math.floor(Date.now() / 200) % 2 === 0) ? "#ff0000" : "#ff6666";
        }
        this.drawBar(ctx, 30, 90, 200, 16, health / 100, healthColor, "EARTH VITALITY");
        this.drawBar(ctx, 30, 145, 200, 16, pollution / 100, "#ff4d4d", "CO2 LEVELS");
        ctx.restore();
    },

    // 🏠 MENU (Cập nhật Education & Meaning)
    drawMenu: function(ctx, canvasWidth, canvasHeight) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 15, 0, 0.85)"; // Màu xanh đen đậm
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        ctx.textAlign = "center";

        // 🎮 TITLE
        ctx.font = "40px 'Press Start 2P'";
        ctx.fillStyle = "#1b3318";
        ctx.fillText("CLIMATE HERO", canvasWidth / 2 + 4, canvasHeight / 2 - 96);
        ctx.fillStyle = "#4CAF50";
        ctx.fillText("CLIMATE HERO", canvasWidth / 2, canvasHeight / 2 - 100);

        // 🌍 MEANINGFUL QUOTE
        ctx.font = "10px 'Press Start 2P'";
        ctx.fillStyle = "#8dbd8b";
        ctx.fillText("THE EARTH DOES NOT BELONG TO US,", canvasWidth / 2, canvasHeight / 2 - 60);
        ctx.fillText("WE BELONG TO THE EARTH.", canvasWidth / 2, canvasHeight / 2 - 45);

        // ⌨️ CONTROLS
        ctx.font = "12px 'Press Start 2P'";
        ctx.fillStyle = "#ffffff";
        ctx.fillText("COLLECT TREES TO CLEAN THE AIR", canvasWidth / 2, canvasHeight / 2 + 10);
        ctx.fillStyle = "#ffaaaa";
        ctx.fillText("AVOID FACTORIES & SMOG", canvasWidth / 2, canvasHeight / 2 + 35);

        // ✨ MISSION START
        let blink = Math.floor(Date.now() / 500) % 2 === 0;
        if (blink) {
            ctx.font = "14px 'Press Start 2P'";
            ctx.fillStyle = "#FFD700";
            ctx.fillText("PRESS [W] TO START THE MISSION", canvasWidth / 2, canvasHeight / 2 + 100);
        }

        ctx.restore();
    },

    // 💀 GAME OVER (Cập nhật Ranks & Educational Messages)
    drawGameOver: function(ctx, canvasWidth, canvasHeight, score) {
        ctx.save();
        ctx.fillStyle = "rgba(25, 10, 10, 0.95)";
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        ctx.textAlign = "center";

        // 💀 STATUS
        ctx.font = "30px 'Press Start 2P'";
        ctx.fillStyle = "#ff4444";
        ctx.fillText("ECOSYSTEM COLLAPSED", canvasWidth / 2, canvasHeight / 2 - 100);

        // 📊 RESULTS
        ctx.font = "16px 'Press Start 2P'";
        ctx.fillStyle = "white";
        ctx.fillText(`CARBON SEQUESTERED: ${Math.floor(score)} UNITS`, canvasWidth / 2, canvasHeight / 2 - 40);

        // 🏆 EDUCATION RANKS
        let rank, msg, color, advice;

        if (score <= 1000) { 
            rank = "D"; 
            msg = "SILENT OBSERVER"; 
            color = "#888"; 
            advice = "EVERY SMALL ACTION COUNTS. START TODAY!";
        } else if (score <= 3000) { 
            rank = "C"; 
            msg = "GREEN BEGINNER"; 
            color = "#4CAF50"; 
            advice = "PLANTING TREES IS THE BEST CO2 FILTER.";
        } else if (score <= 6000) { 
            rank = "B"; 
            msg = "CLIMATE ADVOCATE"; 
            color = "#3498db"; 
            advice = "YOUR EFFORTS SLOW DOWN GLOBAL WARMING.";
        } else { 
            rank = "S"; 
            msg = "EARTH GUARDIAN"; 
            color = "#FFD700"; 
            advice = "YOU ARE THE HOPE FOR A GREENER FUTURE!";
        }

        ctx.font = "22px 'Press Start 2P'";
        ctx.fillStyle = color;
        ctx.fillText(`RANK: ${rank} - ${msg}`, canvasWidth / 2, canvasHeight / 2 + 20);
        
        ctx.font = "10px 'Press Start 2P'";
        ctx.fillStyle = "#aaa";
        ctx.fillText(advice, canvasWidth / 2, canvasHeight / 2 + 55);

        // 📢 FINAL LESSON
        ctx.font = "9px 'Press Start 2P'";
        ctx.fillStyle = "#555";
        ctx.fillText("CLIMATE CHANGE IS REAL. BE THE CHANGE.", canvasWidth / 2, canvasHeight / 2 + 90);

        // 🔁 RESTART
        let blink = Math.floor(Date.now() / 500) % 2 === 0;
        if (blink) {
            ctx.fillStyle = "white";
            ctx.font = "14px 'Press Start 2P'";
            ctx.fillText("PRESS [W] TO REGENERATE THE WORLD", canvasWidth / 2, canvasHeight / 2 + 150);
        }

        ctx.restore();
    }
};