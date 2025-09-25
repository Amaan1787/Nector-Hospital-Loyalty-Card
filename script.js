class NectorHospitalCardGenerator {
    constructor() {
        this.form = document.getElementById('cardForm');
        this.canvas = document.getElementById('loyaltyCard');
        this.ctx = this.canvas.getContext('2d');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.templateImage = null;
        
        this.loadTemplate();
        this.initializeEventListeners();
    }

    async loadTemplate() {
        try {
            this.templateImage = new Image();
            this.templateImage.crossOrigin = 'anonymous';
            this.templateImage.onload = () => {
                this.drawDefaultCard();
            };
            this.templateImage.onerror = () => {
                console.warn('Template image not found, using fallback design');
                this.drawFallbackCard();
            };
            this.templateImage.src = 'card.jpg';
        } catch (error) {
            console.error('Failed to load template image:', error);
            this.drawFallbackCard();
        }
    }

    initializeEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.downloadBtn.addEventListener('click', () => this.downloadCard());
    }

    drawDefaultCard() {
        if (this.templateImage) {
            // Draw the client's template image as background
            this.ctx.drawImage(this.templateImage, 0, 0, this.canvas.width, this.canvas.height);
            
            // Add sample data in EXACTLY the 3 white input boxes from your screenshot
            // Patient ID - First white box (position corrected)
            this.addTextOverlay('', 530, 235, '#2d8659', '16px Arial', 'bold');
            
            // Name - Second white box (position corrected)
            this.addTextOverlay('', 530, 307, '#2d8659', '16px Arial', 'bold');
            
            // Phone - Third white box (position corrected) 
            // this.addTextOverlay('', 530, 363, '#2d8659', '16px Arial', 'bold');
            
         
        } else {
            this.drawFallbackCard();
        }
    }

    drawFallbackCard() {
        this.ctx.fillStyle = '#f0f0f0';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#2d8659';
        this.ctx.font = 'bold 32px Arial';
        this.ctx.fillText('Nector Hospital', 50, 100);
        
        this.addTextOverlay('NHP0012', 450, 250, '#333', '18px Arial', 'bold');
        this.addTextOverlay('Roy', 450, 300, '#333', '18px Arial', 'bold');
        this.addTextOverlay('9767372653', 450, 350, '#333', '18px Arial', 'bold');
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = this.getFormData();
        
        if (this.validateFormData(formData)) {
            this.generateCard(formData);
            this.showDownloadButton();
            this.showSuccessMessage();
        }
    }

    getFormData() {
        return {
            patientId: document.getElementById('patientId').value.trim(),
            patientName: document.getElementById('patientName').value.trim(),
            phoneNumber: document.getElementById('phoneNumber').value.trim(),
            discountPercent: document.getElementById('discountPercent').value
        };
    }

    validateFormData(data) {
        const { patientId, patientName, phoneNumber } = data;
        
        if (!patientId || patientId.length < 3) {
            this.showError('Patient ID must be at least 3 characters long');
            return false;
        }
        
        if (!patientName || patientName.length < 2) {
            this.showError('Patient name must be at least 2 characters long');
            return false;
        }
        
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneNumber || !phoneRegex.test(phoneNumber.replace(/[\s\-\(\)]/g, ''))) {
            this.showError('Please enter a valid phone number');
            return false;
        }
        
        return true;
    }

    generateCard(data) {
        // Clear canvas and redraw template
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.drawImage(this.templateImage, 0, 0, this.canvas.width, this.canvas.height);
        
        // EXACT positions for the 3 white input boxes ONLY
        // Patient ID - First white rounded input box
        this.addTextOverlay(this.formatPatientId(data.patientId), 600, 192, '#2d8659', '16px Arial', 'bold');
        
        // Patient Name - Second white rounded input box
        this.addTextOverlay(this.formatName(data.patientName), 600, 257, '#2d8659', '16px Arial', 'bold');
        
        // Phone Number - Third white rounded input box
        this.addTextOverlay(data.phoneNumber, 600, 340, '#2d8659', '16px Arial', 'bold');
        
        // Discount - Small white oval badge at bottom (NOT an input box)
        this.addDiscountBadge(data.discountPercent);
        
        this.storeCardData(data);
    }

    addTextOverlay(text, x, y, color, font, weight = 'normal',align = 'center') {
        this.ctx.fillStyle = color;
        this.ctx.font = `${weight} ${font}`;
        this.ctx.textAlign = align;
        this.ctx.fillText(text, x, y);
    }

    addDiscountBadge(percent) {
    //     // Small white oval badge at bottom left - EXACT position from screenshot
        const badgeX = 530;
        const badgeY = 415;
        // const badgeWidth = 80;
        // const badgeHeight = 25;
        
    //     // Draw small white oval
    //     this.ctx.fillStyle = 'white';
    //     this.ctx.beginPath();
    //     this.ctx.ellipse(badgeX, badgeY, badgeWidth/2, badgeHeight/2, 0, 0, 2 * Math.PI);
    //     this.ctx.fill();
        
    //     // Add discount text in green - smaller font
        this.ctx.fillStyle = '#2d8659';
        this.ctx.font = 'bold 22px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`Discount: ${percent}% OFF`, badgeX, badgeY + 4);
    }

    formatPatientId(patientId) {
        return patientId.toUpperCase().startsWith('NH') ? patientId.toUpperCase() : `NH${patientId.toUpperCase()}`;
    }

    formatName(name) {
        return name.split(' ')
                  .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                  .join(' ');
    }

    showDownloadButton() {
        this.downloadBtn.style.display = 'block';
    }

    downloadCard() {
        const link = document.createElement('a');
        link.download = `nector_card_${Date.now()}.png`;
        link.href = this.canvas.toDataURL();
        link.click();
    }

    storeCardData(data) {
        const cardNumber = this.generateCardNumber();
        const timestamp = new Date().toISOString();
        
        const cardData = {
            cardNumber,
            patientId: data.patientId,
            patientName: data.patientName,
            phoneNumber: data.phoneNumber,
            discountPercent: data.discountPercent,
            issueDate: timestamp,
            isActive: true
        };
        
        this.saveToStorage(cardData);
        console.log('Card Generated:', cardData);
    }

    generateCardNumber() {
        const timestamp = Date.now().toString();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `NH${timestamp.slice(-6)}${random}`;
    }

    saveToStorage(cardData) {
        const existingCards = JSON.parse(localStorage.getItem('nectorCards') || '[]');
        existingCards.push(cardData);
        localStorage.setItem('nectorCards', JSON.stringify(existingCards));
    }

    showSuccessMessage() {
        const message = document.createElement('div');
        message.className = 'success-message';
        message.textContent = 'Loyalty card generated successfully!';
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.style.transition = 'opacity 0.3s ease';
            message.style.opacity = '0';
            setTimeout(() => message.remove(), 300);
        }, 3000);
    }

    showError(errorMessage) {
        const message = document.createElement('div');
        message.className = 'error-message';
        message.textContent = errorMessage;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.style.transition = 'opacity 0.3s ease';
            message.style.opacity = '0';
            setTimeout(() => message.remove(), 300);
        }, 4000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NectorHospitalCardGenerator();
});
