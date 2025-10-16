// puzzleGenerator.js - Generate 50,000+ Puzzles

class PuzzleGenerator {
  constructor() {
    this.wordDatabase = this.loadWordDatabase();
    this.eras = [
      'Prehistoric Dawn',
      'Ancient Civilizations', 
      'Medieval Kingdom',
      'Renaissance Era',
      'Industrial Revolution',
      'Roaring Twenties',
      'Space Age',
      'Digital Era',
      'Future Metropolis',
      'Cosmic Frontier'
    ];
  }

  // Word database by era
  loadWordDatabase() {
    return {
      'Prehistoric Dawn': {
        themed: ['CAVE', 'FIRE', 'HUNT', 'STONE', 'BONE', 'TRIBE', 'SPEAR', 'MAMMOTH', 'FLINT', 'HIDE'],
        common: ['DARK', 'COLD', 'WILD', 'SNOW', 'ICE', 'BEAR', 'WOLF', 'TREE', 'ROCK', 'HILL']
      },
      'Medieval Kingdom': {
        themed: ['KNIGHT', 'CASTLE', 'SWORD', 'KING', 'QUEEN', 'DRAGON', 'ARMOR', 'SHIELD', 'LANCE', 'CROWN'],
        common: ['TOWER', 'MOAT', 'GATE', 'WALL', 'BATTLE', 'HORSE', 'NOBLE', 'FEAST', 'GUARD', 'QUEST']
      },
      'Ancient Civilizations': {
        themed: ['PYRAMID', 'PHARAOH', 'SPHINX', 'TEMPLE', 'SCROLL', 'COLUMN', 'ROMAN', 'GREEK', 'TOGA', 'CHARIOT'],
        common: ['GOLD', 'SAND', 'NILE', 'ORACLE', 'FORUM', 'SENATE', 'LEGION', 'EMPIRE', 'CAESAR', 'THRONE']
      },
      'Renaissance Era': {
        themed: ['ARTIST', 'PAINT', 'CANVAS', 'FRESCO', 'SCULPTURE', 'MEDICI', 'DAVINCI', 'GENIUS', 'MARBLE', 'PIAZZA'],
        common: ['BEAUTY', 'MUSIC', 'POETRY', 'SCIENCE', 'EXPLORE', 'VOYAGE', 'CRAFT', 'MASTER', 'GUILD', 'PATRON']
      },
      'Industrial Revolution': {
        themed: ['STEAM', 'ENGINE', 'FACTORY', 'MACHINE', 'COAL', 'IRON', 'RAILROAD', 'FURNACE', 'FORGE', 'WHEEL'],
        common: ['WORKER', 'INDUSTRY', 'PROGRESS', 'INNOVATION', 'POWER', 'METAL', 'GEAR', 'SMOKE', 'CITY', 'TRADE']
      },
      'Roaring Twenties': {
        themed: ['JAZZ', 'FLAPPER', 'GATSBY', 'SPEAKEASY', 'DANCE', 'RADIO', 'CINEMA', 'FASHION', 'DECO', 'SHIMMY'],
        common: ['PARTY', 'MUSIC', 'STYLE', 'GLAMOUR', 'CLUB', 'PEARL', 'FEATHER', 'CHARLESTON', 'SWING', 'CHAMPAGNE']
      },
      'Space Age': {
        themed: ['ROCKET', 'ASTRONAUT', 'MOON', 'APOLLO', 'ORBIT', 'SHUTTLE', 'SATELLITE', 'COSMONAUT', 'LAUNCH', 'MISSION'],
        common: ['SPACE', 'STAR', 'PLANET', 'GALAXY', 'COSMOS', 'VOYAGE', 'GRAVITY', 'CRATER', 'HELMET', 'MODULE']
      },
      'Digital Era': {
        themed: ['COMPUTER', 'INTERNET', 'PIXEL', 'DIGITAL', 'BYTE', 'CODE', 'MOUSE', 'KEYBOARD', 'SCREEN', 'SOFTWARE'],
        common: ['EMAIL', 'CHAT', 'GAME', 'WEB', 'DATA', 'TECH', 'CYBER', 'VIRTUAL', 'NETWORK', 'ONLINE']
      },
      'Future Metropolis': {
        themed: ['HOVER', 'HOLOGRAM', 'DRONE', 'ROBOT', 'NEON', 'CYBER', 'SKYLINE', 'MEGACITY', 'ANDROID', 'NEURAL'],
        common: ['FUTURE', 'TECH', 'FLYING', 'LASER', 'PLASMA', 'MATRIX', 'DOWNLOAD', 'UPLOAD', 'QUANTUM', 'FUSION']
      },
      'Cosmic Frontier': {
        themed: ['STARSHIP', 'WORMHOLE', 'NEBULA', 'ALIEN', 'PORTAL', 'HYPERSPACE', 'COLONY', 'TERRAFORM', 'EXOPLANET', 'COSMIC'],
        common: ['INFINITY', 'DIMENSION', 'UNIVERSE', 'STELLAR', 'INTERSTELLAR', 'VOID', 'MATTER', 'ENERGY', 'TIME', 'SPACE']
      }
    };
  }

