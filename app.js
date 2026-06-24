// Game State Object Configuration
let gameState = {
    username: "",
    level: 1,
    xp: 0,
    gold: 0,
    inventory: [],
    lastSyncedDate: ""
};

// DOM Element Targets
const usernameInput = document.getElementById('username-input');
const syncBtn = document.getElementById('sync-btn');
const charName = document.getElementById('char-name');
const lvlDisplay = document.getElementById('lvl-display');
const xpDisplay = document.getElementById('xp-display');
const xpBar = document.getElementById('xp-bar');
const goldDisplay = document.getElementById('gold-display');
const questList = document.getElementById('quest-list');
const inventoryList = document.getElementById('inventory-list');

// Initialize App Lifecycle
function init() {
    const savedState = localStorage.getItem('gitquest_save');
    if (savedState) {
        gameState = JSON.parse(savedState);
        usernameInput.value = gameState.username;
        updateUI();
    }
    renderQuests(0); // Load default blank tracking state
}

// Fetch GitHub public event arrays asynchronously
async function syncGitHubActivity() {
    const username = usernameInput.value.trim();
    if (!username) {
        alert("Please enter a valid GitHub username first.");
        return;
    }

    syncBtn.innerText = "Syncing...";
    syncBtn.disabled = true;

    try {
        // Fetch up to 30 recent public event actions from GitHub's Public API
        const response = await fetch(`https://api.github.com/users/${username}/events/public`);
        if (!response.ok) throw new Error("User repository footprint not found.");
        
        const events = await response.json();
        
        // Calculate total commits executed within today's calendar window date
        const todayStr = new Date().toISOString().split('T')[0]; 
        let todayCommits = 0;

        events.forEach(event => {
            if (event.type === "PushEvent") {
                const eventDate = event.created_at.split('T')[0];
                if (eventDate === todayStr) {
                    todayCommits += event.payload.commits ? event.payload.commits.length : 1;
                }
            }
        });

        // Process rewards balance updates if syncing on a brand new day calendar frame
        if (gameState.lastSyncedDate !== todayStr || gameState.username !== username) {
            processRewards(todayCommits);
            gameState.lastSyncedDate = todayStr;
            gameState.username = username;
            saveGame();
        } else {
            alert(`Already synced today! You have made ${todayCommits} commit(s) today.`);
        }

        renderQuests(todayCommits);
        updateUI();

    } catch (err) {
        alert("Error pulling data: " + err.message);
    } finally {
        syncBtn.innerText = "Sync Activity";
        syncBtn.disabled = false;
    }
}

// Calculate RPG Experience & Level Ups
function processRewards(commits) {
    if (commits === 0) return;

    // Reward: 15 XP and 10 Gold per individual commit pushed
    const earnedXP = commits * 15;
    const earnedGold = commits * 10;

    gameState.xp += earnedXP;
    gameState.gold += earnedGold;

    // Check Level Up threshold calculation caps (100 XP per level)
    while (gameState.xp >= 100) {
        gameState.xp -= 100;
        gameState.level += 11; // Level up!
        alert(`🎉 LEVEL UP! You have reached Level ${gameState.level}!`);
    }
}

// Update UI Layout Engine
function updateUI() {
    charName.innerText = gameState.username ? `Hero ${gameState.username}` : "Developer Adventurer";
    lvlDisplay.innerText = gameState.level;
    goldDisplay.innerText = gameState.gold;
    xpDisplay.innerText = `${gameState.xp} / 100`;
    xpBar.style.width = `${gameState.xp}%`;

    // Render Inventory tags
    inventoryList.innerHTML = "";
    gameState.inventory.forEach(item => {
        const li = document.createElement('li');
        document.getElementById('inventory-list').appendChild(li);
        li.innerText = item;
    });
}

// Render dynamic quest tracking states
function renderQuests(commitsToday) {
    const quests = [
        { title: "First Commit Spike", req: 1, xp: 15, gold: 10 },
        { title: "Consistent Code Stride", req: 3, xp: 45, gold: 30 },
        { title: "Unstoppable Dev Engine", req: 5, xp: 75, gold: 50 }
    ];

    questList.innerHTML = "";
    quests.forEach(quest => {
        const isDone = commitsToday >= quest.req;
        const li = document.createElement('li');
        li.className = `quest-item ${isDone ? 'completed' : ''}`;
        li.innerHTML = `
            <div>
                <div class="quest-title">${quest.title} (${Math.min(commitsToday, quest.req)}/${quest.req})</div>
                <div class="quest-reward">+${quest.xp} XP / +${quest.gold} Gold</div>
            </div>
            <span>${isDone ? '✅ Complete' : '⚔️ Active'}</span>
        `;
        questList.appendChild(li);
    });
}

// Shop Transaction Controllers
document.querySelectorAll('.shop-item').forEach(item => {
    const buyBtn = item.querySelector('.buy-btn');
    buyBtn.addEventListener('click', () => {
        const cost = parseInt(item.getAttribute('data-cost'));
        const itemName = item.getAttribute('data-item');

        if (gameState.inventory.includes(itemName)) {
            alert("You already own this legendary weapon item!");
            return;
        }

        if (gameState.gold >= cost) {
            gameState.gold -= cost;
            gameState.inventory.push(itemName);
            saveGame();
            updateUI();
            alert(`Successfully purchased ${itemName}!`);
        } else {
            alert("Insufficient gold funds. Push more commits to farm gold blocks!");
        }
    });
});

// Cache Data Layer to LocalStorage
function saveGame() {
    localStorage.setItem('gitquest_save', JSON.stringify(gameState));
}

// Event Bindings
syncBtn.addEventListener('click', syncGitHubActivity);

// Ignite
init();