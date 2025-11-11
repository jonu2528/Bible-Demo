/**
 * game.js - Pok Deng Game Logic
 * Main game controller with betting system and AI dealer
 */

class PokDengGame {
    constructor() {
        this.deck = null;
        this.playerHand = new Hand();
        this.dealerHand = new Hand();
        this.playerMoney = 100000;
        this.currentBet = 0;
        this.gameState = 'betting'; // betting, dealing, player-turn, dealer-turn, showdown, game-over

        this.init();
    }

    init() {
        this.loadMoney();
        this.setupEventListeners();
        this.updateMoneyDisplay();
    }

    loadMoney() {
        const savedMoney = localStorage.getItem('pokDengMoney');
        if (savedMoney) {
            this.playerMoney = parseInt(savedMoney);
        }
    }

    saveMoney() {
        localStorage.setItem('pokDengMoney', this.playerMoney.toString());
    }

    setupEventListeners() {
        // Money reset button
        document.getElementById('resetMoneyBtn').addEventListener('click', () => this.resetMoney());

        // Bet amount quick buttons
        document.querySelectorAll('.btn-bet').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const amount = parseInt(e.target.dataset.amount);
                document.getElementById('betAmount').value = amount;
                this.updateCurrentBet();
            });
        });

        // Bet amount input
        document.getElementById('betAmount').addEventListener('input', () => {
            this.updateCurrentBet();
        });

        // Place bet and start game
        document.getElementById('placeBetBtn').addEventListener('click', () => this.placeBet());

        // Player actions
        document.getElementById('drawCardBtn').addEventListener('click', () => this.playerDrawCard());
        document.getElementById('standBtn').addEventListener('click', () => this.playerStand());
        document.getElementById('newRoundBtn').addEventListener('click', () => this.newRound());
    }

    updateMoneyDisplay() {
        document.getElementById('playerMoney').textContent = this.formatMoney(this.playerMoney);
    }

    formatMoney(amount) {
        return amount.toLocaleString('th-TH');
    }

    updateCurrentBet() {
        const betInput = document.getElementById('betAmount');
        let betAmount = parseInt(betInput.value) || 0;

        // Ensure bet is at least 1000
        if (betAmount < 1000) {
            betAmount = 1000;
            betInput.value = 1000;
        }

        // Ensure bet doesn't exceed player money
        if (betAmount > this.playerMoney) {
            betAmount = this.playerMoney;
            betInput.value = betAmount;
        }

        document.getElementById('currentBet').textContent = this.formatMoney(betAmount);
    }

    resetMoney() {
        if (confirm('คุณต้องการรีเซ็ตเงินกลับเป็น 100,000 บาทใช่หรือไม่?')) {
            this.playerMoney = 100000;
            this.saveMoney();
            this.updateMoneyDisplay();
            this.showStatus('รีเซ็ตเงินเรียบร้อย!', 'success');
        }
    }

    placeBet() {
        const betAmount = parseInt(document.getElementById('betAmount').value) || 0;

        if (betAmount < 1000) {
            this.showStatus('กรุณาวางเดิมพันอย่างน้อย 1,000 บาท', 'error');
            return;
        }

        if (betAmount > this.playerMoney) {
            this.showStatus('เงินของคุณไม่พอ!', 'error');
            return;
        }

        this.currentBet = betAmount;
        this.startNewGame();
    }

    startNewGame() {
        // Initialize new game
        this.deck = new Deck();
        this.deck.shuffle();
        this.playerHand.clear();
        this.dealerHand.clear();

        // Hide betting area, show game board
        document.getElementById('bettingArea').style.display = 'none';
        document.getElementById('gameBoard').style.display = 'block';

        // Clear previous cards
        document.getElementById('playerCards').innerHTML = '';
        document.getElementById('dealerCards').innerHTML = '';
        document.getElementById('resultArea').style.display = 'none';

        this.gameState = 'dealing';
        this.dealInitialCards();
    }

    async dealInitialCards() {
        this.showStatus('กำลังแจกไพ่...', 'info');

        // Deal 2 cards to player
        for (let i = 0; i < 2; i++) {
            await this.sleep(500);
            const card = this.deck.draw();
            this.playerHand.addCard(card);
            this.renderCard(card, 'playerCards');
        }

        // Deal 2 cards to dealer (face down)
        for (let i = 0; i < 2; i++) {
            await this.sleep(500);
            const card = this.deck.draw();
            this.dealerHand.addCard(card);
            this.renderCard(card, 'dealerCards', true);
        }

        await this.sleep(500);
        this.updateHandInfo();
        this.checkInitialHands();
    }

    renderCard(card, containerId, faceDown = false) {
        const container = document.getElementById(containerId);
        const cardElement = card.createCardElement(faceDown);
        container.appendChild(cardElement);
    }

    async checkInitialHands() {
        // Check for Pok (8 or 9 with 2 cards)
        const playerPok = this.playerHand.isPok;
        const dealerPok = this.dealerHand.isPok;

        if (playerPok || dealerPok) {
            // Reveal dealer cards
            await this.revealDealerCards();
            this.gameState = 'showdown';
            await this.sleep(1000);
            this.showdown();
        } else {
            // Player's turn to decide
            this.gameState = 'player-turn';
            this.showPlayerActions();
        }
    }

    showPlayerActions() {
        this.showStatus('คุณต้องการจั่วไพ่ใบที่ 3 หรือไม่?', 'info');
        document.getElementById('drawCardBtn').style.display = 'inline-block';
        document.getElementById('standBtn').style.display = 'inline-block';
    }

    async playerDrawCard() {
        document.getElementById('drawCardBtn').style.display = 'none';
        document.getElementById('standBtn').style.display = 'none';

        this.showStatus('คุณจั่วไพ่ใบที่ 3', 'info');
        await this.sleep(500);

        const card = this.deck.draw();
        this.playerHand.addCard(card);
        this.renderCard(card, 'playerCards');

        await this.sleep(500);
        this.updateHandInfo();
        this.dealerTurn();
    }

    async playerStand() {
        document.getElementById('drawCardBtn').style.display = 'none';
        document.getElementById('standBtn').style.display = 'none';

        this.showStatus('คุณอยู่ (ไม่จั่ว)', 'info');
        await this.sleep(1000);
        this.dealerTurn();
    }

    async dealerTurn() {
        this.gameState = 'dealer-turn';
        this.showStatus('เจ้ามือกำลังตัดสินใจ...', 'info');

        await this.sleep(1000);

        // Reveal dealer cards
        await this.revealDealerCards();

        // AI Logic for dealer
        const dealerScore = this.dealerHand.score;
        const shouldDraw = this.dealerShouldDraw();

        if (shouldDraw) {
            await this.sleep(1000);
            this.showStatus('เจ้ามือจั่วไพ่ใบที่ 3', 'info');
            await this.sleep(500);

            const card = this.deck.draw();
            this.dealerHand.addCard(card);
            this.renderCard(card, 'dealerCards');

            await this.sleep(500);
            this.updateHandInfo();
        } else {
            this.showStatus('เจ้ามืออยู่ (ไม่จั่ว)', 'info');
            await this.sleep(1000);
        }

        this.gameState = 'showdown';
        await this.sleep(1000);
        this.showdown();
    }

    dealerShouldDraw() {
        const dealerScore = this.dealerHand.score;
        const playerScore = this.playerHand.score;

        // Simple AI: Draw if score < 5, or if player score is higher
        if (dealerScore < 4) return true;
        if (dealerScore < 6 && playerScore >= dealerScore) return true;
        return false;
    }

    async revealDealerCards() {
        const dealerCardsContainer = document.getElementById('dealerCards');
        const cardElements = dealerCardsContainer.querySelectorAll('.card.face-down');

        for (let i = 0; i < cardElements.length; i++) {
            await this.sleep(300);
            this.dealerHand.cards[i].flip();
        }

        await this.sleep(700);
        this.updateHandInfo();
    }

    updateHandInfo() {
        // Update player hand info
        document.getElementById('playerScore').textContent = this.playerHand.score;
        document.getElementById('playerHandType').textContent = this.playerHand.handTypeText;

        // Update dealer hand info (only if cards are revealed)
        if (this.gameState !== 'dealing' && this.gameState !== 'player-turn') {
            document.getElementById('dealerScore').textContent = this.dealerHand.score;
            document.getElementById('dealerHandType').textContent = this.dealerHand.handTypeText;
        }
    }

    showdown() {
        const comparison = this.playerHand.compareWith(this.dealerHand);
        const resultArea = document.getElementById('resultArea');
        const resultTitle = document.getElementById('resultTitle');
        const resultMessage = document.getElementById('resultMessage');
        const resultMoney = document.getElementById('resultMoney');

        let title, message, moneyChange, resultClass;

        if (comparison > 0) {
            // Player wins
            const payout = this.playerHand.payout;
            moneyChange = this.currentBet * payout;
            this.playerMoney += moneyChange;

            title = '🎉 คุณชนะ! 🎉';
            message = `${this.playerHand.handTypeText} ชนะ ${this.dealerHand.handTypeText}`;
            resultClass = 'win';

            // Highlight winning cards
            this.highlightCards('playerCards', 'winning');
        } else if (comparison < 0) {
            // Dealer wins
            const payout = this.dealerHand.payout;
            moneyChange = this.currentBet * payout;
            this.playerMoney -= moneyChange;

            title = '😢 คุณแพ้';
            message = `${this.dealerHand.handTypeText} ชนะ ${this.playerHand.handTypeText}`;
            resultClass = 'lose';

            // Highlight winning cards
            this.highlightCards('dealerCards', 'winning');
        } else {
            // Tie
            moneyChange = 0;
            title = '🤝 เสมอ';
            message = `ทั้งสองฝ่ายได้ ${this.playerHand.handTypeText}`;
            resultClass = 'tie';
        }

        // Update money
        this.saveMoney();
        this.updateMoneyDisplay();

        // Display result
        resultTitle.textContent = title;
        resultMessage.textContent = message;
        resultMoney.textContent = `${moneyChange >= 0 ? '+' : ''}${this.formatMoney(moneyChange)} บาท`;
        resultArea.className = `result-area ${resultClass}`;
        resultArea.style.display = 'block';

        // Show new round button
        document.getElementById('newRoundBtn').style.display = 'inline-block';

        this.gameState = 'game-over';

        // Check if player is out of money
        if (this.playerMoney < 1000) {
            setTimeout(() => {
                alert('เงินของคุณไม่พอ! กรุณารีเซ็ตเงิน');
                this.resetMoney();
            }, 2000);
        }
    }

    highlightCards(containerId, className) {
        const container = document.getElementById(containerId);
        const cards = container.querySelectorAll('.card');
        cards.forEach(card => card.classList.add(className));
    }

    newRound() {
        // Hide game board, show betting area
        document.getElementById('gameBoard').style.display = 'none';
        document.getElementById('bettingArea').style.display = 'block';

        // Reset bet input
        document.getElementById('betAmount').value = 1000;
        this.updateCurrentBet();

        // Clear status
        this.clearStatus();

        this.gameState = 'betting';
    }

    showStatus(message, type) {
        const statusElement = document.getElementById('gameStatus');
        statusElement.textContent = message;
        statusElement.className = `game-status ${type}`;
    }

    clearStatus() {
        const statusElement = document.getElementById('gameStatus');
        statusElement.textContent = '';
        statusElement.className = 'game-status';
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const game = new PokDengGame();
    console.log('Pok Deng Game initialized!');
    console.log('เกมไพ่ 3 กอง (ป๊อกเด้ง) พร้อมเล่นแล้ว!');
});