  // Generate single puzzle
  generatePuzzle(era, difficulty, puzzleNumber) {
    const words = this.selectWords(era, difficulty);
    const grid = this.createCrosswordGrid(words);
    const letters = this.extractUniqueLetters(words);
    const bonusWords = this.findBonusWords(letters, era);

    return {
      puzzleId: `${era.toLowerCase().replace(/\s+/g, '_')}_${difficulty}_${String(puzzleNumber).padStart(4, '0')}`,
      era: era,
      difficulty: difficulty,
      puzzleNumber: puzzleNumber,
      metadata: {
        theme: this.getThemeName(era, puzzleNumber),
        estimatedTime: this.calculateEstimatedTime(difficulty),
        minWords: words.length,
        maxWords: words.length + bonusWords.length
      },
      letters: letters,
      solutions: grid.solutions,
      bonusWords: bonusWords,
      gridLayout: grid.layout,
      rewards: this.calculateRewards(difficulty, words.length)
    };
  }

  // Select words based on difficulty
  selectWords(era, difficulty) {
    const eraWords = this.wordDatabase[era];
    const allWords = [...eraWords.themed, ...eraWords.common];
    
    let wordCount, minLength, maxLength;
    
    switch(difficulty) {
      case 'easy':
        wordCount = this.random(3, 5);
        minLength = 3;
        maxLength = 4;
        break;
      case 'medium':
        wordCount = this.random(4, 6);
        minLength = 5;
        maxLength = 6;
        break;
      case 'hard':
        wordCount = this.random(5, 7);
        minLength = 7;
        maxLength = 8;
        break;
      case 'expert':
        wordCount = this.random(6, 8);
        minLength = 9;
        maxLength = 12;
        break;
    }

    // Filter and select words
    const filteredWords = allWords.filter(w => 
      w.length >= minLength && w.length <= maxLength
    );

    // Randomly select words
    const selectedWords = [];
    while(selectedWords.length < wordCount && filteredWords.length > 0) {
      const idx = Math.floor(Math.random() * filteredWords.length);
      selectedWords.push(filteredWords[idx]);
      filteredWords.splice(idx, 1);
    }

    return selectedWords;
  }

  // Create crossword grid layout
  createCrosswordGrid(words) {
    const grid = [];
    const solutions = [];
    
    // Sort words by length (longest first)
    words.sort((a, b) => b.length - a.length);
    
    // Place first word horizontally
    const firstWord = words[0];
    solutions.push({
      word: firstWord,
      length: firstWord.length,
      position: { row: 0, col: 0 },
      direction: 'horizontal',
      cluePosition: 1
    });

    // Place remaining words
    for(let i = 1; i < words.length; i++) {
      const word = words[i];
      const placement = this.findIntersection(word, solutions);
      
      solutions.push({
        word: word,
        length: word.length,
        position: placement.position,
        direction: placement.direction,
        cluePosition: i + 1
      });
    }

    // Build grid layout
    const layout = this.buildGridLayout(solutions);

    return { solutions, layout };
  }

  // Find intersection point for word placement
  findIntersection(word, placedSolutions) {
    // Try to find common letter with placed words
    for(const solution of placedSolutions) {
      for(let i = 0; i < word.length; i++) {
        for(let j = 0; j < solution.word.length; j++) {
          if(word[i] === solution.word[j]) {
            // Found matching letter, calculate position
            const newDirection = solution.direction === 'horizontal' ? 'vertical' : 'horizontal';
            
            let position;
            if(solution.direction === 'horizontal') {
              position = {
                row: solution.position.row - i,
                col: solution.position.col + j
              };
            } else {
              position = {
                row: solution.position.row + j,
                col: solution.position.col - i
              };
            }

            return { position, direction: newDirection };
          }
        }
      }
    }

    // No intersection found, place below existing words
    return {
      position: { row: placedSolutions.length * 2, col: 0 },
      direction: 'horizontal'
    };
  }

