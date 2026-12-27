const gameBoard = document.querySelector("#game-board");
const newGameButton = document.querySelector("#restart-btn");
const tryAgainButton = document.querySelector("#try-again-btn");
const keepPlayingButton = document.querySelector("#keep-playing-btn");
const winRestartButton = document.querySelector("#win-restart-btn");
let touchStartX = 0;
let touchStartY = 0;

const boardSize = 4;

const board = [
    [0,0,0,0],
    [0,0,0,0],
    [0,0,0,0],
    [0,0,0,0]
];

let score = 0;
let gameOver = false;
let hasWon = false;
let keepPlaying = false;
let bestScore = Number(localStorage.getItem("bestScore")) || 0;

function renderBoard() {
    gameBoard.innerHTML = "";
    for (let row = 0; row<boardSize; row++) {
        for (let col = 0; col<boardSize;col++){
            const tile = document.createElement('div');
            tile.classList.add('tile');
            const value = board[row][col];
            if (value !== 0) {
                tile.innerText = value;
                if (value > 2048) {
                tile.classList.add("tile-super");
                } else {
                tile.classList.add(`tile-${value}`);
                }
            }
            gameBoard.appendChild(tile);
        }

    }
}

function hasEmptyTile() {
    for (let row=0; row<boardSize; row++){
        for (let col=0; col<boardSize; col++){
            if (board[row][col] === 0) {
                return true;
            }
        }
    }
    return false;
}

function hasBoardChanged(oldBoard) {
    for (let row=0; row<boardSize; row++){
        for (let col=0; col<boardSize; col++){
            if (board[row][col] !== oldBoard[row][col]) {
                return true;
            }
        }
    }
    return false;
}

function getTwoOrFour(chanceOfTwo = 0.9) {
  return Math.random() < chanceOfTwo ? 2 : 4;
}

function addRandomTile() {
    if(!hasEmptyTile()){
        return;
    }
    while(true) {
    const row = Math.floor(Math.random()*boardSize);
    const col = Math.floor(Math.random()*boardSize);
    if (board[row][col] === 0) {
        board[row][col] = getTwoOrFour();
        break;
        }
    }
}

function slideRow(row) {
    const filteredRow = row.filter(num => num !== 0);
    while(filteredRow.length < row.length){
        filteredRow.push(0);
    }
    return filteredRow;
}

function mergeRow(row) {
    for (let i=0; i < row.length - 1; i++) {
        if (row[i] !== 0 && row[i]===row[i+1]){
            row[i] = row[i] + row[i+1];
            row[i+1] = 0;
            score += row[i];
        }
    }
    return row;
}

function moveLeft() {
    for (let i = 0; i < board.length; i++) {
        const slidedRow = slideRow(board[i])
        const mergedRow = mergeRow(slidedRow)
        const finalRow = slideRow(mergedRow)
        board[i] = finalRow
    }
}

function moveRight() {
    for(let i=0; i < board.length; i++) {
        const reversedRow = [...board[i]].reverse();
        const slidedRow = slideRow(reversedRow)
        const mergedRow = mergeRow(slidedRow)
        const finalRow = slideRow(mergedRow)
        board[i] = finalRow.reverse()
    }
}

function getColumn(colIndex) {
    const column = []
    for(let i = 0; i<board.length; i++){
        column.push(board[i][colIndex]);
        }
    return column
}

function setColumn(colIndex,column) {
    for(let i = 0; i < board.length; i++) {
        board[i][colIndex] = column[i];
    }
}

function moveUp(){
    for(let i = 0; i<board.length; i++){
        const column = getColumn(i);
        const slidedColumn = slideRow(column)
        const mergedColumn = mergeRow(slidedColumn)
        const finalColumn = slideRow(mergedColumn)
        setColumn(i,finalColumn)
    }
}

function moveDown(){
    for(let i = 0; i<board.length; i++){
        const column = getColumn(i);
        const reverseColumn = column.reverse();
        const slidedColumn = slideRow(reverseColumn);
        const mergedColumn = mergeRow(slidedColumn);
        const finalColumn = slideRow(mergedColumn);
        const reversedColumn = finalColumn.reverse();
        setColumn(i,reversedColumn)
    }
}

