/**
 * deck.js - Card Deck Management
 * Handles card creation, shuffling, and deck operations
 */

class Card {
    constructor(suit, rank) {
        this.suit = suit;
        this.rank = rank;
        this.faceUp = false;
        this.element = null;
    }

    get color() {
        return (this.suit === 'hearts' || this.suit === 'diamonds') ? 'red' : 'black';
    }

    get value() {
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

    flip() {
        this.faceUp = !this.faceUp;
        if (this.element) {
            this.updateElement();
        }
    }

    createCardElement() {
        const cardDiv = document.createElement('div');
        cardDiv.className = `card ${this.color} ${this.faceUp ? '' : 'face-down'}`;
        cardDiv.dataset.suit = this.suit;
        cardDiv.dataset.rank = this.rank;
        cardDiv.draggable = this.faceUp;

        if (this.faceUp) {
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

    updateElement() {
        if (!this.element) return;

        if (this.faceUp) {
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
            this.element.draggable = true;
        } else {
            this.element.classList.add('face-down');
            this.element.innerHTML = '';
            this.element.draggable = false;
        }
    }

    canPlaceOn(otherCard) {
        if (!otherCard) return true; // Can place on empty pile

        // Must be opposite color and one rank lower
        return this.color !== otherCard.color &&
               this.value === otherCard.value - 1;
    }

    canPlaceOnFoundation(foundationCard) {
        if (!foundationCard) {
            // Can only place Ace on empty foundation
            return this.rank === 'A';
        }

        // Must be same suit and one rank higher
        return this.suit === foundationCard.suit &&
               this.value === foundationCard.value + 1;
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

// Utility functions
function createDeckElement() {
    return new Deck();
}

function shuffleDeck(deck) {
    deck.shuffle();
    return deck;
}
