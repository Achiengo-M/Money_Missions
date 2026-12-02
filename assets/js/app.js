
// MONEY MISSIONS - MAIN APPLICATION

let transactionType = "income";

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("moneyForm");

    document.getElementById("transactionDate").value =
        new Date().toISOString().split("T")[0];

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const amount = Number(
            document.getElementById("amount").value
        );

        const category =
            document.getElementById("category").value;

        const description =
            document.getElementById("description").value.trim();

        const date =
            document.getElementById("transactionDate").value;

        if (!Number.isFinite(amount) || amount <= 0) {
            alert("Please enter a valid amount.");
            return;
        }

        if (!category || !date) {
            alert("Please complete all required fields.");
            return;
        }

        const transactions = getTransactions();

        const newTransaction = {
            id: Date.now(),
            type: transactionType,
            amount: amount,
            category: category,
            description: description || category,
            date: date
        };

        transactions.push(newTransaction);

        saveTransactions(transactions);

        form.reset();

        document.getElementById("transactionDate").value =
            new Date().toISOString().split("T")[0];

        closeTransactionForm();

        updateDashboard();

        alert("Transaction saved successfully!");
    });

    updateDashboard();
});

function openTransactionForm(type) {

    transactionType = type;

    document.getElementById("formTitle").textContent =
        type === "income" ? "Add New Income" : "Add New Expense";

    document.getElementById("transactionForm").style.display =
        "block";

    document.getElementById("transactionForm").scrollIntoView({
        behavior: "smooth"
    });
}

function closeTransactionForm() {
    document.getElementById("transactionForm").style.display =
        "none";
}

function updateDashboard() {
    displayTransactions(transactions);
    updateFinancialReports();

    const transactions = getTransactions();

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function (transaction) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpenses += transaction.amount;
        }

    });

    const balance = totalIncome - totalExpenses;

    const cards = document.querySelectorAll(".summary-card h2");

    cards[0].textContent = formatMoney(0);
    cards[1].textContent = formatMoney(totalIncome);
    cards[2].textContent = formatMoney(totalExpenses);
    cards[3].textContent = formatMoney(balance);

    displayTransactions(transactions);
}

function displayTransactions(transactions) {

    const history = document.getElementById("transactionHistory");

    history.innerHTML = "";

    if (transactions.length === 0) {

        history.innerHTML = `
            <tr>
                <td colspan="5">No transactions recorded yet.</td>
            </tr>
        `;

        return;
    }

    const recentTransactions = [...transactions]
        .sort((a, b) => b.id - a.id);

    recentTransactions.forEach(function (transaction) {

        const row = document.createElement("tr");

        const typeClass =
            transaction.type === "income"
                ? "income-text"
                : "expense-text";

        const typeLabel =
            transaction.type === "income"
                ? "Income"
                : "Expense";

        const cells = [
            transaction.date,
            transaction.description,
            transaction.category,
            typeLabel,
            (transaction.type === "income" ? "+" : "-") +
                formatMoney(transaction.amount)
        ];

        cells.forEach(function (value, index) {

            const cell = document.createElement("td");

            cell.textContent = value;

            if (index === 3 || index === 4) {
                cell.className = typeClass;
            }

            row.appendChild(cell);

        });

        history.appendChild(row);

    });
}

function formatMoney(amount) {

    return "KSh " + Number(amount).toLocaleString(
        "en-KE",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );
}
// SAVINGS CHALLENGES MODULE

const challengeOptions = {

    daily: {
        name: "Daily Saver",
        target: 1500,
        duration: 30
    },

    weekly: {
        name: "Weekly Warrior",
        target: 4000,
        duration: 56
    },

    monthly: {
        name: "30-Day Champion",
        target: 5000,
        duration: 30
    }

};

function startChallenge(type) {

    const option = challengeOptions[type];

    const challenges = getChallenges();

    const alreadyActive = challenges.some(function(challenge) {
        return challenge.type === type &&
               challenge.status === "active";
    });

    if (alreadyActive) {
        alert("You already have this challenge active!");
        return;
    }

    const challenge = {

        id: Date.now(),
        type: type,
        name: option.name,
        target: option.target,
        saved: 0,
        duration: option.duration,
        startDate: new Date().toISOString(),
        status: "active"

    };

    challenges.push(challenge);

    saveChallenges(challenges);

    displayChallenges();

    alert("Congratulations! Your new mission has started.");

}

function contributeToChallenge(id) {

    const challenges = getChallenges();

    const challenge = challenges.find(function(item) {
        return item.id === id;
    });

    if (!challenge) return;

    const amount = Number(
        prompt("How much would you like to save? (KSh)")
    );

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    if (amount > challenge.target - challenge.saved) {
        alert("That amount exceeds your remaining challenge target.");
        return;
    }

    const transactions = getTransactions();

    const totalIncome = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const totalSaved = challenges
        .filter(c => c.status === "active")
        .reduce((sum, c) => sum + c.saved, 0);

    const available = totalIncome - totalExpenses - totalSaved;

    if (amount > available) {
        alert("Insufficient available balance. Record your income first.");
        return;
    }

    challenge.saved += amount;
    awardXP(Math.floor(amount / 10));

    if (challenge.saved >= challenge.target) {
        challenge.saved = challenge.target;
        challenge.status = "completed";

        alert("Amazing! You completed your savings mission! 🏆");
    }

    saveChallenges(challenges);

    displayChallenges();

    updateDashboard();

}

