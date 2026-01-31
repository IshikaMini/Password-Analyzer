document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const passwordInput = document.getElementById('passwordInput');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const generateBtn = document.getElementById('generateBtn');
    const strengthText = document.getElementById('strengthText');
    const strengthBar = document.getElementById('strengthBar');
    const scoreValue = document.getElementById('scoreValue');
    const lengthValue = document.getElementById('lengthValue');
    const lengthIcon = document.getElementById('lengthIcon');
    const uppercaseIcon = document.getElementById('uppercaseIcon');
    const lowercaseIcon = document.getElementById('lowercaseIcon');
    const numbersIcon = document.getElementById('numbersIcon');
    const symbolsIcon = document.getElementById('symbolsIcon');
    const feedbackList = document.getElementById('feedbackList');

    // Toggle password visibility
    togglePasswordBtn.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });

    // Analyze password
    analyzeBtn.addEventListener('click', analyzePassword);
    passwordInput.addEventListener('input', analyzePassword);

    // Generate strong password
    generateBtn.addEventListener('click', generateStrongPassword);

    // Analyze password function
    async function analyzePassword() {
        const password = passwordInput.value;
        
        if (!password) {
            resetDisplay();
            return;
        }

        try {
            const response = await fetch('/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ password: password })
            });

            const result = await response.json();
            
            if (response.ok) {
                updateDisplay(result);
            } else {
                console.error('Error analyzing password:', result.error);
            }
        } catch (error) {
            console.error('Error:', error);
            feedbackList.innerHTML = '<li>Error analyzing password. Please try again.</li>';
        }
    }

    // Update UI with analysis results
    function updateDisplay(data) {
        // Update strength meter
        strengthText.textContent = data.strength;
        strengthBar.style.width = `${(data.score / data.max_score) * 100}%`;
        strengthBar.style.backgroundColor = data.strength_color;
        scoreValue.textContent = data.score;
        
        // Update length display
        lengthValue.textContent = `${data.length} chars`;
        
        // Update criteria icons
        updateCriterionIcon(lengthIcon, data.length >= 8);
        updateCriterionIcon(uppercaseIcon, data.has_uppercase);
        updateCriterionIcon(lowercaseIcon, data.has_lowercase);
        updateCriterionIcon(numbersIcon, data.has_numbers);
        updateCriterionIcon(symbolsIcon, data.has_symbols);
        
        // Update feedback
        feedbackList.innerHTML = '';
        if (data.feedback && data.feedback.length > 0) {
            data.feedback.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                feedbackList.appendChild(li);
            });
        } else {
            feedbackList.innerHTML = '<li>Great! Your password meets all basic security criteria.</li>';
        }
    }

    // Update criterion icon based on status
    function updateCriterionIcon(iconElement, isMet) {
        if (isMet) {
            iconElement.innerHTML = '✓';
            iconElement.style.color = '#2ecc71';
        } else {
            iconElement.innerHTML = '○';
            iconElement.style.color = '#e74c3c';
        }
    }

    // Reset display to initial state
    function resetDisplay() {
        strengthText.textContent = 'Very Weak';
        strengthBar.style.width = '0%';
        strengthBar.style.backgroundColor = '#ff4d4d';
        scoreValue.textContent = '0';
        lengthValue.textContent = '0 chars';
        
        // Reset all icons
        [lengthIcon, uppercaseIcon, lowercaseIcon, numbersIcon, symbolsIcon].forEach(icon => {
            icon.innerHTML = '○';
            icon.style.color = '#aaa';
        });
        
        // Reset feedback
        feedbackList.innerHTML = '<li>Enter a password to see recommendations</li>';
    }

    // Generate a strong password
    function generateStrongPassword() {
        const length = 16;
        const charset = {
            uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lowercase: 'abcdefghijklmnopqrstuvwxyz',
            numbers: '0123456789',
            symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
        };
        
        // Ensure at least one character from each category
        let password = '';
        password += getRandomChar(charset.uppercase);
        password += getRandomChar(charset.lowercase);
        password += getRandomChar(charset.numbers);
        password += getRandomChar(charset.symbols);
        
        // Fill the rest with random characters from all categories
        const allChars = charset.uppercase + charset.lowercase + charset.numbers + charset.symbols;
        for (let i = password.length; i < length; i++) {
            password += getRandomChar(allChars);
        }
        
        // Shuffle the password
        password = shuffleString(password);
        
        // Set the password and analyze it
        passwordInput.value = password;
        passwordInput.type = 'text';
        togglePasswordBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
        analyzePassword();
    }

    // Get random character from a string
    function getRandomChar(charset) {
        return charset[Math.floor(Math.random() * charset.length)];
    }

    // Shuffle string
    function shuffleString(string) {
        const array = string.split('');
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array.join('');
    }

    // Initial reset
    resetDisplay();
});