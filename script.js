// Authentication Management
function initializeAuth() {
    // Check authentication status first
    const isLoggedIn = checkAuthentication();
    
    // Initialize auth forms if on auth pages
    if (window.location.pathname.includes('login.html')) {
        initializeLoginForm();
    }
    
    if (window.location.pathname.includes('signup.html')) {
        initializeSignupForm();
    }
    
    // Initialize logout functionality for all pages
    initializeLogout();
    
    return isLoggedIn;
}

function checkAuthentication() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Pages that don't require authentication
    const publicPages = ['login.html', 'signup.html'];
    const isPublicPage = publicPages.includes(currentPage);
    
    // Redirect logic
    if (!isLoggedIn && !isPublicPage) {
        // Not logged in and trying to access protected page - redirect to login
        console.log('Not logged in, redirecting to login');
        window.location.href = 'login.html';
        return false;
    }
    
    if (isLoggedIn && isPublicPage) {
        // Already logged in and trying to access auth pages - redirect to dashboard
        console.log('Already logged in, redirecting to dashboard');
        window.location.href = 'index.html';
        return true;
    }
    
    console.log('Auth check passed, logged in:', isLoggedIn);
    return isLoggedIn;
}

function initializeLoginForm() {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        if (validateLogin(email, password)) {
            loginUser(email);
        } else {
            showError('login-form', 'Invalid email or password. Please try again.');
        }
    });
    
    // Add real-time validation
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    
    if (emailInput) {
        emailInput.addEventListener('input', clearErrors);
    }
    
    if (passwordInput) {
        passwordInput.addEventListener('input', clearErrors);
    }
}

function initializeSignupForm() {
    const signupForm = document.getElementById('signup-form');
    if (!signupForm) return;
    
    // Password strength indicator
    const passwordInput = document.getElementById('signup-password');
    if (passwordInput) {
        passwordInput.addEventListener('input', updatePasswordStrength);
    }
    
    // Confirm password validation
    const confirmPasswordInput = document.getElementById('confirm-password');
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', validatePasswordMatch);
    }
    
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        if (validateSignup(name, email, password, confirmPassword)) {
            registerUser(name, email, password);
        }
    });
}

function validateLogin(email, password) {
    // Get stored user data
    const storedUsers = JSON.parse(localStorage.getItem('users')) || [];
    const user = storedUsers.find(u => u.email === email && u.password === password);
    
    return user !== undefined;
}

function validateSignup(name, email, password, confirmPassword) {
    // Clear previous errors
    clearErrors();
    
    let isValid = true;
    
    // Name validation
    if (name.trim().length < 2) {
        showFieldError('signup-name', 'Name must be at least 2 characters long');
        isValid = false;
    }
    
    // Email validation
    if (!isValidEmail(email)) {
        showFieldError('signup-email', 'Please enter a valid email address');
        isValid = false;
    }
    
    // Check if email already exists
    const storedUsers = JSON.parse(localStorage.getItem('users')) || [];
    if (storedUsers.find(u => u.email === email)) {
        showFieldError('signup-email', 'This email is already registered');
        isValid = false;
    }
    
    // Password validation
    if (password.length < 6) {
        showFieldError('signup-password', 'Password must be at least 6 characters long');
        isValid = false;
    }
    
    // Confirm password validation
    if (password !== confirmPassword) {
        showFieldError('confirm-password', 'Passwords do not match');
        isValid = false;
    }
    
    return isValid;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function updatePasswordStrength() {
    const password = document.getElementById('signup-password').value;
    const strengthBar = document.getElementById('password-strength');
    const strengthText = document.getElementById('password-text');
    
    if (!strengthBar || !strengthText) return;
    
    let strength = 0;
    let text = 'Password strength';
    let color = '#dc3545';
    
    if (password.length >= 6) strength += 25;
    if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength += 25;
    if (password.match(/\d/)) strength += 25;
    if (password.match(/[^a-zA-Z\d]/)) strength += 25;
    
    if (strength >= 75) {
        text = 'Strong password';
        color = '#28a745';
    } else if (strength >= 50) {
        text = 'Medium password';
        color = '#ffc107';
    } else if (strength >= 25) {
        text = 'Weak password';
        color = '#fd7e14';
    } else {
        text = 'Very weak password';
        color = '#dc3545';
    }
    
    strengthBar.style.width = strength + '%';
    strengthBar.style.background = color;
    strengthText.textContent = text;
    strengthText.style.color = color;
}

function validatePasswordMatch() {
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const confirmInput = document.getElementById('confirm-password');
    
    if (!confirmInput) return;
    
    if (confirmPassword && password !== confirmPassword) {
        confirmInput.classList.add('input-error');
        confirmInput.classList.remove('input-success');
    } else if (confirmPassword && password === confirmPassword) {
        confirmInput.classList.remove('input-error');
        confirmInput.classList.add('input-success');
    } else {
        confirmInput.classList.remove('input-error', 'input-success');
    }
}

function registerUser(name, email, password) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Create new user
    const newUser = {
        id: Date.now().toString(),
        name: name,
        email: email,
        password: password,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Show success message
    showSuccess('Account created successfully! Redirecting to login...');
    
    // Redirect to login after 2 seconds
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 2000);
}

