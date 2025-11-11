/**
 * game.js - Three Pile Card Game Logic
 * Main game controller and UI interaction handler
 */

class ThreePileGame {
    constructor() {
        this.deck = null;
        this.piles = {
            pile1: [],
            pile2: [],
            pile3: []
        };
        this.foundations = {
            spades: [],
            hearts: [],
            clubs: [],
            diamonds: []
        };
        this.score = 0;
        this.moves = 0;
        this.selectedCard = null;
        this.draggedCard = null;
        this.dragSource = null;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.newGame();
    }

    setupEventListeners() {
        // New Game button
        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());

        // Deck click to deal cards
        document.getElementById('deck').addEventListener('click', () => this.dealCards());

        // Setup drag and drop for piles
        this.setupDragAndDrop();
    }

    setupDragAndDrop() {
        const piles = document.querySelectorAll('.pile, .foundation');

        piles.forEach(pile => {
            pile.addEventListener('dragover', (e) => this.handleDragOver(e));
            pile.addEventListener('drop', (e) => this.handleDrop(e));
            pile.addEventListener('dragleave', (e) => this.handleDragLeave(e));
            pile.addEventListener('click', (e) => this.handlePileClick(e));
        });
    }

    newGame() {
        // Reset game state
        this.deck = new Deck();
        this.deck.shuffle();

        this.piles = {
            pile1: [],
            pile2: [],
            pile3: []
        };

        this.foundations = {
            spades: [],
            hearts: [],
            clubs: [],
            diamonds: []
        };

        this.score = 0;
        this.moves = 0;
        this.selectedCard = null;

        // Update UI
        this.updateScore();
        this.updateMoves();
        this.updateDeckCount();
        this.clearAllPiles();
        this.clearGameStatus();

        // Deal initial cards
        this.dealInitialCards();
    }

    dealInitialCards() {
        // Deal one card to each pile
        for (let i = 1; i <= 3; i++) {
            if (!this.deck.isEmpty()) {
                const card = this.deck.draw();
                card.faceUp = true;
                this.piles[`pile${i}`].push(card);
            }
        }

        this.renderPiles();
        this.updateDeckCount();
    }

    dealCards() {
        if (this.deck.isEmpty()) {
            this.showStatus('กองไพ่หมดแล้ว!', 'error');
            return;
        }

        // Deal one card to each pile
        let dealt = false;
        for (let i = 1; i <= 3; i++) {
            if (!this.deck.isEmpty()) {
                const card = this.deck.draw();
                card.faceUp = true;
                this.piles[`pile${i}`].push(card);
                dealt = true;
            }
        }

        if (dealt) {
            this.renderPiles();
            this.updateDeckCount();
            this.moves++;
            this.updateMoves();
            this.clearGameStatus();

            // Check if game is stuck
            setTimeout(() => this.checkGameState(), 500);
        }
    }

    handlePileClick(e) {
        const card = e.target.closest('.card');
        if (!card) return;

        const pile = e.target.closest('.pile, .foundation');
        if (!pile) return;

        // Toggle selection
        if (this.selectedCard && this.selectedCard.element === card) {
            this.deselectCard();
        } else {
            this.selectCard(card, pile);
        }
    }

    selectCard(cardElement, sourcePile) {
        this.deselectCard();

        const suit = cardElement.dataset.suit;
        const rank = cardElement.dataset.rank;

        // Find the card object
        const pileId = sourcePile.id;
        let foundCard = null;
        let sourceArray = null;

        // Check in piles
        for (let pileName in this.piles) {
            const pile = this.piles[pileName];
            const card = pile[pile.length - 1]; // Only top card can be selected
            if (card && card.suit === suit && card.rank === rank) {
                foundCard = card;
                sourceArray = pile;
                break;
            }
        }

        // Check in foundations
        if (!foundCard) {
            for (let foundationSuit in this.foundations) {
                const foundation = this.foundations[foundationSuit];
                const card = foundation[foundation.length - 1];
                if (card && card.suit === suit && card.rank === rank) {
                    foundCard = card;
                    sourceArray = foundation;
                    break;
                }
            }
        }

        if (foundCard && sourceArray && sourceArray[sourceArray.length - 1] === foundCard) {
            this.selectedCard = foundCard;
            this.dragSource = sourceArray;
            cardElement.classList.add('selected');
        }
    }

    deselectCard() {
        if (this.selectedCard && this.selectedCard.element) {
            this.selectedCard.element.classList.remove('selected');
        }
        this.selectedCard = null;
        this.dragSource = null;
    }

    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
    }

    handleDragLeave(e) {
        e.currentTarget.classList.remove('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        const target = e.currentTarget;
        target.classList.remove('drag-over');

        if (!this.selectedCard) return;

        // Determine target pile
        if (target.classList.contains('pile')) {
            const pileNum = target.dataset.pile;
            this.moveCardToPile(pileNum);
        } else if (target.classList.contains('foundation')) {
            const suit = target.dataset.suit;
            this.moveCardToFoundation(suit);
        }
    }

    moveCardToPile(targetPileNum) {
        if (!this.selectedCard || !this.dragSource) return;

        const targetPile = this.piles[`pile${targetPileNum}`];
        const topCard = targetPile[targetPile.length - 1];

        // Check if move is valid
        if (!topCard || this.selectedCard.canPlaceOn(topCard)) {
            // Remove from source
            const cardIndex = this.dragSource.indexOf(this.selectedCard);
            if (cardIndex !== -1 && cardIndex === this.dragSource.length - 1) {
                this.dragSource.splice(cardIndex, 1);

                // Add to target
                targetPile.push(this.selectedCard);

                this.moves++;
                this.score += 5;
                this.updateScore();
                this.updateMoves();
                this.renderPiles();
                this.deselectCard();
                this.showStatus('เคลื่อนที่สำเร็จ! +5 คะแนน', 'success');

                setTimeout(() => this.clearGameStatus(), 2000);
            }
        } else {
            this.showStatus('ไม่สามารถวางไพ่ได้! ต้องสีสลับและลดค่า', 'error');
            setTimeout(() => this.clearGameStatus(), 2000);
        }
    }

    moveCardToFoundation(targetSuit) {
        if (!this.selectedCard || !this.dragSource) return;

        const foundation = this.foundations[targetSuit];
        const topCard = foundation[foundation.length - 1];

        // Check if move is valid
        if (this.selectedCard.canPlaceOnFoundation(topCard)) {
            // Remove from source
            const cardIndex = this.dragSource.indexOf(this.selectedCard);
            if (cardIndex !== -1 && cardIndex === this.dragSource.length - 1) {
                this.dragSource.splice(cardIndex, 1);

                // Add to foundation
                foundation.push(this.selectedCard);

                this.moves++;
                this.score += 10;
                this.updateScore();
                this.updateMoves();
                this.renderPiles();
                this.renderFoundations();
                this.deselectCard();
                this.showStatus('วางกองทิ้งสำเร็จ! +10 คะแนน', 'success');

                setTimeout(() => this.clearGameStatus(), 2000);

                // Check for win
                this.checkWinCondition();
            }
        } else {
            this.showStatus('ไม่สามารถวางกองทิ้งได้! ต้องเป็นสีเดียวกันและเพิ่มค่า', 'error');
            setTimeout(() => this.clearGameStatus(), 2000);
        }
    }

    renderPiles() {
        for (let i = 1; i <= 3; i++) {
            const pileElement = document.getElementById(`pile${i}`);
            const pile = this.piles[`pile${i}`];

            // Clear existing cards
            pileElement.innerHTML = '';

            if (pile.length === 0) {
                pileElement.innerHTML = '<div class="pile-placeholder">+</div>';
            } else {
                pile.forEach((card, index) => {
                    const cardElement = card.createCardElement();
                    cardElement.style.position = 'relative';
                    cardElement.style.marginTop = index === 0 ? '0' : '30px';

                    // Add drag event listeners
                    if (index === pile.length - 1) { // Only top card is draggable
                        this.addCardDragListeners(cardElement, card);
                    }

                    pileElement.appendChild(cardElement);
                });
            }
        }
    }

    renderFoundations() {
        for (let suit in this.foundations) {
            const foundationElement = document.getElementById(`foundation-${suit}`);
            const foundation = this.foundations[suit];

            // Clear existing cards
            const existingCards = foundationElement.querySelectorAll('.card');
            existingCards.forEach(card => card.remove());

            if (foundation.length > 0) {
                const topCard = foundation[foundation.length - 1];
                const cardElement = topCard.createCardElement();
                cardElement.style.position = 'absolute';
                cardElement.style.top = '0';
                cardElement.style.left = '0';

                foundationElement.appendChild(cardElement);
            }
        }
    }

    addCardDragListeners(cardElement, card) {
        cardElement.addEventListener('dragstart', (e) => {
            this.draggedCard = card;
            this.dragSource = null;

            // Find source pile
            for (let pileName in this.piles) {
                const pile = this.piles[pileName];
                if (pile[pile.length - 1] === card) {
                    this.dragSource = pile;
                    break;
                }
            }

            cardElement.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });

        cardElement.addEventListener('dragend', (e) => {
            cardElement.classList.remove('dragging');
            this.draggedCard = null;
        });
    }

    updateScore() {
        document.getElementById('score').textContent = this.score;
    }

    updateMoves() {
        document.getElementById('moves').textContent = this.moves;
    }

    updateDeckCount() {
        document.getElementById('deckCount').textContent = this.deck.count;
    }

    clearAllPiles() {
        // Clear piles
        for (let i = 1; i <= 3; i++) {
            const pile = document.getElementById(`pile${i}`);
            pile.innerHTML = '<div class="pile-placeholder">+</div>';
        }

        // Clear foundations
        const suits = ['spades', 'hearts', 'clubs', 'diamonds'];
        const symbols = { spades: '♠', hearts: '♥', clubs: '♣', diamonds: '♦' };

        suits.forEach(suit => {
            const foundation = document.getElementById(`foundation-${suit}`);
            foundation.innerHTML = `<div class="foundation-placeholder">${symbols[suit]}</div>`;
        });
    }

    showStatus(message, type) {
        const statusElement = document.getElementById('gameStatus');
        statusElement.textContent = message;
        statusElement.className = `game-status ${type}`;
    }

    clearGameStatus() {
        const statusElement = document.getElementById('gameStatus');
        statusElement.textContent = '';
        statusElement.className = 'game-status';
    }

    checkWinCondition() {
        // Win if all cards are in foundations
        let totalCards = 0;
        for (let suit in this.foundations) {
            totalCards += this.foundations[suit].length;
        }

        if (totalCards === 52) {
            this.showStatus('🎉 ยินดีด้วย! คุณชนะแล้ว! 🎉', 'win');
            this.score += 100;
            this.updateScore();
        }
    }

    checkGameState() {
        // Check if there are any valid moves
        if (this.deck.isEmpty() && !this.hasValidMoves()) {
            let totalInFoundations = 0;
            for (let suit in this.foundations) {
                totalInFoundations += this.foundations[suit].length;
            }

            if (totalInFoundations < 52) {
                this.showStatus('ไม่มีการเคลื่อนที่ที่ถูกต้อง! ลองเกมใหม่', 'error');
            }
        }
    }

    hasValidMoves() {
        // Check if any card in piles can move to another pile or foundation
        for (let pileName in this.piles) {
            const pile = this.piles[pileName];
            if (pile.length === 0) continue;

            const card = pile[pile.length - 1];

            // Check if can move to another pile
            for (let targetPileName in this.piles) {
                if (pileName === targetPileName) continue;

                const targetPile = this.piles[targetPileName];
                const topCard = targetPile[targetPile.length - 1];

                if (card.canPlaceOn(topCard)) {
                    return true;
                }
            }

            // Check if can move to foundation
            for (let suit in this.foundations) {
                const foundation = this.foundations[suit];
                const topCard = foundation[foundation.length - 1];

                if (card.canPlaceOnFoundation(topCard)) {
                    return true;
                }
            }
        }

        return false;
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const game = new ThreePileGame();
    console.log('Three Pile Card Game initialized!');
});
