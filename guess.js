
let secretNumber = Math.floor(Math.random() * 100) + 1;
let remainingGuesses = 10;

const correctSound = new Audio("sounds/correct.mp3");
const incorrectSound = new Audio("sounds/incorrect.mp3");

const guessInput = document.getElementById("guess");
const guessButton = document.getElementById("guessButton");
const feedback = document.getElementById("feedback");
const remaining = document.getElementById("remaining");

function restartGame() {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    remainingGuesses = 10;
    remaining.textContent = remainingGuesses;
    guessInput.value = "";
}

guessButton.addEventListener("click", function () {
    const guess = Number(guessInput.value);

    if (guessInput.value.trim() === "" ||
        !Number.isInteger(guess) ||
        guess < 1 || guess > 100) {
        feedback.textContent = "Enter a whole number between 1 and 100.";
        return;
    }

    remainingGuesses--;
    remaining.textContent = remainingGuesses;

    if (guess === secretNumber) {
        correctSound.play();
        feedback.textContent = "Correct! A new game has started.";
        restartGame();
    } else if (remainingGuesses === 0) {
        incorrectSound.play();
        feedback.textContent = "Out of guesses! The number was "
            + secretNumber + ". A new game has started.";
        restartGame();
    } else if (guess > secretNumber) {
        incorrectSound.play();
        feedback.textContent = "Too high!";
    } else {
        incorrectSound.play();
        feedback.textContent = "Too low!";
    }

    guessInput.value = "";
});

function updateClock() {
    document.getElementById("clock").textContent =
        new Date().toLocaleTimeString();
}

updateClock();
setInterval(updateClock, 1000);