function loginUser(email) {
    // Set login state
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', email);
    
    // Show success message
    showSuccess('Login successful! Redirecting...');
    
    // Redirect to dashboard after 1 second
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

function initializeLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    console.log('Logout button found:', logoutBtn);
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logoutUser);
        
        // Show/hide logout button based on authentication
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        if (isLoggedIn) {
            logoutBtn.style.display = 'block';
        } else {
            logoutBtn.style.display = 'none';
        }
    }
}

function logoutUser() {
    console.log('Logout initiated');
    
    // Clear authentication data
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    
    // Show logout message
    alert('You have been logged out successfully!');
    
    // Redirect to login page
    window.location.href = 'login.html';
}

// Utility functions for error handling
function showError(formId, message) {
    const form = document.getElementById(formId);
    if (!form) return;
    
    let errorDiv = form.querySelector('.error-message');
    
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        form.insertBefore(errorDiv, form.firstChild);
    }
    
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    let errorDiv = field.parentNode.querySelector('.error-message');
    
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        field.parentNode.appendChild(errorDiv);
    }
    
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    field.classList.add('input-error');
}

function clearErrors() {
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(error => {
        error.style.display = 'none';
    });
    
    const errorInputs = document.querySelectorAll('.input-error');
    errorInputs.forEach(input => {
        input.classList.remove('input-error');
    });
}

function showSuccess(message) {
    // Remove existing success messages
    const existingSuccess = document.querySelector('.success-message');
    if (existingSuccess) {
        existingSuccess.remove();
    }
    
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    successDiv.style.display = 'block';
    
    const form = document.querySelector('form');
    if (form) {
        form.parentNode.insertBefore(successDiv, form);
    }
}
// Global Variables
let currentInput = '';
let currentResult = '';
let operator = null;
let waitingForNewInput = false;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing app...');
    
    // Initialize authentication first
    const isAuthenticated = initializeAuth();
    
    // Only initialize other features if user is authenticated and on main pages
    if (isAuthenticated || 
        window.location.pathname.includes('login.html') || 
        window.location.pathname.includes('signup.html')) {
        
        console.log('Initializing app features...');
        
        // Initialize theme
        initializeTheme();
        
        // Initialize navigation
        initializeNavigation();
        // Initialize help modal (add this line)
        initializeHelpModal();
        
        
        // Initialize calculator if on calculator page
        if (window.location.pathname.includes('calculator.html')) {
            initializeCalculator();
        }
        
        // Initialize dashboard if on dashboard page
        if (window.location.pathname.includes('index.html') || 
            window.location.pathname === '/' || 
            window.location.pathname.endsWith('/')) {
            initializeDashboard();
        }
        
        // Initialize compare page
        if (window.location.pathname.includes('compare.html')) {
            initializeCompare();
        }
        
        // Initialize investments page
        if (window.location.pathname.includes('investments.html')) {
            initializeInvestments();
        }
        
        
        // Initialize settings page
        if (window.location.pathname.includes('settings.html')) {
            initializeSettings();
        }
        
        // Initialize analytics page
        if (window.location.pathname.includes('analytics.html')) {
            initializeAnalytics();
        }
        
        // Initialize mobile menu
        initializeMobileMenu();
    }
});
    
    // Add logout button if user is logged in
    if (checkAuthentication()) {
        addLogoutButton();
    }


// Theme Management
function initializeTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    // Apply saved theme
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeButton(savedTheme);
    
    // Add event listener for theme toggle
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeButton(newTheme);
}

function updateThemeButton(theme) {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
    }
}

// Navigation Management
function initializeNavigation() {
    // Highlight active page in navigation
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage || 
            (currentPage === '' && linkHref === 'index.html') ||
            (currentPage === '/' && linkHref === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Mobile Menu
function initializeMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }
}