  // Build 2D grid array
  buildGridLayout(solutions) {
    // Calculate grid dimensions
    let maxRow = 0, maxCol = 0;
    
    solutions.forEach(sol => {
      if(sol.direction === 'horizontal') {
        maxRow = Math.max(maxRow, sol.position.row);
        maxCol = Math.max(maxCol, sol.position.col + sol.length - 1);
      } else {
        maxRow = Math.max(maxRow, sol.position.row + sol.length - 1);
        maxCol = Math.max(maxCol, sol.position.col);
      }
    });

    // Create empty grid
    const grid = Array(maxRow + 1).fill(null).map(() => 
      Array(maxCol + 1).fill('')
    );

    // Fill in words
    solutions.forEach(sol => {
      for(let i = 0; i < sol.word.length; i++) {
        const letter = sol.word[i];
        if(sol.direction === 'horizontal') {
          grid[sol.position.row][sol.position.col + i] = letter;
        } else {
          grid[sol.position.row + i][sol.position.col] = letter;
        }
      }
    });

    return {
      rows: maxRow + 1,
      cols: maxCol + 1,
      cells: grid
    };
  }

  // Extract unique letters from words
  extractUniqueLetters(words) {
    const letterSet = new Set();
    words.forEach(word => {
      for(const letter of word) {
        letterSet.add(letter);
      }
    });
    
    // Shuffle letters
    const letters = Array.from(letterSet);
    return this.shuffleArray(letters);
  }

  // Find bonus words from available letters
  findBonusWords(letters, era) {
    const allWords = [
      ...this.wordDatabase[era].themed,
      ...this.wordDatabase[era].common
    ];
    
    const bonusWords = [];
    
    for(const word of allWords) {
      if(this.canFormWord(word, letters) && word.length >= 3) {
        bonusWords.push(word);
      }
    }

    return bonusWords.slice(0, 10); // Max 10 bonus words
  }

  // Check if word can be formed from letters
  canFormWord(word, letters) {
    const letterCount = {};
    letters.forEach(l => {
      letterCount[l] = (letterCount[l] || 0) + 1;
    });

    for(const char of word) {
      if(!letterCount[char] || letterCount[char] === 0) {
        return false;
      }
      letterCount[char]--;
    }

    return true;
  }

  // Calculate rewards based on difficulty
  calculateRewards(difficulty, wordCount) {
    const baseRewards = {
      'easy': { coins: 30, xp: 50 },
      'medium': { coins: 50, xp: 100 },
      'hard': { coins: 80, xp: 200 },
      'expert': { coins: 120, xp: 350 }
    };

    const base = baseRewards[difficulty];
    
    return {
      baseCoins: base.coins,
      baseXP: base.xp,
      bonusWordCoins: 10,
      timeBonus: 20,
      perfectBonus: 50
    };
  }

  // Utility functions
  random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  shuffleArray(array) {
    const shuffled = [...array];
    for(let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  getThemeName(era, puzzleNumber) {
    const themes = {
      'Prehistoric Dawn': ['Cave Life', 'Hunting', 'Fire Discovery', 'Stone Tools', 'Tribal Living'],
      'Medieval Kingdom': ['Castle Life', 'Knights', 'Dragons', 'Royal Court', 'Battles'],
      'Ancient Civilizations': ['Egyptian Glory', 'Roman Empire', 'Greek Philosophy', 'Temples', 'Pyramids']
      // Add more themes for each era
    };
    
    const eraThemes = themes[era] || ['General'];
    return eraThemes[puzzleNumber % eraThemes.length];
  }

  calculateEstimatedTime(difficulty) {
    const times = {
      'easy': 90,
      'medium': 180,
      'hard': 300,
      'expert': 480
    };
    return times[difficulty] || 180;
  }

  // Generate all 50,000+ puzzles
  generateAllPuzzles() {
    const allPuzzles = [];
    
    this.eras.forEach(era => {
      // Easy: 2000 puzzles
      for(let i = 1; i <= 2000; i++) {
        allPuzzles.push(this.generatePuzzle(era, 'easy', i));
      }
      
      // Medium: 2000 puzzles
      for(let i = 1; i <= 2000; i++) {
        allPuzzles.push(this.generatePuzzle(era, 'medium', i));
      }
      
      // Hard: 800 puzzles
      for(let i = 1; i <= 800; i++) {
        allPuzzles.push(this.generatePuzzle(era, 'hard', i));
      }
      
      // Expert: 200 puzzles
      for(let i = 1; i <= 200; i++) {
        allPuzzles.push(this.generatePuzzle(era, 'expert', i));
      }
    });

    console.log(`Generated ${allPuzzles.length} total puzzles!`);
    return allPuzzles;
  }
}

// Usage
const generator = new PuzzleGenerator();
const samplePuzzle = generator.generatePuzzle('Medieval Kingdom', 'easy', 1);
console.log(JSON.stringify(samplePuzzle, null, 2));
