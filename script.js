const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const tileSize = 40; 
const rows = 10;
const cols = 10;

let map = [];
let gameMessage = "Welcome to Level 1! Find the Sword and look for the Stairs!";
let currentLevel = 1;

function generateDungeon() {
    for (let y = 0; y < rows; y++) {
        map[y] = [];
        for (let x = 0; x < cols; x++) {
            if (y === 0 || y === rows - 1 || x === 0 || x === cols - 1) {
                map[y][x] = 1; 
            } else if (Math.random() < 0.2) {
                map[y][x] = 1; 
            } else {
                map[y][x] = 0; 
            }
        }
    }
    
    // Always keep the top-left player starting spot clear
    map[1][1] = 0; 
}

// 1. HELPER FUNCTION: Finds a random, open floor tile (0) that isn't the player's start spot
function getEmptyFloorTile() {
    let safeX = 1;
    let safeY = 1;
    let found = false;
    
    while (!found) {
        let rx = Math.floor(Math.random() * (cols - 2)) + 1;
        let ry = Math.floor(Math.random() * (rows - 2)) + 1;
        
        // Make sure it's a floor tile AND not where the player spawns!
        if (map[ry][rx] === 0 && !(rx === 1 && ry === 1)) {
            safeX = rx;
            safeY = ry;
            found = true;
        }
    }
    return { x: safeX, y: safeY };
}

// Player setup
let player = {
    x: 1,
    y: 1,
    hp: 10,
    maxHp: 10,
    attackPower: 1,
    hasSword: false,
    color: "#00ffcc"
};

// Enemy setup
let ghost = {
    x: 8,
    y: 8,
    hp: 3,
    maxHp: 3,
    isAlive: true,
    color: "#ff4d4d",
    symbol: "G"
};

// Item setup
let sword = {
    x: 4,
    y: 5,
    isPickedUp: false,
    color: "#ffd700", 
    symbol: "†"
};

// Stairs setup
let stairs = {
    x: 8,
    y: 1,
    color: "#b366ff", 
    symbol: ">"
};

// 2. Distribute positions safely across open spaces
function repositionObjects() {
    let ghostPos = getEmptyFloorTile();
    ghost.x = ghostPos.x;
    ghost.y = ghostPos.y;
    
    let swordPos = getEmptyFloorTile();
    sword.x = swordPos.x;
    sword.y = swordPos.y;
    
    let stairsPos = getEmptyFloorTile();
    stairs.x = stairsPos.x;
    stairs.y = stairsPos.y;
}

function nextLevel() {
    currentLevel++;
    gameMessage = `You descended to Level ${currentLevel}! It feels more dangerous...`;
    
    generateDungeon();
    
    // Safely scatter everything into open spaces on the new map layout
    repositionObjects();
    
    player.x = 1;
    player.y = 1;
    
    sword.isPickedUp = false;

    ghost.isAlive = true;
    ghost.maxHp = 3 + (currentLevel - 1); 
    ghost.hp = ghost.maxHp;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            if (map[y][x] === 1) {
                ctx.fillStyle = "#4a4a4a"; 
                ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
                ctx.strokeStyle = "#333";
                ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
            }
        }
    }

    // Draw Stairs
    ctx.fillStyle = stairs.color;
    ctx.fillRect(stairs.x * tileSize, stairs.y * tileSize, tileSize, tileSize);
    ctx.fillStyle = "#000";
    ctx.font = "24px Courier New";
    ctx.fillText(stairs.symbol, stairs.x * tileSize + 14, stairs.y * tileSize + 28);

    // Draw Sword
    if (!sword.isPickedUp) {
        ctx.fillStyle = sword.color;
        ctx.fillRect(sword.x * tileSize, sword.y * tileSize, tileSize, tileSize);
        ctx.fillStyle = "#000";
        ctx.font = "24px Courier New";
        ctx.fillText(sword.symbol, sword.x * tileSize + 14, sword.y * tileSize + 28);
    }

    // Draw Ghost
    if (ghost.isAlive) {
        ctx.fillStyle = ghost.color;
        ctx.fillRect(ghost.x * tileSize, ghost.y * tileSize, tileSize, tileSize);
        ctx.fillStyle = "#000";
        ctx.font = "24px Courier New";
        ctx.fillText(ghost.symbol, ghost.x * tileSize + 12, ghost.y * tileSize + 28);
    }

    // Draw Player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x * tileSize, player.y * tileSize, tileSize, tileSize);
    ctx.fillStyle = "#000";
    ctx.font = "24px Courier New";
    ctx.fillText("@", player.x * tileSize + 12, player.y * tileSize + 28);

    drawUI();
}