// Dashboard Management
function initializeDashboard() {
    updateDashboardValues();
    updateTransactionsList();
    drawMonthlyChart();
}

function updateDashboardValues() {
    // Get values from localStorage or set defaults
    const income = parseFloat(localStorage.getItem('income')) || 0;
    const expense = parseFloat(localStorage.getItem('expense')) || 0;
    const balance = income - expense;
    
    // Update DOM elements
    const incomeElement = document.getElementById('income-value');
    const expenseElement = document.getElementById('expense-value');
    const balanceElement = document.getElementById('balance-value');
    
    if (incomeElement) incomeElement.textContent = `$${income.toFixed(2)}`;
    if (expenseElement) expenseElement.textContent = `$${expense.toFixed(2)}`;
    if (balanceElement) balanceElement.textContent = `$${balance.toFixed(2)}`;
}

function updateTransactionsList() {
    const transactionsList = document.getElementById('transactions-list');
    if (!transactionsList) return;
    
    // Get transactions from localStorage
    const transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    
    // Clear the list
    transactionsList.innerHTML = '';
    
    // If no transactions, show empty state
    if (transactions.length === 0) {
        transactionsList.innerHTML = '<p class="empty-state">No transactions yet. Add your first transaction!</p>';
        return;
    }
    
    // Show last 5 transactions
    const recentTransactions = transactions.slice(-5).reverse();
    
    recentTransactions.forEach(transaction => {
        const transactionElement = document.createElement('div');
        transactionElement.className = 'transaction-item';
        
        const typeClass = transaction.type === 'income' ? 'transaction-income' : 'transaction-expense';
        const sign = transaction.type === 'income' ? '+' : '-';
        
        transactionElement.innerHTML = `
            <div class="transaction-info">
                <span class="transaction-name">${transaction.name}</span>
                <span class="transaction-category">${transaction.category}</span>
            </div>
            <div class="transaction-amount ${typeClass}">${sign}$${transaction.amount.toFixed(2)}</div>
        `;
        
        transactionsList.appendChild(transactionElement);
    });
}