function executeMove(moveFunction) {
    if (gameOver || (hasWon && !keepPlaying)) {
        return;
    }
    const oldBoard = structuredClone(board);
    moveFunction();
    if (hasBoardChanged(oldBoard)) {
        addRandomTile();
        renderBoard();
        updateScore();
    }
    if (hasWonGame() && !hasWon) {
        hasWon = true;
        showWinOverlay();
        return;
    }
    if (isGameOver()) {
        gameOver = true;
        showGameOverOverlay();
    }
}

function continueGame() {
    keepPlaying = true;
    hideWinOverlay();

    if (isGameOver()) {
        gameOver = true;
        showGameOverOverlay();
    }
}

function updateScore() {
    const scoreElement = document.querySelector("#score");
    scoreElement.textContent = score;
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("bestScore", bestScore);
    }
    const bestScoreElement = document.querySelector("#best-score");
    bestScoreElement.textContent = bestScore;
}

function resetGame() {
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            board[row][col] = 0;
        }
    }
    score = 0;
    gameOver = false;
    hasWon = false;
    keepPlaying = false;
    hideGameOverOverlay();
    hideWinOverlay();
    addRandomTile();
    addRandomTile();
    renderBoard();
    updateScore();
}

function isGameOver() {
    if (hasEmptyTile()) {
        return false;
    }

    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            const currentValue = board[row][col];
            if (col < boardSize - 1 && currentValue === board[row][col + 1]) {
                return false;
            }
            if (row < boardSize - 1 && currentValue === board[row + 1][col]) {
                return false;
            }
        }
    }

    return true;
}

function hasWonGame() {
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            if (board[row][col] === 2048) {
                return true;
            }
        }
    }
    return false;
}

function hideGameOverOverlay() {
    const overlay = document.querySelector("#game-over-overlay");
    overlay.classList.remove("active");
}

function showGameOverOverlay() {
    const overlay = document.querySelector("#game-over-overlay");
    const finalScoreElement = document.querySelector("#final-score");
    finalScoreElement.textContent = score;
    overlay.classList.add("active");
}

function showWinOverlay() {
    const overlay = document.querySelector("#win-overlay");
    const winningScoreElement = document.querySelector("#winning-score");
    winningScoreElement.textContent = score;
    overlay.classList.add("active");
}

function hideWinOverlay() {
    const overlay = document.querySelector("#win-overlay");
    overlay.classList.remove("active");
}

newGameButton.addEventListener("click", resetGame);
tryAgainButton.addEventListener("click", resetGame);
keepPlayingButton.addEventListener("click", continueGame);
winRestartButton.addEventListener("click", resetGame);

document.addEventListener("keydown", function(e){
    if (e.key === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        executeMove(moveLeft);
    }
    else if (e.key === "ArrowRight" || e.code === "KeyD"){
        e.preventDefault();
        executeMove(moveRight);
    }
    else if (e.key==="ArrowUp" || e.code === "KeyW"){
        e.preventDefault();
        executeMove(moveUp);
    }
    else if (e.key==="ArrowDown" || e.code === "KeyS"){
        e.preventDefault();
        executeMove(moveDown);
    }
})

gameBoard.addEventListener("touchstart",function(e){
    touchStartX = e.touches[0].clientX
    touchStartY = e.touches[0].clientY
})

gameBoard.addEventListener("touchend",function(e){
    const touchEndX = e.changedTouches[0].clientX
    const touchEndY = e.changedTouches[0].clientY

    const deltaX = touchEndX - touchStartX
    const deltaY = touchEndY - touchStartY

    if (Math.abs(deltaX) < 30 && Math.abs(deltaY) < 30) {
        return;
    }

    if (Math.abs(deltaX) > Math.abs(deltaY)) {

        // Horizontal swipe
        if (deltaX > 0) {
            executeMove(moveRight);
        } else {
            executeMove(moveLeft);
        }

    } else {

        // Vertical swipe
        if (deltaY > 0) {
            executeMove(moveDown);
        } else {
            executeMove(moveUp);
        }
    }
});

resetGame();