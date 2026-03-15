// DOM Elements
const coverPage = document.getElementById("coverPage")
const countdownPage = document.getElementById("countdownPage")
const gamePage = document.getElementById("gamePage")
const countdownNumber = document.getElementById("countdownNumber")
const hiScoreValue = document.getElementById("hiScoreValue")
const scoreValue = document.getElementById("scoreValue")
const timeValue = document.getElementById("timeValue")
const gameBoard = document.getElementById("gameBoard")
const tapMessage = document.getElementById("tapMessage")
const pointBarFill = document.getElementById("pointBarFill")
const playAgainMessage = document.getElementById("playAgainMessage")
const endMessage = document.getElementById("endMessage")

// Game State
let currentScore = 0
let hiScore = parseInt(localStorage.getItem("hiScore")) || 0
let timeRemaining = 10
let gameStarted = false
let gameOver = false
let blackTiles = []
let gameTimer = null
let pointBarTimer = null
let currentPointValue = 10

// Initialize high score display
hiScoreValue.textContent = hiScore

// ============ COVER PAGE ============
coverPage.addEventListener("click", startCountdown)

function startCountdown() {
    coverPage.classList.add("hidden")
    countdownPage.classList.remove("hidden")
    
    let count = 3
    countdownNumber.textContent = count
    
    const countdownInterval = setInterval(() => {
        count--
        if (count > 0) {
            countdownNumber.textContent = count
        } else {
            clearInterval(countdownInterval)
            countdownPage.classList.add("hidden")
            gamePage.classList.remove("hidden")
            initializeGame()
        }
    }, 1000)
}

// ============ GAME INITIALIZATION ============
function initializeGame() {
    currentScore = 0
    timeRemaining = 10
    gameStarted = false
    gameOver = false
    blackTiles = []
    
    scoreValue.textContent = currentScore
    timeValue.textContent = timeRemaining
    
    // Clear all tiles
    const cells = gameBoard.querySelectorAll("td")
    cells.forEach(cell => {
        cell.className = ""
        cell.innerHTML = ""
    })
    
    // Place 3 random black tiles
    placeRandomBlackTiles(3)
    
    // Reset point bar
    resetPointBar()
}

function placeRandomBlackTiles(count) {
    const cells = gameBoard.querySelectorAll("td")
    const availableCells = []
    
    cells.forEach((cell, index) => {
        if (!cell.classList.contains("black-tile")) {
            availableCells.push(index)
        }
    })
    
    // Shuffle and pick random positions
    for (let i = availableCells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[availableCells[i], availableCells[j]] = [availableCells[j], availableCells[i]]
    }
    
    const selectedPositions = availableCells.slice(0, count)
    blackTiles = []
    
    selectedPositions.forEach(pos => {
        const cell = cells[pos]
        cell.classList.add("black-tile")
        blackTiles.push(pos)
    })
}

// ============ POINT BAR LOGIC ============
function resetPointBar() {
    currentPointValue = 10
    pointBarFill.style.width = "0%"
    
    if (pointBarTimer) {
        clearInterval(pointBarTimer)
    }
    
    if (gameStarted && !gameOver) {
        pointBarTimer = setInterval(() => {
            if (currentPointValue > 0) {
                currentPointValue--
                // Fill from right to left (increases width)
                pointBarFill.style.width = ((10 - currentPointValue) * 10) + "%"
            }
        }, 100)
    }
}

// ============ GAME TIMER ============
function startGameTimer() {
    gameTimer = setInterval(() => {
        timeRemaining--
        timeValue.textContent = timeRemaining
        
        if (timeRemaining <= 0) {
            endGame()
        }
    }, 1000)
}

// ============ TILE CLICK HANDLING ============
gameBoard.addEventListener("click", function(e) {
    if (gameOver) return
    
    const cell = e.target.closest("td")
    if (!cell) return
    
    if (cell.classList.contains("black-tile")) {
        handleBlackTileClick(cell)
    }
})

function handleBlackTileClick(cell) {
    // First black tile click starts the game
    if (!gameStarted) {
        gameStarted = true
        tapMessage.classList.add("fade-out")
        setTimeout(() => {
            tapMessage.classList.add("hidden")
        }, 500)
        startGameTimer()
        resetPointBar()
    }
    
    // Calculate points based on current point value
    const points = currentPointValue
    currentScore += points
    scoreValue.textContent = currentScore
    
    // Show points on tile
    cell.classList.remove("black-tile")
    cell.classList.add("green-tile")
    
    const pointDisplay = document.createElement("span")
    pointDisplay.className = "point-display"
    pointDisplay.textContent = "+" + points
    cell.appendChild(pointDisplay)
    
    // Remove from blackTiles array
    const cells = gameBoard.querySelectorAll("td")
    const cellIndex = Array.from(cells).indexOf(cell)
    blackTiles = blackTiles.filter(pos => pos !== cellIndex)
    
    // Fade tile back to white and remove point display
    setTimeout(() => {
        cell.classList.remove("green-tile")
    }, 300)
    
    setTimeout(() => {
        pointDisplay.classList.add("fade-out")
    }, 400)
    
    setTimeout(() => {
        pointDisplay.remove()
    }, 900)
    
    // Add new black tile at different position
    if (!gameOver) {
        addNewBlackTile()
        // Reset point bar for next tile
        resetPointBar()
    }
}

function addNewBlackTile() {
    const cells = gameBoard.querySelectorAll("td")
    const availableCells = []
    
    cells.forEach((cell, index) => {
        if (!cell.classList.contains("black-tile") && !cell.classList.contains("green-tile")) {
            availableCells.push(index)
        }
    })
    
    if (availableCells.length > 0) {
        const randomIndex = Math.floor(Math.random() * availableCells.length)
        const newPos = availableCells[randomIndex]
        cells[newPos].classList.add("black-tile")
        blackTiles.push(newPos)
    }
}

// ============ END GAME ============
function endGame() {
    gameOver = true
    
    if (gameTimer) {
        clearInterval(gameTimer)
    }
    if (pointBarTimer) {
        clearInterval(pointBarTimer)
    }
    
    // Remove all black tiles
    const cells = gameBoard.querySelectorAll("td")
    cells.forEach(cell => {
        cell.classList.remove("black-tile")
    })
    
    // Check for new high score
    const isNewHiScore = currentScore > hiScore
    
    if (isNewHiScore) {
        hiScore = currentScore
        localStorage.setItem("hiScore", hiScore)
        hiScoreValue.textContent = hiScore
        
        // Show new high score message
        endMessage.innerHTML = "New<br>HiScore"
        endMessage.className = "end-message new-hiscore"
        endMessage.classList.remove("hidden")
        
        // Play confetti
        playConfetti()
    } else {
        // Show time is up message
        endMessage.innerHTML = "Time<br>is up"
        endMessage.className = "end-message time-up"
        endMessage.classList.remove("hidden")
    }
    
    // Show play again message
    playAgainMessage.classList.remove("hidden")
}

function playConfetti() {
    const duration = 3000
    const end = Date.now() + duration
    
    const frame = () => {
        confetti({
            particleCount: 3,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff']
        })
        confetti({
            particleCount: 3,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff']
        })
        
        if (Date.now() < end) {
            requestAnimationFrame(frame)
        }
    }
    
    frame()
}

