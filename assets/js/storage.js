// MONEY MISSIONS STORAGE

const STORAGE_KEY = "moneyMissionsTransactions";
const CHALLENGE_KEY = "moneyMissionsChallenges";

function getTransactions() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveTransactions(transactions) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transactions)
    );
}

function getChallenges() {
    return JSON.parse(localStorage.getItem(CHALLENGE_KEY)) || [];
}

function saveChallenges(challenges) {
    localStorage.setItem(
        CHALLENGE_KEY,
        JSON.stringify(challenges)
    );
}
const REWARD_KEY = "moneyMissionsRewards";

function getRewards() {
    return JSON.parse(localStorage.getItem(REWARD_KEY)) || {
        xp: 0,
        badges: []
    };
}

function saveRewards(rewards) {
    localStorage.setItem(
        REWARD_KEY,
        JSON.stringify(rewards)
    );
}