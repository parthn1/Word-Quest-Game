// game.js - Word Quest Game Logic

class WordQuestGame {
    constructor() {
        this.currentPuzzle = null;
        this.letters = [];
        this.selectedLetters = [];
        this.currentWord = '';
        this.foundWords = [];
        this.bonusWordsFound = [];
        this.timerInterval = null;
        this.startTime = null;
        this.coins = 50;
        this.level = 1;
        this.levelsSinceAd = 0;
        
        this.init();
    }

    init() {
        this.setupCanvas();
        this.loadPuzzle();
        this.setupEventListeners();
        this.startTimer();
        this.render();
    }

    loadPuzzle() {
        // Sample puzzle data
        this.currentPuzzle = {
            puzzleId: "medieval_easy_001",
            era: "Medieval Kingdom",
            difficulty: "easy",
            letters: ['K', 'N', 'I', 'G', 'H', 'T', 'C', 'A', 'S', 'L', 'E'],
            solutions: [
                {
                    word: 'KNIGHT',
                    length: 6,
                    position: {row: 0, col: 0},
                    direction: 'horizontal',
                    cluePosition: 1
                },
                {
                    word: 'CASTLE',
                    length: 6,
                    position: {row: 2, col: 0},
                    direction: 'horizontal',
                    cluePosition: 2
                },
                {
                    word: 'KING',
                    length: 4,
                    position: {row: 0, col: 0},
                    direction: 'vertical',
                    cluePosition: 3
                },
                {
                    word: 'LATE',
                    length: 4,
                    position: {row: 2, col: 4},
                    direction: 'vertical',
                    cluePosition: 4
                }
            ],
            bonusWords: ['NIGHT', 'SLING', 'NEST', 'SILK', 'INLET'],
            gridLayout: {
                rows: 6,
                cols: 6,
                cells: [
                    ['K', 'N', 'I', 'G', 'H', 'T'],
                    ['I', '', '', '', '', ''],
                    ['N', 'C', 'A', 'S', 'T', 'L', 'E'],
                    ['G', '', '', '', 'L', ''],
                    ['', '', '', '', 'A', ''],
                    ['', '', '', '', 'T', ''],
                    ['', '', '', '', 'E', '']
                ]
            },
            rewards: {
                baseCoins: 50,
                baseXP: 100,
                bonusWordCoins: 10
            }
        };

        this.letters = [...this.currentPuzzle.letters];
        this.renderGrid();
        this.renderLetterCircle();
        this.updateUI();
    }

    setupCanvas() {
        this.canvas = document.getElementById('letter-circle');
        this.ctx = this.canvas.getContext('2d');
        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
        this.radius = 120;
        this.letterRadius = 30;
        this.letterPositions = [];
    }

    renderGrid() {
        const gridContainer = document.getElementById('crossword-grid');
        const layout = this.currentPuzzle.gridLayout;
        
        gridContainer.style.gridTemplateColumns = `repeat(${layout.cols}, 45px)`;
        gridContainer.innerHTML = '';

        for(let row = 0; row < layout.rows; row++) {
            for(let col = 0; col < layout.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                const letter = layout.cells[row][col];
                if(letter === '') {
                    cell.classList.add('empty');
                } else {
                    cell.textContent = '';  // Start empty
                    cell.dataset.letter = letter;
                }
                
                gridContainer.appendChild(cell);
            }
        }
    }

    renderLetterCircle() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.letterPositions = [];

        const angleStep = (2 * Math.PI) / this.letters.length;

        // Draw connecting lines
        this.ctx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();

        for(let i = 0; i < this.selectedLetters.length - 1; i++) {
            const pos1 = this.letterPositions[this.selectedLetters[i]];
            const pos2 = this.letterPositions[this.selectedLetters[i + 1]];
            
            this.ctx.moveTo(pos1.x, pos1.y);
            this.ctx.lineTo(pos2.x, pos2.y);
        }
        this.ctx.stroke();