function drawMonthlyChart() {
    const canvas = document.getElementById('monthly-chart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw a simple bar chart with dummy data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const incomeData = [1200, 1500, 1300, 1700, 1600, 1800];
    const expenseData = [800, 900, 1000, 1100, 950, 1200];
    
    const maxValue = Math.max(...incomeData, ...expenseData);
    const barWidth = width / months.length / 3;
    const spacing = barWidth / 2;
    
    // Draw grid lines
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-color');
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 5; i++) {
        const y = height - (height / 5) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
    
    // Draw bars
    for (let i = 0; i < months.length; i++) {
        const x = i * (barWidth * 2 + spacing) + spacing;
        
        // Income bar
        const incomeHeight = (incomeData[i] / maxValue) * (height - 40);
        ctx.fillStyle = '#28a745';
        ctx.fillRect(x, height - incomeHeight, barWidth, incomeHeight);
        
        // Expense bar
        const expenseHeight = (expenseData[i] / maxValue) * (height - 40);
        ctx.fillStyle = '#dc3545';
        ctx.fillRect(x + barWidth + spacing / 2, height - expenseHeight, barWidth, expenseHeight);
        
        // Month labels
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-color');
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(months[i], x + barWidth, height - 10);
    }
    
    // Draw legend
    ctx.fillStyle = '#28a745';
    ctx.fillRect(width - 120, 10, 15, 15);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-color');
    ctx.fillText('Income', width - 100, 20);
    
    ctx.fillStyle = '#dc3545';
    ctx.fillRect(width - 120, 30, 15, 15);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-color');
    ctx.fillText('Expense', width - 100, 40);
}

// Calculator Management
function initializeCalculator() {
    const calculatorButtons = document.querySelectorAll('.calc-btn');
    const calculatorInput = document.querySelector('.calculator-input');
    const calculatorResult = document.querySelector('.calculator-result');
    
    // Add event listeners to calculator buttons
    calculatorButtons.forEach(button => {
        button.addEventListener('click', function() {
            const value = this.getAttribute('data-value');
            handleCalculatorInput(value);
        });
    });
    
    // Add keyboard support
    document.addEventListener('keydown', function(event) {
        handleCalculatorKeyPress(event);
    });
    
    // Add event listeners for special buttons
    const addIncomeBtn = document.getElementById('add-income');
    const addExpenseBtn = document.getElementById('add-expense');
    
    if (addIncomeBtn) {
        addIncomeBtn.addEventListener('click', function() {
            addTransaction('income');
        });
    }
    
    if (addExpenseBtn) {
        addExpenseBtn.addEventListener('click', function() {
            addTransaction('expense');
        });
    }
    
    // Initialize calculator display
    updateCalculatorDisplay();
}

function handleCalculatorInput(value) {
    if (value === 'C') {
        // Clear calculator
        currentInput = '';
        currentResult = '';
        operator = null;
        waitingForNewInput = false;
    } else if (value === '=') {
        // Calculate result
        if (currentInput && operator && currentResult) {
            calculateResult();
        }
    } else if (['+', '-', '×', '÷'].includes(value)) {
        // Handle operators
        if (currentInput && !operator) {
            currentResult = currentInput;
            currentInput = '';
        }
        operator = value;
        waitingForNewInput = true;
    } else {
        // Handle numbers and decimal
        if (waitingForNewInput) {
            currentInput = value;
            waitingForNewInput = false;
        } else {
            currentInput += value;
        }
    }
    
    updateCalculatorDisplay();
}

function handleCalculatorKeyPress(event) {
    const key = event.key;
    
    if (key >= '0' && key <= '9') {
        handleCalculatorInput(key);
    } else if (key === '.') {
        handleCalculatorInput('.');
    } else if (key === '+') {
        handleCalculatorInput('+');
    } else if (key === '-') {
        handleCalculatorInput('-');
    } else if (key === '*') {
        handleCalculatorInput('×');
    } else if (key === '/') {
        event.preventDefault();
        handleCalculatorInput('÷');
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        handleCalculatorInput('=');
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
        handleCalculatorInput('C');
    }
}

function calculateResult() {
    const prev = parseFloat(currentResult);
    const current = parseFloat(currentInput);
    
    if (isNaN(prev) || isNaN(current)) return;
    
    switch (operator) {
        case '+':
            currentResult = (prev + current).toString();
            break;
        case '-':
            currentResult = (prev - current).toString();
            break;
        case '×':
            currentResult = (prev * current).toString();
            break;
        case '÷':
            currentResult = (prev / current).toString();
            break;
        default:
            return;
    }
    
    currentInput = '';
    operator = null;
    waitingForNewInput = true;
}

function updateCalculatorDisplay() {
    const calculatorInput = document.querySelector('.calculator-input');
    const calculatorResult = document.querySelector('.calculator-result');
    
    if (calculatorInput) {
        calculatorInput.textContent = currentInput || '0';
    }
    
    if (calculatorResult) {
        if (operator && currentResult) {
            calculatorResult.textContent = `${currentResult} ${operator} ${currentInput || ''}`;
        } else if (currentResult) {
            calculatorResult.textContent = currentResult;
        } else {
            calculatorResult.textContent = '';
        }
    }
}

function addTransaction(type) {
    const amount = parseFloat(currentResult || currentInput);
    
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount first');
        return;
    }
    
    // Get current values from localStorage
    const currentIncome = parseFloat(localStorage.getItem('income')) || 0;
    const currentExpense = parseFloat(localStorage.getItem('expense')) || 0;
    
    // Update values based on transaction type
    if (type === 'income') {
        localStorage.setItem('income', (currentIncome + amount).toString());
    } else {
        localStorage.setItem('expense', (currentExpense + amount).toString());
    }
    
    // Add transaction to history
    const transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    transactions.push({
        name: type === 'income' ? 'Income' : 'Expense',
        amount: amount,
        type: type,
        category: type === 'income' ? 'Income' : 'General',
        date: new Date().toISOString()
    });
    
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    // Reset calculator
    currentInput = '';
    currentResult = '';
    operator = null;
    waitingForNewInput = false;
    updateCalculatorDisplay();
    
    // Show success message
    alert(`${type.charAt(0).toUpperCase() + type.slice(1)} of $${amount.toFixed(2)} added successfully!`);
    
    // If we're on the dashboard, update it
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        updateDashboardValues();
        updateTransactionsList();
    }
}

// Compare Page Management
function initializeCompare() {
    const compareButton = document.getElementById('compare-button');
    
    if (compareButton) {
        compareButton.addEventListener('click', compareItems);
    }
}

