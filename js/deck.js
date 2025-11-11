/**
 * deck.js - Pok Deng Card System
 * Handles card creation, deck management, and hand evaluation
 */

class Card {
    constructor(suit, rank) {
        this.suit = suit;
        this.rank = rank;
        this.faceUp = true;
        this.element = null;
    }

    get color() {
        return (this.suit === 'hearts' || this.suit === 'diamonds') ? 'red' : 'black';
    }

    get numericValue() {
        // For Pok Deng scoring
        const values = {
            'A': 1,
            '2': 2,
            '3': 3,
            '4': 4,
            '5': 5,
            '6': 6,
            '7': 7,
            '8': 8,
            '9': 9,
            '10': 0,
            'J': 0,
            'Q': 0,
            'K': 0
        };
        return values[this.rank];
    }

    get rankValue() {
        // For comparing straight and three of a kind
        const values = {
            'A': 1,
            '2': 2,
            '3': 3,
            '4': 4,
            '5': 5,
            '6': 6,
            '7': 7,
            '8': 8,
            '9': 9,
            '10': 10,
            'J': 11,
            'Q': 12,
            'K': 13
        };
        return values[this.rank];
    }

    get suitSymbol() {
        const symbols = {
            'spades': '♠',
            'hearts': '♥',
            'clubs': '♣',
            'diamonds': '♦'
        };
        return symbols[this.suit];
    }

    createCardElement(faceDown = false) {
        const cardDiv = document.createElement('div');
        cardDiv.className = `card ${this.color} ${faceDown ? 'face-down' : ''} dealing`;
        cardDiv.dataset.suit = this.suit;
        cardDiv.dataset.rank = this.rank;

        if (!faceDown) {
            cardDiv.innerHTML = `
                <div class="card-content">
                    <div class="card-header">
                        <span class="card-rank">${this.rank}</span>
                        <span class="card-suit">${this.suitSymbol}</span>
                    </div>
                    <div class="card-center">
                        <span class="card-suit">${this.suitSymbol}</span>
                    </div>
                    <div class="card-footer">
                        <span class="card-rank">${this.rank}</span>
                        <span class="card-suit">${this.suitSymbol}</span>
                    </div>
                </div>
            `;
        }

        this.element = cardDiv;
        return cardDiv;
    }

    flip() {
        if (!this.element) return;

        this.element.classList.add('flipping');

        setTimeout(() => {
            this.element.classList.remove('face-down');
            this.element.innerHTML = `
                <div class="card-content">
                    <div class="card-header">
                        <span class="card-rank">${this.rank}</span>
                        <span class="card-suit">${this.suitSymbol}</span>
                    </div>
                    <div class="card-center">
                        <span class="card-suit">${this.suitSymbol}</span>
                    </div>
                    <div class="card-footer">
                        <span class="card-rank">${this.rank}</span>
                        <span class="card-suit">${this.suitSymbol}</span>
                    </div>
                </div>
            `;
        }, 300);

        setTimeout(() => {
            if (this.element) {
                this.element.classList.remove('flipping');
            }
        }, 600);
    }
}

class Deck {
    constructor() {
        this.cards = [];
        this.initialize();
    }

    initialize() {
        const suits = ['spades', 'hearts', 'clubs', 'diamonds'];
        const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

        this.cards = [];
        for (let suit of suits) {
            for (let rank of ranks) {
                this.cards.push(new Card(suit, rank));
            }
        }
    }

    shuffle() {
        // Fisher-Yates shuffle algorithm
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    draw() {
        return this.cards.pop();
    }

    isEmpty() {
        return this.cards.length === 0;
    }

    get count() {
        return this.cards.length;
    }

    reset() {
        this.initialize();
        this.shuffle();
    }
}

class Hand {
    constructor(cards = []) {
        this.cards = cards;
    }

    addCard(card) {
        this.cards.push(card);
    }

    get score() {
        // Calculate Pok Deng score (sum of card values % 10)
        const sum = this.cards.reduce((acc, card) => acc + card.numericValue, 0);
        return sum % 10;
    }

    get isPok() {
        // Pok 8 or Pok 9 with first 2 cards
        if (this.cards.length === 2) {
            const score = this.score;
            return score === 8 || score === 9;
        }
        return false;
    }

    get isPok9() {
        return this.cards.length === 2 && this.score === 9;
    }

    get isPok8() {
        return this.cards.length === 2 && this.score === 8;
    }

    get isThreeOfAKind() {
        // Three cards with the same rank
        if (this.cards.length !== 3) return false;
        return this.cards[0].rankValue === this.cards[1].rankValue &&
               this.cards[1].rankValue === this.cards[2].rankValue;
    }

    get isStraight() {
        // Three consecutive cards
        if (this.cards.length !== 3) return false;

        const ranks = this.cards.map(c => c.rankValue).sort((a, b) => a - b);

        // Check normal straight
        if (ranks[0] + 1 === ranks[1] && ranks[1] + 1 === ranks[2]) {
            return true;
        }

        // Check A-2-3
        if (ranks[0] === 1 && ranks[1] === 2 && ranks[2] === 3) {
            return true;
        }

        // Check Q-K-A
        if (ranks[0] === 1 && ranks[1] === 12 && ranks[2] === 13) {
            return true;
        }

        return false;
    }

    get isFlush() {
        // All three cards same suit (ผี/โพดำ)
        if (this.cards.length !== 3) return false;
        return this.cards[0].suit === this.cards[1].suit &&
               this.cards[1].suit === this.cards[2].suit;
    }

    get handType() {
        if (this.isPok9) return { name: 'ป๊อก 9', multiplier: 2, rank: 7 };
        if (this.isPok8) return { name: 'ป๊อก 8', multiplier: 2, rank: 6 };
        if (this.isThreeOfAKind) return { name: 'สามตัว', multiplier: 5, rank: 5 };
        if (this.isStraight) return { name: 'เรียง', multiplier: 3, rank: 4 };
        if (this.isFlush) return { name: 'ผี/โพดำ', multiplier: 3, rank: 3 };
        if (this.cards.length === 3) return { name: `${this.score} แต้ม`, multiplier: 1, rank: 2 };
        if (this.cards.length === 2) return { name: `${this.score} แต้ม`, multiplier: 1, rank: 1 };
        return { name: '-', multiplier: 1, rank: 0 };
    }

    get handTypeText() {
        return this.handType.name;
    }

    get payout() {
        return this.handType.multiplier;
    }

    compareWith(otherHand) {
        const thisType = this.handType;
        const otherType = otherHand.handType;

        // Compare by hand rank first
        if (thisType.rank !== otherType.rank) {
            return thisType.rank > otherType.rank ? 1 : -1;
        }

        // If same hand type, compare by score
        if (this.score !== otherHand.score) {
            return this.score > otherHand.score ? 1 : -1;
        }

        // If same score and type, it's a tie
        return 0;
    }

    clear() {
        this.cards = [];
    }
}

// Utility functions
function createDeck() {
    return new Deck();
}

function evaluateHand(cards) {
    return new Hand(cards);
}
