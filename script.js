class TicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.playerSymbol = 'X';
        this.aiSymbol = 'O';
        this.difficulty = 'medium';
        
        // Initialize scores from localStorage or default to zero
        this.scores = JSON.parse(localStorage.getItem('ticTacToeScores')) || {
            player: 0,
            ai: 0,
            ties: 0
        };
        
        // Initialize history from localStorage
        this.history = JSON.parse(localStorage.getItem('ticTacToeHistory')) || [];
        
        this.init();
    }

    init() {
        this.createBoard();
        this.setupEventListeners();
        this.updateStatus();
        this.updateScores();
        this.updateHistoryDisplay();
    }

    createBoard() {
        const boardGrid = document.querySelector('.board-grid');
        boardGrid.innerHTML = '';
        
        this.board.forEach((cell, index) => {
            const cellElement = document.createElement('div');
            cellElement.className = 'cell';
            cellElement.dataset.index = index;
            
            if (cell) {
                cellElement.textContent = cell;
                cellElement.classList.add(cell.toLowerCase());
                cellElement.classList.add('disabled');
            }
            
            cellElement.addEventListener('click', () => this.handleCellClick(index));
            boardGrid.appendChild(cellElement);
        });
    }

    setupEventListeners() {
        // Player selection
        document.getElementById('playX').addEventListener('click', () => this.selectPlayer('X'));
        document.getElementById('playO').addEventListener('click', () => this.selectPlayer('O'));
        
        // Difficulty selection
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.resetGame();
        });
        
        // New game button
        document.getElementById('newGame').addEventListener('click', () => this.resetGame());
        
        // Reset scores button
        document.getElementById('resetScores').addEventListener('click', () => {
            this.showResetConfirm();
        });
        
        // Game over modal buttons
        document.getElementById('playAgain').addEventListener('click', () => {
            this.resetGame();
            this.hideModal();
        });
        
        document.getElementById('closeModal').addEventListener('click', () => {
            this.hideModal();
        });
        
        // Reset confirmation modal buttons
        document.getElementById('confirmReset').addEventListener('click', () => {
            this.resetScores();
            this.hideResetConfirm();
        });
        
        document.getElementById('cancelReset').addEventListener('click', () => {
            this.hideResetConfirm();
        });
        
        // Close modals when clicking outside
        document.getElementById('resetConfirmModal').addEventListener('click', (e) => {
            if (e.target.id === 'resetConfirmModal') {
                this.hideResetConfirm();
            }
        });
        
        document.getElementById('gameOverModal').addEventListener('click', (e) => {
            if (e.target.id === 'gameOverModal') {
                this.hideModal();
            }
        });
        
        // Close modals with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideModal();
                this.hideResetConfirm();
            }
        });
    }

    selectPlayer(symbol) {
        this.playerSymbol = symbol;
        this.aiSymbol = symbol === 'X' ? 'O' : 'X';
        
        // Update UI
        document.querySelectorAll('.player-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`play${symbol}`).classList.add('active');
        
        // Update current player display
        document.getElementById('currentPlayer').textContent = symbol;
        
        // Reset game with new settings
        this.resetGame();
        
        // If AI goes first
        if (symbol === 'O') {
            setTimeout(() => this.aiMove(), 500);
        }
    }

    handleCellClick(index) {
        if (!this.gameActive || this.board[index] !== '') return;
        
        this.makeMove(index, this.playerSymbol);
        
        if (this.gameActive && !this.checkGameOver()) {
            setTimeout(() => this.aiMove(), 500);
        }
    }

    makeMove(index, symbol) {
        this.board[index] = symbol;
        this.updateBoard();
        
        const gameOver = this.checkGameOver();
        if (gameOver) {
            this.handleGameOver(gameOver);
        } else {
            this.currentPlayer = symbol === 'X' ? 'O' : 'X';
            this.updateStatus();
        }
    }

    aiMove() {
        if (!this.gameActive) return;
        
        let moveIndex;
        
        switch(this.difficulty) {
            case 'easy':
                moveIndex = this.getRandomMove();
                break;
            case 'medium':
                moveIndex = this.getMediumMove();
                break;
            case 'hard':
                moveIndex = this.getBestMove();
                break;
            default:
                moveIndex = this.getRandomMove();
        }
        
        if (moveIndex !== -1) {
            this.makeMove(moveIndex, this.aiSymbol);
        }
    }

    getRandomMove() {
        const emptyCells = this.board
            .map((cell, index) => cell === '' ? index : -1)
            .filter(index => index !== -1);
        
        return emptyCells.length > 0 
            ? emptyCells[Math.floor(Math.random() * emptyCells.length)]
            : -1;
    }

    getMediumMove() {
        // Try to win if possible
        let winningMove = this.findWinningMove(this.aiSymbol);
        if (winningMove !== -1) return winningMove;
        
        // Block player if they can win
        let blockingMove = this.findWinningMove(this.playerSymbol);
        if (blockingMove !== -1) return blockingMove;
        
        // 50% chance to make optimal move, 50% random
        return Math.random() > 0.5 ? this.getBestMove() : this.getRandomMove();
    }

    getBestMove() {
        // Minimax algorithm for optimal play
        let bestScore = -Infinity;
        let bestMove = -1;
        
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = this.aiSymbol;
                let score = this.minimax(this.board, 0, false);
                this.board[i] = '';
                
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
        
        return bestMove;
    }

    minimax(board, depth, isMaximizing) {
        const winner = this.checkWinner(board);
        
        if (winner === this.aiSymbol) return 10 - depth;
        if (winner === this.playerSymbol) return depth - 10;
        if (this.isBoardFull(board)) return 0;
        
        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = this.aiSymbol;
                    let score = this.minimax(board, depth + 1, false);
                    board[i] = '';
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = this.playerSymbol;
                    let score = this.minimax(board, depth + 1, true);
                    board[i] = '';
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    findWinningMove(symbol) {
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = symbol;
                if (this.checkWinner(this.board) === symbol) {
                    this.board[i] = '';
                    return i;
                }
                this.board[i] = '';
            }
        }
        return -1;
    }

    checkGameOver() {
        const winner = this.checkWinner(this.board);
        if (winner) {
            this.highlightWinningCells(winner);
            return winner;
        }
        if (this.isBoardFull(this.board)) return 'draw';
        return null;
    }

    checkWinner(board) {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        
        for (const pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        
        return null;
    }

    highlightWinningCells(winner) {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        
        for (const pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c] && this.board[a] === winner) {
                pattern.forEach(index => {
                    const cell = document.querySelector(`.cell[data-index="${index}"]`);
                    cell.classList.add('winning-cell');
                });
                break;
            }
        }
    }

    isBoardFull(board) {
        return board.every(cell => cell !== '');
    }

    handleGameOver(result) {
        this.gameActive = false;
        
        // Update scores
        if (result === 'draw') {
            this.scores.ties++;
        } else if (result === this.playerSymbol) {
            this.scores.player++;
        } else {
            this.scores.ai++;
        }
        
        // Update scores display and save
        this.updateScores();
        
        // Add to history
        this.addToHistory(result);
        
        // Show modal
        setTimeout(() => this.showGameOverModal(result), 500);
    }

    showGameOverModal(result) {
        const modal = document.getElementById('gameOverModal');
        const title = document.getElementById('modalTitle');
        const message = document.getElementById('modalMessage');
        
        if (result === 'draw') {
            title.textContent = "It's a Draw!";
            message.textContent = "The game ended in a tie. Try again!";
        } else if (result === this.playerSymbol) {
            title.textContent = "You Win! 🎉";
            message.textContent = `Congratulations! You defeated the AI as ${this.playerSymbol}!`;
        } else {
            title.textContent = "AI Wins! 🤖";
            message.textContent = `The AI outsmarted you this time as ${this.aiSymbol}!`;
        }
        
        modal.style.display = 'flex';
    }

    hideModal() {
        const modal = document.getElementById('gameOverModal');
        modal.style.display = 'none';
    }

    showResetConfirm() {
        const modal = document.getElementById('resetConfirmModal');
        modal.style.display = 'flex';
    }

    hideResetConfirm() {
        const modal = document.getElementById('resetConfirmModal');
        modal.style.display = 'none';
    }

    resetScores() {
        // Reset scores to zero
        this.scores = {
            player: 0,
            ai: 0,
            ties: 0
        };
        
        // Clear history
        this.history = [];
        
        // Clear localStorage
        localStorage.removeItem('ticTacToeScores');
        localStorage.removeItem('ticTacToeHistory');
        
        // Update displays
        this.updateScores();
        this.updateHistoryDisplay();
        
        // Add animation effect
        this.animateReset();
        
        // Show success message
        this.showResetSuccess();
    }

    animateReset() {
        // Animate score elements
        const scoreValues = document.querySelectorAll('.score-value');
        scoreValues.forEach(score => {
            score.style.transform = 'scale(0.5)';
            score.style.opacity = '0.5';
            score.style.transition = 'all 0.3s ease';
            
            setTimeout(() => {
                score.style.transform = 'scale(1)';
                score.style.opacity = '1';
            }, 300);
        });
    }

    showResetSuccess() {
        // Create a temporary success message
        const successMsg = document.createElement('div');
        successMsg.className = 'reset-success-message';
        successMsg.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>Scores and history reset successfully!</span>
        `;
        
        document.body.appendChild(successMsg);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (successMsg.parentNode) {
                successMsg.parentNode.removeChild(successMsg);
            }
        }, 3000);
    }

    addToHistory(winner) {
        const date = new Date().toLocaleTimeString();
        const gameData = {
            winner: winner,
            date: date,
            playerSymbol: this.playerSymbol,
            aiSymbol: this.aiSymbol,
            difficulty: this.difficulty
        };
        
        // Add to history array
        this.history.unshift(gameData);
        
        // Keep only last 10 games
        if (this.history.length > 10) {
            this.history = this.history.slice(0, 10);
        }
        
        // Save to localStorage
        localStorage.setItem('ticTacToeHistory', JSON.stringify(this.history));
        
        // Update display
        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        const historyList = document.getElementById('historyList');
        historyList.innerHTML = '';
        
        this.history.forEach((game, index) => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            let resultText;
            if (game.winner === 'draw') {
                resultText = `<span class="history-winner draw">Draw</span>`;
            } else if (game.winner === game.playerSymbol) {
                resultText = `<span class="history-winner x">Player (${game.winner})</span>`;
            } else {
                resultText = `<span class="history-winner o">AI (${game.winner})</span>`;
            }
            
            historyItem.innerHTML = `
                <span>Game ${index + 1}</span>
                ${resultText}
                <span>${game.date}</span>
            `;
            
            historyList.appendChild(historyItem);
        });
    }

    updateBoard() {
        const cells = document.querySelectorAll('.cell');
        cells.forEach((cell, index) => {
            const symbol = this.board[index];
            cell.textContent = symbol;
            cell.className = 'cell';
            
            if (symbol) {
                cell.classList.add(symbol.toLowerCase());
                cell.classList.add('disabled');
            }
        });
    }

    updateStatus() {
        const status = document.getElementById('gameStatus');
        
        if (!this.gameActive) {
            status.textContent = "Game Over! Click 'New Game' to play again.";
            return;
        }
        
        if ((this.currentPlayer === this.playerSymbol && this.playerSymbol === 'X') ||
            (this.currentPlayer === this.aiSymbol && this.playerSymbol === 'O')) {
            status.textContent = "Your turn! Make your move.";
        } else {
            status.textContent = "AI is thinking...";
        }
    }

    updateScores() {
        document.getElementById('playerScore').textContent = this.scores.player;
        document.getElementById('aiScore').textContent = this.scores.ai;
        document.getElementById('tieScore').textContent = this.scores.ties;
        
        // Save to localStorage
        localStorage.setItem('ticTacToeScores', JSON.stringify(this.scores));
        
        // Add animation
        this.animateScoreUpdate();
    }

    animateScoreUpdate() {
        const scores = document.querySelectorAll('.score-value');
        scores.forEach(score => {
            score.style.transform = 'scale(1.2)';
            setTimeout(() => {
                score.style.transform = 'scale(1)';
            }, 300);
        });
    }

    resetGame() {
        this.board = Array(9).fill('');
        this.gameActive = true;
        this.currentPlayer = 'X';
        
        // Reset board UI
        this.createBoard();
        this.updateStatus();
        
        // Remove winning cell highlights
        document.querySelectorAll('.winning-cell').forEach(cell => {
            cell.classList.remove('winning-cell');
        });
        
        // If player is O, AI goes first
        if (this.playerSymbol === 'O') {
            setTimeout(() => this.aiMove(), 500);
        }
    }
}

// Add reset success message styles
const resetSuccessStyle = document.createElement('style');
resetSuccessStyle.textContent = `
    .reset-success-message {
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(45deg, #20B2AA, #00CED1);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 1000;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        animation: slideIn 0.3s ease, slideOut 0.3s ease 2.7s;
    }
    
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(resetSuccessStyle);

// Initialize the game when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log("Tic Tac Toe initialized!");
    new TicTacToe();
});