function compareItems() {
    const item1Name = document.getElementById('item1-name').value || 'Item 1';
    const item1Price = parseFloat(document.getElementById('item1-price').value);
    const item2Name = document.getElementById('item2-name').value || 'Item 2';
    const item2Price = parseFloat(document.getElementById('item2-price').value);
    
    if (isNaN(item1Price) || isNaN(item2Price)) {
        alert('Please enter valid prices for both items');
        return;
    }
    
    const resultElement = document.getElementById('compare-result');
    
    if (item1Price < item2Price) {
        const savings = item2Price - item1Price;
        const percentage = ((item2Price - item1Price) / item2Price * 100).toFixed(1);
        resultElement.innerHTML = `
            <h3>${item1Name} is cheaper!</h3>
            <p>You save $${savings.toFixed(2)} (${percentage}%) by choosing ${item1Name}</p>
        `;
        resultElement.style.backgroundColor = 'rgba(40, 167, 69, 0.1)';
    } else if (item2Price < item1Price) {
        const savings = item1Price - item2Price;
        const percentage = ((item1Price - item2Price) / item1Price * 100).toFixed(1);
        resultElement.innerHTML = `
            <h3>${item2Name} is cheaper!</h3>
            <p>You save $${savings.toFixed(2)} (${percentage}%) by choosing ${item2Name}</p>
        `;
        resultElement.style.backgroundColor = 'rgba(40, 167, 69, 0.1)';
    } else {
        resultElement.innerHTML = `
            <h3>Both items cost the same</h3>
            <p>There's no price difference between ${item1Name} and ${item2Name}</p>
        `;
        resultElement.style.backgroundColor = 'rgba(255, 193, 7, 0.1)';
    }
}

// Investments Page Management
function initializeInvestments() {
    updateInvestmentCards();
    
    const addInvestmentBtn = document.getElementById('add-investment');
    if (addInvestmentBtn) {
        addInvestmentBtn.addEventListener('click', addInvestment);
    }
}

function updateInvestmentCards() {
    const investments = JSON.parse(localStorage.getItem('investments')) || [
        { name: 'Stocks', invested: 5000, current: 5200 },
        { name: 'Bonds', invested: 3000, current: 3100 },
        { name: 'Crypto', invested: 2000, current: 1800 }
    ];
    
    localStorage.setItem('investments', JSON.stringify(investments));
    
    const totalInvestedElement = document.getElementById('total-invested');
    const currentValueElement = document.getElementById('current-value');
    const profitLossElement = document.getElementById('profit-loss');
    
    let totalInvested = 0;
    let currentValue = 0;
    
    investments.forEach(investment => {
        totalInvested += investment.invested;
        currentValue += investment.current;
    });
    
    const profitLoss = currentValue - totalInvested;
    const profitLossPercentage = ((profitLoss / totalInvested) * 100).toFixed(2);
    
    if (totalInvestedElement) totalInvestedElement.textContent = `$${totalInvested.toFixed(2)}`;
    if (currentValueElement) currentValueElement.textContent = `$${currentValue.toFixed(2)}`;
    
    if (profitLossElement) {
        profitLossElement.textContent = `$${profitLoss.toFixed(2)} (${profitLossPercentage}%)`;
        if (profitLoss >= 0) {
            profitLossElement.style.color = 'var(--success-color)';
        } else {
            profitLossElement.style.color = 'var(--danger-color)';
        }
    }
    
    // Update investment list
    const investmentList = document.getElementById('investment-list');
    if (investmentList) {
        investmentList.innerHTML = '';
        
        investments.forEach(investment => {
            const profitLoss = investment.current - investment.invested;
            const profitLossPercentage = ((profitLoss / investment.invested) * 100).toFixed(2);
            
            const investmentElement = document.createElement('div');
            investmentElement.className = 'transaction-item';
            investmentElement.innerHTML = `
                <div class="transaction-info">
                    <span class="transaction-name">${investment.name}</span>
                    <span class="transaction-category">Invested: $${investment.invested.toFixed(2)}</span>
                </div>
                <div class="transaction-amount ${profitLoss >= 0 ? 'transaction-income' : 'transaction-expense'}">
                    $${investment.current.toFixed(2)} (${profitLoss >= 0 ? '+' : ''}${profitLossPercentage}%)
                </div>
            `;
            
            investmentList.appendChild(investmentElement);
        });
    }
}