function displayChallenges() {

    const container = document.getElementById("activeChallenges");

    const challenges = getChallenges();

    const active = challenges.filter(function(challenge) {
        return challenge.status === "active" ||
               challenge.status === "completed";
    });

    container.innerHTML = "<h3>🏆 My Active Challenges</h3>";

    if (active.length === 0) {

        container.innerHTML +=
            "<p>You haven't started any challenges yet.</p>";

        return;
    }

    active.forEach(function(challenge) {

        const percentage = Math.min(
            (challenge.saved / challenge.target) * 100,
            100
        );

        const card = document.createElement("div");

        card.className = "active-challenge";

        const title = document.createElement("h4");
        title.textContent = challenge.name;

        const progressText = document.createElement("p");
        progressText.textContent =
            `KSh ${challenge.saved.toLocaleString()} saved of KSh ${challenge.target.toLocaleString()}`;

        const progress = document.createElement("div");
        progress.className = "challenge-progress";

        const fill = document.createElement("div");
        fill.className = "challenge-progress-fill";
        fill.style.width = percentage + "%";

        progress.appendChild(fill);

        card.appendChild(title);
        card.appendChild(progressText);
        card.appendChild(progress);

        if (challenge.status === "completed") {

            const completed = document.createElement("strong");
            completed.textContent = "🏆 Challenge Completed!";
            card.appendChild(completed);

        } else {

            const button = document.createElement("button");

            button.className = "contribute-btn";
            button.textContent = "Add Savings";

            button.addEventListener("click", function() {
                contributeToChallenge(challenge.id);
            });

            card.appendChild(button);

        }

        container.appendChild(card);

    });

}

document.addEventListener("DOMContentLoaded", function() {
    displayChallenges();
});
// MONEY MISSIONS REWARD ENGINE

const levels = [
    { xp: 0, name: "Beginner Saver" },
    { xp: 100, name: "Smart Saver" },
    { xp: 250, name: "Money Explorer" },
    { xp: 500, name: "Savings Champion" },
    { xp: 1000, name: "Money Master" }
];

const availableBadges = [
    {
        id: "first_save",
        name: "First Step",
        icon: "🌱",
        description: "Make your first savings contribution.",
        condition: xp => xp >= 10
    },
    {
        id: "hundred",
        name: "Century Saver",
        icon: "💯",
        description: "Earn 100 XP.",
        condition: xp => xp >= 100
    },
    {
        id: "champion",
        name: "Champion",
        icon: "🏆",
        description: "Earn 500 XP.",
        condition: xp => xp >= 500
    },
    {
        id: "master",
        name: "Money Master",
        icon: "💎",
        description: "Earn 1,000 XP.",
        condition: xp => xp >= 1000
    }
];

function awardXP(points) {

    const rewards = getRewards();

    rewards.xp += points;

    availableBadges.forEach(function(badge) {

        const alreadyUnlocked = rewards.badges.includes(badge.id);

        if (!alreadyUnlocked && badge.condition(rewards.xp)) {

            rewards.badges.push(badge.id);

            alert("🎉 New badge unlocked: " + badge.name);

        }

    });

    saveRewards(rewards);

    updateRewardsDisplay();

}

function updateRewardsDisplay() {

    const rewards = getRewards();

    const currentLevel = [...levels]
        .reverse()
        .find(level => rewards.xp >= level.xp);

    const nextLevel = levels.find(
        level => rewards.xp < level.xp
    );

    document.getElementById("playerLevel").textContent =
        "Level " + (levels.indexOf(currentLevel) + 1) +
        " - " + currentLevel.name;

    document.getElementById("playerXP").textContent =
        rewards.xp + " XP earned";

    let percentage = 100;

    if (nextLevel) {

        const previousLevelXP = currentLevel.xp;

        percentage =
            ((rewards.xp - previousLevelXP) /
            (nextLevel.xp - previousLevelXP)) * 100;

        document.getElementById("xpNextLevel").textContent =
            (nextLevel.xp - rewards.xp) +
            " XP needed for the next level.";

    } else {

        document.getElementById("xpNextLevel").textContent =
            "Congratulations! You've reached the highest level.";

    }

    document.getElementById("xpProgressFill").style.width =
        percentage + "%";

    displayBadges(rewards);
}

