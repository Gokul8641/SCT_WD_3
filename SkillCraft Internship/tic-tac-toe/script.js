const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const resetBtn = document.getElementById("resetBtn");
const playerModeBtn = document.getElementById("playerMode");
const computerModeBtn = document.getElementById("computerMode");

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let running = false;
let vsComputer = false;

const winPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

playerModeBtn.addEventListener("click", () => startGame(false));
computerModeBtn.addEventListener("click", () => startGame(true));
resetBtn.addEventListener("click", resetGame);

function startGame(vsAI) {
  vsComputer = vsAI;
  board.fill("");
  cells.forEach((cell) => (cell.textContent = ""));
  currentPlayer = "X";
  running = true;
  statusText.textContent = "Player X's Turn";
  cells.forEach((cell) => cell.addEventListener("click", cellClicked));
}

function cellClicked() {
  const index = this.dataset.index;
  if (board[index] !== "" || !running) return;

  board[index] = currentPlayer;
  this.textContent = currentPlayer;

  if (checkWinner()) {
    statusText.textContent = `${currentPlayer} Wins!`;
    running = false;
  } else if (!board.includes("")) {
    statusText.textContent = "Draw!";
    running = false;
  } else {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.textContent = `Player ${currentPlayer}'s Turn`;

    // Computer move
    if (vsComputer && currentPlayer === "O" && running) {
      setTimeout(computerMove, 500);
    }
  }
}

function computerMove() {
  let emptyIndices = board.map((v, i) => (v === "" ? i : null)).filter((v) => v !== null);
  const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  board[randomIndex] = "O";
  cells[randomIndex].textContent = "O";

  if (checkWinner()) {
    statusText.textContent = "Computer Wins!";
    running = false;
  } else if (!board.includes("")) {
    statusText.textContent = "Draw!";
    running = false;
  } else {
    currentPlayer = "X";
    statusText.textContent = `Player X's Turn`;
  }
}

function checkWinner() {
  return winPatterns.some((pattern) => {
    const [a, b, c] = pattern;
    return board[a] && board[a] === board[b] && board[a] === board[c];
  });
}

function resetGame() {
  board.fill("");
  cells.forEach((cell) => (cell.textContent = ""));
  currentPlayer = "X";
  statusText.textContent = "Player X's Turn";
  running = true;
}