function addInvestment() {
    const name = document.getElementById('investment-name').value;
    const invested = parseFloat(document.getElementById('investment-amount').value);
    const current = parseFloat(document.getElementById('current-value-input').value);
    
    if (!name || isNaN(invested) || isNaN(current)) {
        alert('Please fill all fields with valid values');
        return;
    }
    
    const investments = JSON.parse(localStorage.getItem('investments')) || [];
    investments.push({ name, invested, current });
    
    localStorage.setItem('investments', JSON.stringify(investments));
    
    // Reset form
    document.getElementById('investment-name').value = '';
    document.getElementById('investment-amount').value = '';
    document.getElementById('current-value-input').value = '';
    
    // Update display
    updateInvestmentCards();
    
    alert('Investment added successfully!');
}
// Help Modal Management
function initializeHelpModal() {
    // Create and add help button to all main pages
    if (!document.getElementById('help-btn') && 
        !window.location.pathname.includes('login.html') && 
        !window.location.pathname.includes('signup.html') &&
        !window.location.pathname.includes('privacy.html')) {
        createHelpButton();
    }
    
    // Initialize help modal
    initializeModalEvents();
}

function createHelpButton() {
    const helpButton = document.createElement('button');
    helpButton.id = 'help-btn';
    helpButton.className = 'help-btn';
    helpButton.innerHTML = '?';
    helpButton.title = 'Get Help & Investment Suggestions';
    
    document.body.appendChild(helpButton);
    
    // Add click event
    helpButton.addEventListener('click', openHelpModal);
}

function initializeModalEvents() {
    // Close modal when clicking outside
    document.addEventListener('click', function(e) {
        const modal = document.getElementById('help-modal');
        if (modal && e.target === modal) {
            closeHelpModal();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeHelpModal();
        }
    });
}