        // Draw letters
        this.letters.forEach((letter, index) => {
            const angle = angleStep * index - Math.PI / 2;
            const x = this.centerX + this.radius * Math.cos(angle);
            const y = this.centerY + this.radius * Math.sin(angle);

            this.letterPositions.push({x, y, letter, index});

            // Check if selected
            const isSelected = this.selectedLetters.includes(index);

            // Draw circle
            this.ctx.beginPath();
            this.ctx.arc(x, y, this.letterRadius, 0, 2 * Math.PI);
            
            if(isSelected) {
                this.ctx.fillStyle = '#8B5CF6';
                this.ctx.shadowColor = '#8B5CF6';
                this.ctx.shadowBlur = 20;
            } else {
                this.ctx.fillStyle = '#374151';
                this.ctx.shadowBlur = 0;
            }
            
            this.ctx.fill();
            
            this.ctx.strokeStyle = isSelected ? '#F59E0B' : '#8B5CF6';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();

            // Draw letter
            this.ctx.fillStyle = '#F9FAFB';
            this.ctx.font = 'bold 24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.shadowBlur = 0;
            this.ctx.fillText(letter, x, y);
        });
    }

    setupEventListeners() {
        // Canvas mouse/touch events
        this.canvas.addEventListener('mousedown', this.handleStart.bind(this));
        this.canvas.addEventListener('mousemove', this.handleMove.bind(this));
        this.canvas.addEventListener('mouseup', this.handleEnd.bind(this));
        
        this.canvas.addEventListener('touchstart', this.handleStart.bind(this));
        this.canvas.addEventListener('touchmove', this.handleMove.bind(this));
        this.canvas.addEventListener('touchend', this.handleEnd.bind(this));

        // Button events
        document.getElementById('hint-btn').addEventListener('click', () => this.useHint());
        document.getElementById('shuffle-btn').addEventListener('click', () => this.shuffleLetters());
        document.getElementById('reveal-btn').addEventListener('click', () => this.revealWord());
    }

    handleStart(e) {
        e.preventDefault();
        const pos = this.getMousePos(e);
        const letterIndex = this.getLetterAtPosition(pos.x, pos.y);
        
        if(letterIndex !== -1) {
            this.selectedLetters = [letterIndex];
            this.updateCurrentWord();
            this.renderLetterCircle();
        }
    }

    handleMove(e) {
        e.preventDefault();
        if(this.selectedLetters.length === 0) return;

        const pos = this.getMousePos(e);
        const letterIndex = this.getLetterAtPosition(pos.x, pos.y);
        
        if(letterIndex !== -1 && !this.selectedLetters.includes(letterIndex)) {
            // Check if adjacent (for now, allow any connection)
            this.selectedLetters.push(letterIndex);
            this.updateCurrentWord();
            this.renderLetterCircle();
        }
    }

    handleEnd(e) {
        e.preventDefault();
        if(this.currentWord.length >= 3) {
            this.checkWord(this.currentWord);
        }
        
        this.selectedLetters = [];
        this.currentWord = '';
        this.updateCurrentWord();
        this.renderLetterCircle();
    }

    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    }

    getLetterAtPosition(x, y) {
        for(let i = 0; i < this.letterPositions.length; i++) {
            const pos = this.letterPositions[i];
            const distance = Math.sqrt(
                Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2)
            );
            
            if(distance <= this.letterRadius) {
                return i;
            }
        }
        return -1;
    }

    updateCurrentWord() {
        this.currentWord = this.selectedLetters
            .map(i => this.letters[i])
            .join('');
        
        document.getElementById('current-word').textContent = this.currentWord;
    }

    checkWord(word) {
        // Check if it's a solution word
        const solution = this.currentPuzzle.solutions.find(s => s.word === word);
        
        if(solution && !this.foundWords.includes(word)) {
            this.foundWords.push(word);
            this.fillWordInGrid(solution);
            this.showWordAnimation(word, true);
            this.updateProgress();
            
            // Check if puzzle complete
            if(this.foundWords.length === this.currentPuzzle.solutions.length) {
                setTimeout(() => this.completePuzzle(), 500);
            }
        }
        // Check if it's a bonus word
        else if(this.currentPuzzle.bonusWords.includes(word) && !this.bonusWordsFound.includes(word)) {
            this.bonusWordsFound.push(word);
            this.coins += this.currentPuzzle.rewards.bonusWordCoins;
            this.showWordAnimation(word, false);
            this.updateUI();
        }
        else {
            this.showWordAnimation(word, false, true);
        }
    }

    fillWordInGrid(solution) {
        const {word, position, direction} = solution;
        
        for(let i = 0; i < word.length; i++) {
            const row = direction === 'horizontal' ? position.row : position.row + i;
            const col = direction === 'horizontal' ? position.col + i : position.col;
            
            const cell = document.querySelector(
                `.grid-cell[data-row="${row}"][data-col="${col}"]`
            );
            
            if(cell) {
                setTimeout(() => {
                    cell.textContent = word[i];
                    cell.classList.add('filled');
                }, i * 100);
            }
        }
    }

    showWordAnimation(word, isCorrect, isWrong = false) {
        const animation = document.createElement('div');
        animation.style.position = 'fixed';
        animation.style.top = '40%';
        animation.style.left = '50%';
        animation.style.transform = 'translate(-50%, -50%)';
        animation.style.fontSize = '36px';
        animation.style.fontWeight = 'bold';
        animation.style.zIndex = '10000';
        animation.style.animation = 'fadeInOut 1s ease';
        
        if(isCorrect) {
            animation.textContent = `✓ ${word}`;
            animation.style.color = '#10B981';
        } else if(isWrong) {
            animation.textContent = `✗ ${word}`;
            animation.style.color = '#EF4444';
        } else {
            animation.textContent = `★ ${word} +10`;
            animation.style.color = '#F59E0B';
        }
        
        document.body.appendChild(animation);
        setTimeout(() => animation.remove(), 1000);
    }

    updateProgress() {
        const found = this.foundWords.length;
        const total = this.currentPuzzle.solutions.length;
        const percentage = (found / total) * 100;
        
        document.getElementById('progress-fill').style.width = `${percentage}%`;
        document.getElementById('words-found').textContent = found;
        document.getElementById('total-words').textContent = total;
    }

    updateUI() {
        document.getElementById('coin-count').textContent = this.coins;
        document.getElementById('level-number').textContent = this.level;
        document.getElementById('current-era').textContent = this.currentPuzzle.era;
    }

    startTimer() {
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            document.getElementById('timer').textContent = 
                `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    stopTimer() {
        if(this.timerInterval) {
            clearInterval(this.timerInterval);
        }
    }

    useHint() {
        if(this.coins < 10) {
            alert('Not enough coins!');
            return;
        }

        this.coins -= 10;
        this.updateUI();

        // Find an unfound word and reveal first letter
        const unfoundWords = this.currentPuzzle.solutions.filter(
            s => !this.foundWords.includes(s.word)
        );

        if(unfoundWords.length > 0) {
            const word = unfoundWords[0];
            const {position, direction} = word;
            
            const cell = document.querySelector(
                `.grid-cell[data-row="${position.row}"][data-col="${position.col}"]`
            );
            
            if(cell) {
                cell.textContent = word.word[0];
                cell.style.color = '#F59E0B';
            }
        }
    }

    shuffleLetters() {
        // Fisher-Yates shuffle
        for(let i = this.letters.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.letters[i], this.letters[j]] = [this.letters[j], this.letters[i]];
        }
        this.renderLetterCircle();
    }

    revealWord() {
        if(this.coins < 50) {
            alert('Not enough coins!');
            return;
        }

        this.coins -= 50;
        this.updateUI();

        // Reveal first unfound word
        const unfoundWords = this.currentPuzzle.solutions.filter(
            s => !this.foundWords.includes(s.word)
        );

        if(unfoundWords.length > 0) {
            const solution = unfoundWords[0];
            this.foundWords.push(solution.word);
            this.fillWordInGrid(solution);
            this.updateProgress();

            if(this.foundWords.length === this.currentPuzzle.solutions.length) {
                setTimeout(() => this.completePuzzle(), 500);
            }
        }
    }

    completePuzzle() {
        this.stopTimer();
        this.levelsSinceAd++;

        // Calculate final time
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;

        // Calculate rewards
        const coinsEarned = this.currentPuzzle.rewards.baseCoins + 
                           (this.bonusWordsFound.length * this.currentPuzzle.rewards.bonusWordCoins);
        const xpEarned = this.currentPuzzle.rewards.baseXP;

        this.coins += coinsEarned;

        // Show completion modal
        document.getElementById('complete-time').textContent = 
            `${minutes}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('complete-words').textContent = this.foundWords.length;
        document.getElementById('bonus-words').textContent = this.bonusWordsFound.length;
        document.getElementById('coins-earned').textContent = coinsEarned;
        document.getElementById('xp-earned').textContent = xpEarned;
        
        document.getElementById('complete-modal').style.display = 'flex';

        // Check if should show interstitial ad
        if(this.levelsSinceAd >= 3) {
            setTimeout(() => {
                this.showInterstitialAd();
            }, 2000);
        }
    }

    showInterstitialAd() {
        document.getElementById('complete-modal').style.display = 'none';
        document.getElementById('interstitial-modal').style.display = 'flex';

        let countdown = 5;
        const timer = document.getElementById('ad-timer');
        const skipBtn = document.getElementById('skip-ad-btn');

        const interval = setInterval(() => {
            countdown--;
            timer.textContent = countdown;

            if(countdown <= 0) {
                clearInterval(interval);
                skipBtn.disabled = false;
                skipBtn.textContent = 'Skip Ad ✕';
            }
        }, 1000);

        skipBtn.addEventListener('click', () => {
            document.getElementById('interstitial-modal').style.display = 'none';
            document.getElementById('complete-modal').style.display = 'flex';
            this.levelsSinceAd = 0;
        }, {once: true});
    }

    nextLevel() {
        this.level++;
        this.foundWords = [];
        this.bonusWordsFound = [];
        document.getElementById('complete-modal').style.display = 'none';
        
        // In real game, load next puzzle from database
        this.loadPuzzle();
        this.startTimer();
    }

    render() {
        this.renderLetterCircle();
        requestAnimationFrame(() => this.render());
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    const game = new WordQuestGame();
    
    // Next level button
    document.getElementById('next-level-btn').addEventListener('click', () => {
        game.nextLevel();
    });

    // Rewarded video ad button
    document.getElementById('watch-reward-ad-btn').addEventListener('click', () => {
        document.getElementById('reward-ad-modal').style.display = 'flex';
    });

    document.getElementById('start-reward-ad-btn').addEventListener('click', () => {
        // Simulate ad watching
        setTimeout(() => {
            game.coins += 100;
            game.updateUI();
            document.getElementById('reward-ad-modal').style.display = 'none';
            alert('You earned 100 coins!');
        }, 5000);
    });

    document.getElementById('cancel-reward-btn').addEventListener('click', () => {
        document.getElementById('reward-ad-modal').style.display = 'none';
    });
});

// CSS Animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInOut {
        0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.5);
        }
        50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.2);
        }
        100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(1);
        }
    }
`;
document.head.appendChild(style);
