/**
 * WORLD.JS - PHIÊN BẢN ĐẦY ĐỦ NHẤT
 * Đầy đủ: Seed logic, Vật phẩm lơ lửng, Xe cộ, Nhà máy khói, Bụi mịn.
 */

// --- 1. KHAI BÁO BIẾN TRẠNG THÁI ---
let birds = []; 
let nextBirdX = 400; // Vị trí con chim đầu tiên sẽ xuất hiện
let objects = []; 
let clouds = []; 
let particles = []; 
let seeds = []; 
let cars = []; 
let bgFactories = []; 
let smogParticles = [];

let pollution = 0; 
let health = 100; 
let distance = 0; 
let shakeTime = 0;

let seedActive = false; 
let seedTimer = 10; 
const SEED_MAX_TIME = 10;

let nextObjectX = 400; 
let nextCloudX = 0; 
let nextSeedX = 3000;

// --- BỘ TỔNG HỢP ÂM THANH (KHÔNG CẦN FILE NGOÀI) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSynthSnd(type) {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === 'collect') { // Tiếng ăn cây (vui tươi)
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(440, now);
        oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.1);
        gainNode.gain.setValueAtTime(0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        oscillator.start(now);
        oscillator.stop(now + 0.2);
    } 
    else if (type === 'hit') { // Tiếng va chạm xấu (đục, trầm)
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, now);
        oscillator.frequency.linearRampToValueAtTime(50, now + 0.2);
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.linearRampToValueAtTime(0.01, now + 0.3);
        oscillator.start(now);
        oscillator.stop(now + 0.3);
    } 
    else if (type === 'seed') { // Tiếng nhặt Seed (lấp lánh)
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(660, now);
        oscillator.frequency.exponentialRampToValueAtTime(1320, now + 0.15);
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        oscillator.start(now);
        oscillator.stop(now + 0.4);
    }
}

// --- 2. TẢI TÀI NGUYÊN ---
function loadImage(src) {
    const img = new Image();
    img.src = src;
    return img;
}

const greenbg = loadImage("greenbg.png");
const treeBg = loadImage("treebg.png");
const treeBg2 = loadImage("treebg2.png");
const farmbg = loadImage("farm.png");
const cloudImg = loadImage("cloud.png");
const carImg = loadImage("car.png");
const bgFactoryImg = loadImage("factory2.png"); 
const goodImg = loadImage("good.png");
const badImg = loadImage("bad.png");
const seedImg = loadImage("seed.png");
const birdImg = loadImage("bird.png");

const OBJ_DATA = {
    tree: { img: goodImg, w: 45, h: 45, pChange: -12, hRecover: 10, color: "#4CAF50" },
    factory: { img: badImg, w: 50, h: 50, pChange: 15, hRecover: 0, color: "#FFD700" }
};

const ENV_DATA = {
    seed: { w: 45, h: 45 }
};

// --- 3. HÀM RESET THẾ GIỚI ---
function resetWorld() {
    objects = []; clouds = []; particles = []; seeds = [];
    cars = []; bgFactories = []; smogParticles = [];
    pollution = 0; health = 100; distance = 0;
    seedActive = false; seedTimer = SEED_MAX_TIME;
    nextObjectX = 400; nextCloudX = 0; nextSeedX = 3000;
}