function openHelpModal() {
    // Create modal if it doesn't exist
    if (!document.getElementById('help-modal')) {
        createHelpModal();
    }
    
    const modal = document.getElementById('help-modal');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeHelpModal() {
    const modal = document.getElementById('help-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function createHelpModal() {
    const modal = document.createElement('div');
    modal.id = 'help-modal';
    modal.className = 'help-modal';
    
    modal.innerHTML = `
        <div class="help-modal-content">
            <div class="help-modal-header">
                <h2>💡 Help & Investment Guide</h2>
                <button class="close-modal">&times;</button>
            </div>
            <div class="help-modal-body">
                <div class="help-section">
                    <h3><span>📈</span> Smart Investment Suggestions</h3>
                    <p>Based on current market trends, here are some investment opportunities:</p>
                    
                    <div class="investment-suggestion">
                        <h4><span>⭐</span> Top Picks for Beginners</h4>
                        <div class="investment-list">
                            <div class="investment-item">
                                <h5><span>🏦</span> NIFTY 50 Index Funds</h5>
                                <div class="investment-metric">
                                    <span>Risk Level:</span>
                                    <span class="metric-value"><span class="risk-indicator risk-low">Low</span></span>
                                </div>
                                <div class="investment-metric">
                                    <span>Expected Return:</span>
                                    <span class="metric-value positive">10-12% annually</span>
                                </div>
                                <div class="investment-metric">
                                    <span>Minimum Investment:</span>
                                    <span class="metric-value">₹500/month</span>
                                </div>
                                <p><strong>Why invest?</strong> Diversified exposure to India's top 50 companies. Perfect for long-term wealth creation.</p>
                            </div>
                            
                            <div class="investment-item">
                                <h5><span>🔬</span> Technology Sector Funds</h5>
                                <div class="investment-metric">
                                    <span>Risk Level:</span>
                                    <span class="metric-value"><span class="risk-indicator risk-medium">Medium</span></span>
                                </div>
                                <div class="investment-metric">
                                    <span>Expected Return:</span>
                                    <span class="metric-value positive">12-15% annually</span>
                                </div>
                                <div class="investment-metric">
                                    <span>Minimum Investment:</span>
                                    <span class="metric-value">₹1,000/month</span>
                                </div>
                                <p><strong>Why invest?</strong> High growth potential in digital transformation and tech innovation.</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="investment-suggestion">
                        <h4><span>🎯</span> For Experienced Investors</h4>
                        <div class="investment-list">
                            <div class="investment-item">
                                <h5><span>⚡</span> Swing Trading Opportunities</h5>
                                <div class="investment-metric">
                                    <span>Risk Level:</span>
                                    <span class="metric-value"><span class="risk-indicator risk-high">High</span></span>
                                </div>
                                <div class="investment-metric">
                                    <span>Timeframe:</span>
                                    <span class="metric-value">1-4 weeks</span>
                                </div>
                                <div class="investment-metric">
                                    <span>Capital Required:</span>
                                    <span class="metric-value">₹10,000+</span>
                                </div>
                                <p><strong>Current opportunity:</strong> Banking stocks showing bullish patterns. Consider HDFC Bank, ICICI Bank.</p>
                            </div>
                            
                            <div class="investment-item">
                                <h5><span>🌍</span> International ETFs</h5>
                                <div class="investment-metric">
                                    <span>Risk Level:</span>
                                    <span class="metric-value"><span class="risk-indicator risk-medium">Medium</span></span>
                                </div>
                                <div class="investment-metric">
                                    <span>Expected Return:</span>
                                    <span class="metric-value positive">8-10% annually</span>
                                </div>
                                <div class="investment-metric">
                                    <span>Currency Risk:</span>
                                    <span class="metric-value neutral">Moderate</span>
                                </div>
                                <p><strong>Why invest?</strong> Diversify globally with US S&P 500 or NASDAQ 100 ETFs.</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="help-section">
                    <h3><span>💡</span> Quick Financial Tips</h3>
                    <div class="quick-tips">
                        <div class="tip-card">
                            <span>💰</span>
                            <h5>Emergency Fund</h5>
                            <p>Maintain 6 months of expenses in liquid assets</p>
                        </div>
                        <div class="tip-card">
                            <span>📊</span>
                            <h5>Diversify</h5>
                            <p>Spread investments across different asset classes</p>
                        </div>
                        <div class="tip-card">
                            <span>⏰</span>
                            <h5>Start Early</h5>
                            <p>Time in market beats timing the market</p>
                        </div>
                        <div class="tip-card">
                            <span>🎯</span>
                            <h5>Set Goals</h5>
                            <p>Define clear financial objectives with timelines</p>
                        </div>
                    </div>
                </div>
                
                <div class="help-section">
                    <h3><span>🛡️</span> Risk Management</h3>
                    <ul>
                        <li><strong>Never invest more than you can afford to lose</strong></li>
                        <li>Diversify your portfolio across sectors</li>
                        <li>Review your investments quarterly</li>
                        <li>Consider your risk tolerance before investing</li>
                        <li>Keep some cash for market opportunities</li>
                    </ul>
                </div>
                
                <div class="footer-links">
                    <a href="privacy.html" class="footer-link">Privacy Policy</a>
                    <a href="#" class="footer-link">Terms of Service</a>
                    <a href="#" class="footer-link">Contact Support</a>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add close event to the close button
    const closeButton = modal.querySelector('.close-modal');
    closeButton.addEventListener('click', closeHelpModal);
}

// Investment opportunity generator (for dynamic suggestions)
function generateInvestmentOpportunities() {
    const opportunities = [
        {
            name: "NIFTY 50 Index Fund",
            type: "Equity",
            risk: "Low",
            return: "10-12%",
            minInvestment: "₹500",
            description: "Diversified exposure to India's top 50 companies"
        },
        {
            name: "Sectoral Fund - Technology",
            type: "Equity",
            risk: "Medium",
            return: "12-15%",
            minInvestment: "₹1,000",
            description: "High growth potential in tech sector"
        },
        {
            name: "Corporate Bond Fund",
            type: "Debt",
            risk: "Low",
            return: "7-8%",
            minInvestment: "₹5,000",
            description: "Stable returns with lower risk"
        },
        {
            name: "Small Cap Fund",
            type: "Equity",
            risk: "High",
            return: "15-18%",
            minInvestment: "₹1,000",
            description: "High growth potential with higher risk"
        }
    ];
    
    return opportunities;
}

// Settings Page Management
function initializeSettings() {
    const resetButton = document.getElementById('reset-data');
    if (resetButton) {
        resetButton.addEventListener('click', resetAllData);
    }
}

function resetAllData() {
    if (confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
        localStorage.removeItem('income');
        localStorage.removeItem('expense');
        localStorage.removeItem('transactions');
        localStorage.removeItem('investments');
        
        alert('All data has been reset successfully!');
        
        // If we're on the dashboard, update it
        if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
            updateDashboardValues();
            updateTransactionsList();
        }
        
        // If we're on the investments page, update it
        if (window.location.pathname.includes('investments.html')) {
            updateInvestmentCards();
        }
    }
}

// Analytics Page Management
function initializeAnalytics() {
    drawAnalyticsCharts();
    updateAnalyticsSummary();
}

function drawAnalyticsCharts() {
    // Draw pie chart for expense categories
    const pieCanvas = document.getElementById('expense-pie-chart');
    if (pieCanvas) {
        const ctx = pieCanvas.getContext('2d');
        const width = pieCanvas.width;
        const height = pieCanvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 10;
        
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Dummy data for expense categories
        const categories = [
            { name: 'Food', value: 35, color: '#6c63ff' },
            { name: 'Transport', value: 20, color: '#4a44c9' },
            { name: 'Entertainment', value: 15, color: '#8a84ff' },
            { name: 'Utilities', value: 20, color: '#a5a1ff' },
            { name: 'Other', value: 10, color: '#c1beff' }
        ];
        
        let startAngle = 0;
        
        categories.forEach(category => {
            const sliceAngle = (category.value / 100) * 2 * Math.PI;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            
            ctx.fillStyle = category.color;
            ctx.fill();
            
            startAngle += sliceAngle;
        });
        
        // Draw legend
        let legendY = 20;
        categories.forEach(category => {
            ctx.fillStyle = category.color;
            ctx.fillRect(width - 120, legendY, 15, 15);
            
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-color');
            ctx.font = '12px Arial';
            ctx.fillText(`${category.name} (${category.value}%)`, width - 100, legendY + 10);
            
            legendY += 20;
        });
    }
    
    // Draw bar chart for monthly trends
    const barCanvas = document.getElementById('monthly-bar-chart');
    if (barCanvas) {
        const ctx = barCanvas.getContext('2d');
        const width = barCanvas.width;
        const height = barCanvas.height;
        
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Dummy data for monthly trends
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        const incomeData = [1200, 1500, 1300, 1700, 1600, 1800];
        const expenseData = [800, 900, 1000, 1100, 950, 1200];
        
        const maxValue = Math.max(...incomeData, ...expenseData);
        const barWidth = width / months.length / 3;
        const spacing = barWidth / 2;
        
        // Draw grid lines
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-color');
        ctx.lineWidth = 1;
        
        for (let i = 0; i <= 5; i++) {
            const y = height - (height / 5) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        
        // Draw bars
        for (let i = 0; i < months.length; i++) {
            const x = i * (barWidth * 2 + spacing) + spacing;
            
            // Income bar
            const incomeHeight = (incomeData[i] / maxValue) * (height - 40);
            ctx.fillStyle = '#28a745';
            ctx.fillRect(x, height - incomeHeight, barWidth, incomeHeight);
            
            // Expense bar
            const expenseHeight = (expenseData[i] / maxValue) * (height - 40);
            ctx.fillStyle = '#dc3545';
            ctx.fillRect(x + barWidth + spacing / 2, height - expenseHeight, barWidth, expenseHeight);
            
            // Month labels
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-color');
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(months[i], x + barWidth, height - 10);
        }
    }
}

function updateAnalyticsSummary() {
    const income = parseFloat(localStorage.getItem('income')) || 0;
    const expense = parseFloat(localStorage.getItem('expense')) || 0;
    
    const topCategoryElement = document.getElementById('top-category');
    const monthlyTotalElement = document.getElementById('monthly-total');
    const savingsRateElement = document.getElementById('savings-rate');
    
    if (topCategoryElement) topCategoryElement.textContent = 'Food (35%)';
    if (monthlyTotalElement) monthlyTotalElement.textContent = `$${expense.toFixed(2)}`;
    
    if (savingsRateElement) {
        const savingsRate = income > 0 ? ((income - expense) / income * 100).toFixed(1) : 0;
        savingsRateElement.textContent = `${savingsRate}%`;
    }
}
// Create test user if no users exist
function createTestUser() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.length === 0) {
        const testUser = {
            id: '1',
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123',
            createdAt: new Date().toISOString()
        };
        users.push(testUser);
        localStorage.setItem('users', JSON.stringify(users));
        console.log('Test user created: test@example.com / password123');
    }
}

// Call this function when the app loads
document.addEventListener('DOMContentLoaded', function() {
    createTestUser();
    // ... rest of initialization code
});
// Debug function to check authentication status
function debugAuth() {
    console.log('=== AUTH DEBUG INFO ===');
    console.log('isLoggedIn:', localStorage.getItem('isLoggedIn'));
    console.log('currentUser:', localStorage.getItem('currentUser'));
    console.log('Users in storage:', JSON.parse(localStorage.getItem('users') || '[]'));
    console.log('Current page:', window.location.pathname);
    console.log('Logout button:', document.getElementById('logout-btn'));
    console.log('========================');
}

// Call debug on load for troubleshooting
// debugAuth();