function displayBadges(rewards) {

    const container =
        document.getElementById("badgesContainer");

    container.innerHTML = "";

    const unlocked = availableBadges.filter(
        badge => rewards.badges.includes(badge.id)
    );

    if (unlocked.length === 0) {

        container.textContent =
            "No badges unlocked yet. Start saving!";

        return;
    }

    unlocked.forEach(function(badge) {

        const card = document.createElement("div");

        card.className = "badge";

        const icon = document.createElement("div");
        icon.className = "badge-icon";
        icon.textContent = badge.icon;

        const title = document.createElement("h4");
        title.textContent = badge.name;

        const description = document.createElement("p");
        description.textContent = badge.description;

        card.appendChild(icon);
        card.appendChild(title);
        card.appendChild(description);

        container.appendChild(card);

    });

}

document.addEventListener("DOMContentLoaded", function() {
    updateRewardsDisplay();
});

// ====================================
// MONEY MISSIONS - FINANCIAL REPORTS
// ====================================

let incomeExpenseChart = null;
let categoryChart = null;

function updateFinancialReports() {

    const transactions = getTransactions();

    let income = 0;
    let expenses = 0;

    const categories = {};

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {

            income += transaction.amount;

        } else {

            expenses += transaction.amount;

            categories[transaction.category] =
                (categories[transaction.category] || 0)
                + transaction.amount;

        }

    });

    const balance = income - expenses;

    document.getElementById("reportIncome").textContent =
        formatMoney(income);

    document.getElementById("reportExpenses").textContent =
        formatMoney(expenses);

    document.getElementById("reportBalance").textContent =
        formatMoney(balance);

    if (typeof Chart === "undefined") {
        return;
    }

    createIncomeExpenseChart(income, expenses);

    createCategoryChart(categories);

}

function createIncomeExpenseChart(income, expenses) {

    const canvas =
        document.getElementById("incomeExpenseChart");

    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }

    incomeExpenseChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: ["Income", "Expenses"],

            datasets: [{

                label: "Amount (KSh)",

                data: [income, expenses],

                backgroundColor: [
                    "#35C98A",
                    "#D14D65"
                ],

                borderRadius: 8

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {

                y: {
                    beginAtZero: true
                }

            }

        }

    });

}

function createCategoryChart(categories) {

    const canvas =
        document.getElementById("categoryChart");

    if (categoryChart) {
        categoryChart.destroy();
    }

    const labels = Object.keys(categories);

    const values = Object.values(categories);

    categoryChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: labels.length ? labels : ["No expenses yet"],

            datasets: [{

                data: values.length ? values : [1],

                backgroundColor: [
                    "#7655D9",
                    "#35C98A",
                    "#F4B942",
                    "#D14D65",
                    "#4B91D1",
                    "#B99AFF",
                    "#E68C45",
                    "#52B6B0"
                ],

                borderWidth: 2

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: {
                    position: "bottom"
                }

            }

        }

    });

}

document.addEventListener("DOMContentLoaded", function() {

    updateFinancialReports();

});
// EXPORT APPLICATION DATA
function exportData() {

    const backup = {
        transactions: getTransactions(),
        challenges: getChallenges(),
        rewards: getRewards(),
        backupDate: new Date().toISOString(),
        application: "Money Missions"
    };

    const data = JSON.stringify(backup, null, 4);

    const blob = new Blob([data], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Money_Missions_Backup.json";

    link.click();

    URL.revokeObjectURL(url);

    alert("Your Money Missions backup has been downloaded!");
}


// RESTORE APPLICATION DATA
function restoreData() {

    const fileInput = document.getElementById("restoreFile");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please select a backup file first.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {

        try {

            const backup = JSON.parse(event.target.result);

            if (
                backup.application !== "Money Missions" ||
                !Array.isArray(backup.transactions) ||
                !Array.isArray(backup.challenges) ||
                !backup.rewards ||
                typeof backup.rewards.xp !== "number" ||
                !Array.isArray(backup.rewards.badges)
            ) {
                alert("Invalid Money Missions backup file.");
                return;
            }

            if (!confirm("Restoring this backup will replace your current app data. Continue?")) {
                return;
            }

            saveTransactions(backup.transactions);
            saveChallenges(backup.challenges);
            saveRewards(backup.rewards);

            alert("Your backup has been restored!");

            location.reload();

        } catch (error) {

            alert("Could not restore this file. Please select a valid backup.");

        }
    };

    reader.readAsText(file);
}


// RESET APPLICATION DATA
function resetAppData() {

    const confirmed = confirm(
        "WARNING: This will permanently delete your transactions, challenges and rewards from this browser. Have you downloaded a backup?"
    );

    if (!confirmed) {
        return;
    }

    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(CHALLENGE_KEY);
    localStorage.removeItem(REWARD_KEY);

    alert("Money Missions data has been reset.");

    location.reload();
}
// REGISTER SERVICE WORKER

if ("serviceWorker" in navigator) {

    window.addEventListener("load", function() {

        navigator.serviceWorker.register("./service-worker.js")
            .then(function() {
                console.log("Money Missions is ready for offline use.");
            })
            .catch(function(error) {
                console.log("Service Worker registration failed:", error);
            });

    });

}