// --- 4. LOGIC CẬP NHẬT ---
function updateWorld(keys, canvasWidth, canvasHeight, rc) {
    // --- 0. TRẠNG THÁI KẾT THÚC ---
    if (health <= 0) return;
    
    // Giảm thời gian rung màn hình theo thời gian thực
    if (shakeTime > 0) shakeTime -= 16 * rc;

    const screenOffset = player.worldX - (canvasWidth / 2 - player.width / 2);
    const groundLevel = canvasHeight - 80;

    // --- A. SPAWN VẬT PHẨM VA CHẠM (Cây/Nhà máy nhỏ) ---
    while (nextObjectX < player.worldX + canvasWidth + 600) {
        let type = Math.random() < 0.6 ? "tree" : "factory";
        objects.push({ 
            x: nextObjectX, 
            y: groundLevel - 45 - Math.random() * 20, 
            type: type 
        });
        nextObjectX += 450 + Math.random() * 500;
    }

    // --- B. HỆ THỐNG CHIM (Chỉ xuất hiện khi môi trường sạch) ---
    if (pollution < 35) {
        while (nextBirdX < player.worldX + canvasWidth + 1000) {
            birds.push({ 
                x: nextBirdX, 
                y: Math.random() * 150 + 30,
                speed: Math.random() * 0.3 + 0.5,
                scale: Math.random() * 0.4 + 1.2 
            });
            nextBirdX += Math.random() * 600 + 400; 
        }
    }
    birds.forEach(b => b.x -= b.speed * rc);

    // --- C. SPAWN TÚI HẠT GIỐNG (SEED) ---
    if (!seedActive && player.worldX > nextSeedX) {
        seeds.push({ 
            x: player.worldX + canvasWidth, 
            y: groundLevel - 100, 
            w: ENV_DATA.seed.w, 
            h: ENV_DATA.seed.h 
        });
        nextSeedX += 6000 + Math.random() * 8000;
    }

    // --- D. HỆ THỐNG XE CỘ (TO & PHUN KHÓI) ---
    if (pollution > 30 && Math.random() < 0.015 * rc) {
        let carW = 150; 
        let carH = 90;
        cars.push({ 
            x: player.worldX + canvasWidth + 100, 
            y: groundLevel - carH + 15, 
            v: -(Math.random() * 5 + 5),
            w: carW, 
            h: carH 
        });
    }
    cars.forEach(c => {
        c.x += c.v * rc;
        // Phun khói từ ống xả xe
        if (Math.random() < 0.12 * rc) {
            smogParticles.push({
                x: c.x - screenOffset + c.w * 0.8, 
                y: c.y + c.h * 0.7,
                vx: -c.v * 0.2, 
                vy: -(Math.random() * 1),
                size: Math.random() * 12 + 4,
                life: 0.8,
                color: "#443322",
                isHaze: false
            });
        }
    });

    // --- E. NHÀ MÁY NỀN & KHÓI CỘT KHỔNG LỒ ---
    if (pollution > 20 && Math.random() < 0.03 * rc) {
        let fh = 160 + Math.random() * 100;
        bgFactories.push({ 
            x: player.worldX + canvasWidth + 200, 
            w: 140, h: fh, 
            y: groundLevel - fh + 20, 
            speed: 2 
        });
    }
    bgFactories.forEach(f => {
        f.x -= f.speed * rc;
        if (Math.random() < 0.18 * rc) {
            smogParticles.push({
                x: f.x - screenOffset + 70, 
                y: f.y + 10,
                vx: (Math.random() - 0.5) * 1.5, 
                vy: -(Math.random() * 2 + 1.5),
                size: Math.random() * 30 + 15,
                life: 1.2,
                color: "#222222",
                isHaze: false
            });
        }
    });

    // --- F. BỤI MỊN TOÀN MÀN HÌNH ---
    if (pollution > 20) {
        let hazeDensity = (pollution / 100) * 1.5 * rc;
        for (let i = 0; i < hazeDensity; i++) {
            smogParticles.push({
                x: Math.random() * canvasWidth,
                y: Math.random() * canvasHeight,
                vx: (Math.random() - 0.5) * 1.2, 
                vy: (Math.random() - 0.2) * 0.4,
                size: Math.random() * 60 + 20, 
                life: 0.5 + Math.random() * 0.5,
                color: pollution > 75 ? "#1a1005" : "#3d3229",
                isHaze: true 
            });
        }
    }

    // Cập nhật hạt khói & bụi
    smogParticles.forEach(p => { 
        p.x += p.vx * rc; 
        p.y += p.vy * rc; 
        p.life -= (p.isHaze ? 0.015 : 0.008) * rc; 
        p.size += 0.3 * rc; 
    });

    // --- G. XỬ LÝ THANH LỌC (SEED ACTIVE) ---
    if (seedActive) {
        seedTimer -= (16 * rc) / 1000; 
        if (seedTimer <= 0) {
            seedActive = false; 
            pollution = Math.max(0, pollution - 35); 
            health = Math.min(100, health + 20);
            shakeTime = 600; // Hiệu ứng rung khi thanh lọc xong
            // Hạt hiệu ứng xanh lá tỏa ra
            for (let i = 0; i < 30; i++) {
                particles.push({ 
                    x: player.x + player.width/2 + (player.worldX - player.x), 
                    y: player.y + player.height/2, 
                    vx: (Math.random()-0.5)*15, vy: (Math.random()-0.5)*15, 
                    life: 1.2, color: "#4CAF50" 
                });
            }
        }
    }

    // --- H. VA CHẠM VẬT PHẨM (Cây/Nhà máy) ---
    for (let i = objects.length - 1; i >= 0; i--) {
        let obj = objects[i];
        if (checkCollision(player, obj)) {
            let data = OBJ_DATA[obj.type];
            
            if (obj.type === "factory") { 
                playSynthSnd('hit'); // ÂM THANH VA CHẠM XẤU
                if (seedActive) seedActive = false; 
                shakeTime = 400; 
            } else {
                playSynthSnd('collect'); // ÂM THANH ĂN CÂY
            }

            pollution = Math.min(100, Math.max(0, pollution + data.pChange));
            health = Math.min(100, health + data.hRecover);

            // Tạo hạt nổ khi va chạm
            for (let j = 0; j < 12; j++) {
                particles.push({ 
                    x: obj.x + data.w/2, y: obj.y + data.h/2, 
                    vx: (Math.random()-0.5)*12, vy: (Math.random()-0.5)*12, 
                    life: 0.8, color: data.color 
                });
            }
            objects.splice(i, 1);
        }
    }

    // --- I. VA CHẠM NHẶT TÚI SEED ---
    for (let i = seeds.length - 1; i >= 0; i--) {
        let s = seeds[i];
        let dx = s.x - (player.worldX + player.width/2);
        let dy = s.y - (player.y + player.height/2);
        if (Math.sqrt(dx*dx + dy*dy) < 65) {
            playSynthSnd('seed'); // ÂM THANH NHẶT SEED
            seedActive = true; 
            seedTimer = SEED_MAX_TIME; 
            seeds.splice(i, 1);
        }
    }

    // --- J. MÂY & HIỆU ỨNG PARALLAX ---
    clouds.forEach(c => c.x -= c.speed * rc);
    while (nextCloudX < player.worldX + canvasWidth + 1000) {
        clouds.push({ 
            x: nextCloudX, 
            y: Math.random() * 180 + 20, 
            speed: Math.random() * 0.4 + 0.2, 
            scale: Math.random() * 0.5 + 0.8 
        });
        nextCloudX += Math.random() * 400 + 250; 
    }
    particles.forEach(p => { 
        p.x += p.vx * rc; 
        p.y += p.vy * rc; 
        p.life -= 0.05 * rc; 
    });
    
    // --- K. TỐI ƯU (DỌN DẸP MẢNG) ---
    birds = birds.filter(b => b.x > player.worldX - 1200); 
    cars = cars.filter(c => c.x > player.worldX - 1000);
    bgFactories = bgFactories.filter(f => f.x > player.worldX - 1200);
    smogParticles = smogParticles.filter(p => p.life > 0);
    particles = particles.filter(p => p.life > 0);

    // --- L. TÍNH TOÁN CHỈ SỐ CUỐI CÙNG ---
    // Ô nhiễm tăng dần theo thời gian
    pollution = Math.min(100, Math.max(0, pollution + 0.01 * rc));
    // Máu giảm nhanh hơn nếu ô nhiễm cao
    health = Math.max(0, health - (0.025 + (pollution / 100) * 0.18) * rc);
    // Tính quãng đường đi được
    distance = Math.floor(player.worldX / 30);
}
// --- 5. HÀM VẼ (PHÂN LỚP ĐỒ HỌA) ---
function drawWorld(ctx, canvasWidth, canvasHeight) {
    const screenOffset = player.worldX - (canvasWidth / 2 - player.width / 2);
    const groundY = canvasHeight - 80;
    const pRatio = pollution / 100;

    // --- LỚP 1: BẦU TRỜI (Thay đổi màu theo ô nhiễm) ---
    let r = 135 - pRatio * 100; 
    let g = 206 - pRatio * 180; 
    let b = 235 - pRatio * 200;
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // --- LỚP 2: NHÀ MÁY NỀN (Background) ---
    bgFactories.forEach(f => {
        ctx.globalAlpha = Math.min(0.4, 0.1 + pRatio * 0.3);
        if (bgFactoryImg.complete) {
            ctx.drawImage(bgFactoryImg, f.x - screenOffset, f.y, f.w, f.h);
        }
    });
    ctx.globalAlpha = 1.0;

    // --- LỚP 3: CẢNH VẬT KHI CÒN SẠCH (Mờ dần khi pollution tăng) ---
    if (pollution < 45) {
        ctx.save();
        let cleanAlpha = Math.max(0, 1 - (pollution / 40));
        ctx.globalAlpha = cleanAlpha;

        // 1. Rừng xa (Parallax chậm)
        let greenX = (screenOffset * 0.1) % canvasWidth;
        if (greenbg.complete) {
            ctx.drawImage(greenbg, -greenX, groundY - 430, canvasWidth, 600);
            ctx.drawImage(greenbg, -greenX + canvasWidth, groundY - 430, canvasWidth, 600);
        }

        // 2. Mây
        if (cloudImg.complete) {
            clouds.forEach(c => {
                let cloudX = c.x - (screenOffset * 0.4);
                ctx.drawImage(cloudImg, cloudX, c.y, 100 * c.scale, 50 * c.scale);
            });
        }

        // 3. Chim bay
        if (birdImg.complete) {
            birds.forEach(b => {
                let birdX = b.x - screenOffset;
                let slowFloat = Math.sin(Date.now() / 800 + (b.x * 0.01)) * 15;
                ctx.save();
                ctx.translate(birdX + (40 * b.scale), b.y + slowFloat + (30 * b.scale));
                ctx.scale(-1, 1); 
                ctx.drawImage(birdImg, -40 * b.scale, -30 * b.scale, 80 * b.scale, 60 * b.scale);
                ctx.restore();
            });
        }

        // 4. Midground Decor (Cây cối, trang trại)
        let midX = (screenOffset * 0.6) % canvasWidth;
        const drawDecor = (off) => {
            if (treeBg.complete) ctx.drawImage(treeBg, 60 + off, groundY - 95, 280, 110);
            if (treeBg2.complete) ctx.drawImage(treeBg2, 380 + off, groundY - 90, 280, 110);
            if (farmbg.complete) ctx.drawImage(farmbg, 700 + off, groundY - 95, 290, 120);
        };
        drawDecor(-midX); 
        drawDecor(-midX + canvasWidth);
        ctx.restore();
    }

    // --- LỚP 4: MẶT ĐẤT & XE CỘ ---
    ctx.save();
    // Hiệu ứng rung màn hình khi có chấn động
    if (shakeTime > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    
    // Màu đất chuyển từ xanh sang nâu chết chóc
    ctx.fillStyle = `rgb(${45 + pRatio * 110}, ${90 - pRatio * 85}, ${39 - pRatio * 35})`;
    ctx.fillRect(0, groundY, canvasWidth, 80);
    
    // Vẽ xe cộ (Kích thước to 150x90 đã đồng bộ với updateWorld)
    cars.forEach(c => {
        if (carImg.complete) {
            ctx.drawImage(carImg, c.x - screenOffset, c.y, c.w, c.h);
        }
    });

    // --- LỚP 5: VẬT PHẨM (Items & Seeds) ---
    // Cây và nhà máy nhỏ
    objects.forEach(obj => {
        let data = OBJ_DATA[obj.type];
        if (data.img.complete) {
            let flyY = obj.y + Math.sin(Date.now() / 300) * 10;
            ctx.save();
            ctx.shadowBlur = 10;
            ctx.shadowColor = (obj.type === "tree") ? "#fff" : "#FFD700";
            ctx.drawImage(data.img, obj.x - screenOffset, flyY, data.w, data.h);
            ctx.restore();
        }
    });

    // Túi hạt giống (Seed)
    seeds.forEach(s => {
        if (seedImg.complete) {
            let bob = Math.sin(Date.now() / 200) * 8;
            ctx.drawImage(seedImg, s.x - screenOffset - s.w/2, s.y + bob, s.w, s.h);
        }
    });

    // Hạt hiệu ứng nhỏ (Particles)
    particles.forEach(p => { 
        ctx.globalAlpha = p.life; 
        ctx.fillStyle = p.color; 
        ctx.fillRect(p.x - screenOffset, p.y, 6, 6); 
    });
    ctx.restore();

    // --- LỚP 6: KHÓI & BỤI MỊN (Phủ lên trên cùng) ---
    ctx.save();
    smogParticles.forEach(p => {
        let grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, "transparent");

        // Độ trong suốt của khói (0.4 là mức vừa phải, không quá đặc)
        ctx.globalAlpha = p.life * (pollution / 100) * 0.4; 
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // HIỆU ỨNG VIGNETTE (Tạo cảm giác ngột ngạt khi pollution > 50)
    if (pollution > 50) {
        let intensity = (pollution - 50) / 50; 
        let vignette = ctx.createRadialGradient(
            canvasWidth/2, canvasHeight/2, canvasWidth/3, 
            canvasWidth/2, canvasHeight/2, canvasWidth
        );
        vignette.addColorStop(0, "transparent");
        vignette.addColorStop(1, `rgba(20, 10, 0, ${intensity * 0.6})`);
        ctx.globalAlpha = 1.0;
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }
    ctx.restore();
}
// --- 6. HÀM KIỂM TRA VA CHẠM ---
function checkCollision(p, obj) {
    const data = OBJ_DATA[obj.type];
    const pad = 10;
    return (p.worldX < obj.x + data.w - pad && 
            p.worldX + p.width > obj.x + pad && 
            p.y < obj.y + data.h - pad && 
            p.y + p.height > obj.y + pad);
}