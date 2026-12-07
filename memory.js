
const images = [
    "images/lipstick.jpg",
    "images/mascara.jpg",
    "images/blush.jpg",
    "images/foundation.jpg",
    "images/eyeshadow.jpg",
    "images/lipgloss.jpg",
    "images/concealer.jpg",
    "images/eyeliner.jpg",
    "images/bronzer.jpg",
    "images/highlighter.jpg",
    "images/sponge.jpg",
    "images/brush.jpg"
];

const difficulty = document.getElementById("difficulty");
const pairs = document.getElementById("pairs");
const startButton = document.getElementById("startButton");
const gameBoard = document.getElementById("gameBoard");
const timer = document.getElementById("timer");
const scoreDisplay = document.getElementById("score");
const message = document.getElementById("message");
const leaderboard = document.getElementById("leaderboard");

let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let score = 0;
let timeLeft = 0;
let timerInterval;
let canFlip = false;
let startTime = 0;
let totalTime = 0;
let previousOvertime = 0;

function shuffleCards(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function createCards(pairCount) {
    const selectedImages = images.slice(0, pairCount);
    cards = shuffleCards([...selectedImages, ...selectedImages]);
}

function displayCards() {
    gameBoard.innerHTML = "";

    let row;

    cards.forEach(function (image, index) {
        if (index % 4 === 0) {
            row = gameBoard.insertRow();
        }

        const cell = row.insertCell();
        const picture = document.createElement("img");

        picture.src = image;
        picture.alt = "Makeup product";
        picture.className = "cardImage";

        cell.appendChild(picture);
    });
}

function updateTimer() {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);

    timeLeft = Math.max(0, totalTime - elapsed);
    timer.textContent = timeLeft;

    const overtime = Math.max(0, elapsed - totalTime);

    if (overtime > previousOvertime) {
        score -= overtime - previousOvertime;
        previousOvertime = overtime;

        scoreDisplay.textContent = score;
        message.textContent = "Overtime! Keep matching!";
    }
}

function startTimer() {
    if (difficulty.value === "3") {
        totalTime = 120;
    } else if (difficulty.value === "5") {
        totalTime = 150;
    } else {
        totalTime = 180;
    }

    timeLeft = totalTime;
    timer.textContent = timeLeft;

    startTime = Date.now();
    previousOvertime = 0;

    clearInterval(timerInterval);

    timerInterval = setInterval(updateTimer, 1000);
}

function hideCards() {
    const cells = gameBoard.querySelectorAll("td");

    cells.forEach(function (cell, index) {
        cell.textContent = index + 1;
        cell.className = "hiddenCard";

        cell.onclick = function () {
            flipCard(cell, index);
        };
    });

    canFlip = true;
    message.textContent = "Find the matching pairs!";
}

function flipCard(cell, index) {
    if (!canFlip || cell.className !== "hiddenCard") {
        return;
    }

    cell.className = "";
    cell.textContent = "";

    const picture = document.createElement("img");

    picture.src = cards[index];
    picture.alt = "Makeup product";
    picture.className = "cardImage";

    cell.appendChild(picture);

    flippedCards.push({ cell, index });

    if (flippedCards.length === 2) {
        canFlip = false;
        checkMatch();
    }
}

function checkMatch() {
    const first = flippedCards[0];
    const second = flippedCards[1];

    if (cards[first.index] === cards[second.index]) {
        score += 10;
        matchedPairs++;

        message.textContent = "Correct match!";

        flippedCards = [];

        if (matchedPairs === cards.length / 2) {
            endGame();
        } else {
            canFlip = true;
        }
    } else {
        score -= 5;

        message.textContent = "Not a match. Try again!";

        setTimeout(function () {
            first.cell.textContent = first.index + 1;
            first.cell.className = "hiddenCard";

            second.cell.textContent = second.index + 1;
            second.cell.className = "hiddenCard";

            flippedCards = [];
            canFlip = true;
        }, 1000);
    }

    scoreDisplay.textContent = score;
}

function getScores() {
    try {
        const savedScores = localStorage.getItem("makeupScores");
        const scores = savedScores ? JSON.parse(savedScores) : [];

        if (!Array.isArray(scores)) {
            return [];
        }

        return scores.filter(function (entry) {
            return entry &&
                typeof entry.name === "string" &&
                entry.name.trim() !== "" &&
                Number.isFinite(entry.score);
        }).sort(function (a, b) {
            return b.score - a.score;
        }).slice(0, 5);

    } catch (error) {
        return [];
    }
}

function displayLeaderboard() {
    const scores = getScores();

    leaderboard.innerHTML = "";

    scores.forEach(function (entry) {
        const item = document.createElement("li");

        item.textContent = entry.name + " - " + entry.score + " points";

        leaderboard.appendChild(item);
    });
}

function saveScore() {
    let scores = getScores();

    if (scores.length < 5 || score > scores[4].score) {
        const name = prompt("Enter your name for the leaderboard:");

        if (name === null || name.trim() === "") {
            return;
        }

        scores.push({
            name: name.trim(),
            score: score
        });

        scores.sort(function (a, b) {
            return b.score - a.score;
        });

        scores = scores.slice(0, 5);

        try {
            localStorage.setItem("makeupScores", JSON.stringify(scores));
            displayLeaderboard();
        } catch (error) {
            message.textContent += " Your score could not be saved.";
        }
    }
}

function endGame() {
    updateTimer();
    clearInterval(timerInterval);

    canFlip = false;

    scoreDisplay.textContent = score;
    message.textContent = "Game completed! Final score: " + score;

    startButton.disabled = false;
    difficulty.disabled = false;
    pairs.disabled = false;

    startButton.textContent = "Play Again";

    saveScore();
}

startButton.addEventListener("click", function () {
    clearInterval(timerInterval);

    score = 0;
    matchedPairs = 0;
    flippedCards = [];
    timeLeft = 0;
    previousOvertime = 0;

    scoreDisplay.textContent = 0;
    timer.textContent = 0;

    canFlip = false;
    startButton.disabled = true;
    difficulty.disabled = true;
    pairs.disabled = true;

    createCards(Number(pairs.value));
    displayCards();

    message.textContent = "Memorize the pictures!";

    setTimeout(function () {
        hideCards();
        startTimer();
    }, Number(difficulty.value) * 1000);
});

displayLeaderboard();