function drawUI() {
    ctx.fillStyle = "#fff";
    ctx.font = "14px Courier New";
    let weaponText = player.hasSword ? "Iron Sword (+2 Atk)" : "Fists";
    ctx.fillText(`LVL: ${currentLevel} | HP: ${player.hp}/${player.maxHp} | Weapon: ${weaponText}`, 10, canvas.height - 25);
    
    ctx.fillStyle = "#ff007f"; 
    ctx.fillText(gameMessage, 10, canvas.height - 5);
}

function canMoveTo(targetX, targetY) {
    if (targetX >= 0 && targetX < cols && targetY >= 0 && targetY < rows) {
        return map[targetY][targetX] !== 1;
    }
    return false;
}

function moveEnemy() {
    if (!ghost.isAlive) return; 

    let dx = player.x - ghost.x;
    let dy = player.y - ghost.y;

    if (Math.abs(dx) + Math.abs(dy) === 1) {
        player.hp -= 1;
        gameMessage = "The Ghost hits you! It took away your end-of-turn ability!";
        if (player.hp <= 0) {
            player.hp = 0;
            gameMessage = "Oh no, you have fallen! Refresh to try again.";
        }
        return; 
    }

    let nextX = ghost.x;
    let nextY = ghost.y;

    if (Math.abs(dx) > Math.abs(dy)) {
        nextX += Math.sign(dx);
    } else {
        nextY += Math.sign(dy);
    }

    if (!canMoveTo(nextX, nextY)) {
        if (nextX !== ghost.x) {
            nextX = ghost.x;
            nextY += Math.sign(dy);
        } else {
            nextY = ghost.y;
            nextX += Math.sign(dx);
        }
    }

    if (canMoveTo(nextX, nextY)) {
        ghost.x = nextX;
        ghost.y = nextY;
    }
}

window.addEventListener("keydown", (e) => {
    if (player.hp <= 0) return; 

    let moved = false;
    let targetX = player.x;
    let targetY = player.y;

    switch(e.key) {
        case "ArrowUp":    targetY--; break;
        case "ArrowDown":  targetY++; break;
        case "ArrowLeft":  targetX--; break;
        case "ArrowRight": targetX++; break;
        default: return; 
    }

    if (ghost.isAlive && targetX === ghost.x && targetY === ghost.y) {
        ghost.hp -= player.attackPower;
        gameMessage = `You attack Ghost for ${player.attackPower} DMG! (Ghost HP: ${ghost.hp})`;
        
        if (ghost.hp <= 0) {
            ghost.isAlive = false;
            gameMessage = "You vanquished the Ghost! Quick, find the stairs!";
        }
        moved = true; 
    } 
    else if (canMoveTo(targetX, targetY)) {
        player.x = targetX;
        player.y = targetY;
        moved = true;
    }

    if (moved && !sword.isPickedUp && player.x === sword.x && player.y === sword.y) {
        sword.isPickedUp = true;
        player.hasSword = true;
        player.attackPower = 3; 
        gameMessage = "You found the Shiny Sword! Your power grows!";
    }

    if (moved && player.x === stairs.x && player.y === stairs.y) {
        nextLevel();
    } else if (moved) {
        moveEnemy();
    }
    
    draw();
});

// Setup initial game positions safely
generateDungeon();
repositionObjects();
draw();