from flask import Flask, render_template, request, jsonify
import re
import hashlib
import json
import os

app = Flask(__name__)

class PasswordAnalyzer:
    def __init__(self, password):
        self.password = password
        self.length = len(password)
        self.score = 0
        self.max_score = 100
        self.feedback = []
        self.strength = "Very Weak"
        self.strength_color = "#ff4d4d"
        
    def check_length(self):
        """Check password length"""
        if self.length >= 12:
            self.score += 25
        elif self.length >= 8:
            self.score += 15
            if self.length < 12:
                self.feedback.append("Consider using at least 12 characters for better security")
        else:
            self.feedback.append("Password is too short (minimum 8 characters recommended)")
    
    def check_uppercase(self):
        """Check for uppercase letters"""
        if re.search(r'[A-Z]', self.password):
            self.score += 15
        else:
            self.feedback.append("Add uppercase letters (A-Z)")
    
    def check_lowercase(self):
        """Check for lowercase letters"""
        if re.search(r'[a-z]', self.password):
            self.score += 15
        else:
            self.feedback.append("Add lowercase letters (a-z)")
    
    def check_numbers(self):
        """Check for numbers"""
        if re.search(r'[0-9]', self.password):
            self.score += 15
        else:
            self.feedback.append("Add numbers (0-9)")
    
    def check_symbols(self):
        """Check for special symbols"""
        if re.search(r'[!@#$%^&*(),.?":{}|<>]', self.password):
            self.score += 20
        else:
            self.feedback.append("Add special symbols (!@#$%^&*)")
    
    def check_common_patterns(self):
        """Check for common weak patterns"""
        weak_patterns = [
            r'123456',
            r'password',
            r'qwerty',
            r'abc123',
            r'admin',
            r'welcome',
            r'letmein'
        ]
        
        password_lower = self.password.lower()
        for pattern in weak_patterns:
            if pattern in password_lower:
                self.score -= 10
                self.feedback.append(f"Avoid common patterns like '{pattern}'")
                break
    
    def check_repeating_chars(self):
        """Check for repeating characters"""
        if re.search(r'(.)\1{2,}', self.password):
            self.score -= 5
            self.feedback.append("Avoid repeating characters (aaa, 111, etc.)")
    
    def check_sequential_chars(self):
        """Check for sequential characters"""
        sequences = ['abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '01234567890']
        for seq in sequences:
            for i in range(len(seq) - 2):
                if seq[i:i+3] in self.password.lower():
                    self.score -= 5
                    self.feedback.append("Avoid sequential characters (abc, 123, etc.)")
                    return
    
    def calculate_strength(self):
        """Calculate overall password strength"""
        if self.score >= 80:
            self.strength = "Very Strong"
            self.strength_color = "#2ecc71"
        elif self.score >= 60:
            self.strength = "Strong"
            self.strength_color = "#27ae60"
        elif self.score >= 40:
            self.strength = "Good"
            self.strength_color = "#f39c12"
        elif self.score >= 20:
            self.strength = "Weak"
            self.strength_color = "#e74c3c"
        else:
            self.strength = "Very Weak"
            self.strength_color = "#ff4d4d"
    
    def analyze(self):
        """Run all checks and return analysis"""
        self.check_length()
        self.check_uppercase()
        self.check_lowercase()
        self.check_numbers()
        self.check_symbols()
        self.check_common_patterns()
        self.check_repeating_chars()
        self.check_sequential_chars()
        
        # Ensure score is within bounds
        self.score = max(0, min(self.score, self.max_score))
        
        self.calculate_strength()
        
        return {
            'score': self.score,
            'max_score': self.max_score,
            'strength': self.strength,
            'strength_color': self.strength_color,
            'length': self.length,
            'feedback': self.feedback,
            'has_uppercase': bool(re.search(r'[A-Z]', self.password)),
            'has_lowercase': bool(re.search(r'[a-z]', self.password)),
            'has_numbers': bool(re.search(r'[0-9]', self.password)),
            'has_symbols': bool(re.search(r'[!@#$%^&*(),.?":{}|<>]', self.password))
        }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze_password():
    data = request.json
    password = data.get('password', '')
    
    if not password:
        return jsonify({'error': 'No password provided'}), 400
    
    analyzer = PasswordAnalyzer(password)
    result = analyzer.analyze()
    
    return jsonify(result)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)