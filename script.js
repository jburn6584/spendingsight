// State management
let income = 0;
let incomeType = 'yearly';
let weeklyHours = 40;
let payments = [];
let nextPaymentId = 1;

// DOM Elements
const incomeTypeRadios = document.querySelectorAll('input[name="incomeType"]');
const incomeAmountInput = document.getElementById('incomeAmount');
const incomeLabel = document.getElementById('incomeLabel');
const hoursPerWeekDiv = document.getElementById('hoursPerWeek');
const weeklyHoursInput = document.getElementById('weeklyHours');
const hoursPerYearInput = document.getElementById('hoursPerYear');

const yearlyIncomeEl = document.getElementById('yearlyIncome');
const monthlyIncomeEl = document.getElementById('monthlyIncome');
const weeklyIncomeEl = document.getElementById('weeklyIncome');
const dailyIncomeEl = document.getElementById('dailyIncome');
const hourlyIncomeEl = document.getElementById('hourlyIncome');

const addPaymentBtn = document.getElementById('addPaymentBtn');
const paymentModal = document.getElementById('paymentModal');
const closeModalBtn = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const savePaymentBtn = document.getElementById('savePaymentBtn');

const paymentNameInput = document.getElementById('paymentName');
const paymentAmountInput = document.getElementById('paymentAmount');
const paymentFrequencySelect = document.getElementById('paymentFrequency');
const customDaysGroup = document.getElementById('customDaysGroup');
const customDaysInput = document.getElementById('customDays');

const paymentsContainer = document.getElementById('paymentsContainer');
const emptyState = document.getElementById('emptyState');

const remainingYearlyEl = document.getElementById('remainingYearly');
const remainingPercentageEl = document.getElementById('remainingPercentage');
const totalSpentEl = document.getElementById('totalSpent');
const spentPercentageEl = document.getElementById('spentPercentage');
const impactList = document.getElementById('impactList');

const hoursSection = document.getElementById('hoursSection');
const hoursBreakdownContainer = document.getElementById('hoursBreakdownContainer');
const totalHoursNeededEl = document.getElementById('totalHoursNeeded');
const percentageOfYearEl = document.getElementById('percentageOfYear');
const remainingHoursEl = document.getElementById('remainingHours');

// Savings Calculator Modal Elements
const savingsModal = document.getElementById('savingsModal');
const closeSavingsModalBtn = document.getElementById('closeSavingsModal');
const closeSavingsBtn = document.getElementById('closeSavingsBtn');
const savingsPaymentNameEl = document.getElementById('savingsPaymentName');
const currentCostAmountEl = document.getElementById('currentCostAmount');
const currentCostFrequencyEl = document.getElementById('currentCostFrequency');
const currentYearlyCostEl = document.getElementById('currentYearlyCost');
const currentHoursNeededEl = document.getElementById('currentHoursNeeded');
const alternativeCostInput = document.getElementById('alternativeCost');
const alternativeYearlyCostEl = document.getElementById('alternativeYearlyCost');
const alternativeHoursNeededEl = document.getElementById('alternativeHoursNeeded');
const savingsPerPaymentEl = document.getElementById('savingsPerPayment');
const savingsPerYearEl = document.getElementById('savingsPerYear');
const hoursSavedEl = document.getElementById('hoursSaved');
const percentReclaimedEl = document.getElementById('percentReclaimed');
const savings5YearEl = document.getElementById('savings5Year');
const savings10YearEl = document.getElementById('savings10Year');
const savings20YearEl = document.getElementById('savings20Year');
const savingsInsightsEl = document.getElementById('savingsInsights');

let currentSavingsPayment = null;
let selectedPaymentIds = new Set();

// Combined Savings Modal Elements
const compareSelectedBtn = document.getElementById('compareSelectedBtn');
const combinedSavingsModal = document.getElementById('combinedSavingsModal');
const closeCombinedSavingsModalBtn = document.getElementById('closeCombinedSavingsModal');
const closeCombinedSavingsBtn = document.getElementById('closeCombinedSavingsBtn');
const combinedPaymentsList = document.getElementById('combinedPaymentsList');
const combinedCurrentTotalEl = document.getElementById('combinedCurrentTotal');
const combinedCurrentHoursEl = document.getElementById('combinedCurrentHours');
const combinedAlternativeTotalEl = document.getElementById('combinedAlternativeTotal');
const combinedAlternativeHoursEl = document.getElementById('combinedAlternativeHours');
const combinedSavingsPerYearEl = document.getElementById('combinedSavingsPerYear');
const combinedHoursSavedEl = document.getElementById('combinedHoursSaved');
const combinedPercentReclaimedEl = document.getElementById('combinedPercentReclaimed');
const combinedMonthlySavingsEl = document.getElementById('combinedMonthlySavings');
const combinedSavings5YearEl = document.getElementById('combinedSavings5Year');
const combinedSavings10YearEl = document.getElementById('combinedSavings10Year');
const combinedSavings20YearEl = document.getElementById('combinedSavings20Year');
const combinedSavingsInsightsEl = document.getElementById('combinedSavingsInsights');

// Event Listeners
incomeTypeRadios.forEach(radio => {
    radio.addEventListener('change', handleIncomeTypeChange);
});

incomeAmountInput.addEventListener('input', calculateIncome);
weeklyHoursInput.addEventListener('input', calculateIncome);
hoursPerYearInput.addEventListener('input', () => {
    updateHoursBreakdown();
    saveToLocalStorage();
});

addPaymentBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
savePaymentBtn.addEventListener('click', savePayment);

paymentFrequencySelect.addEventListener('change', (e) => {
    if (e.target.value === 'custom') {
        customDaysGroup.style.display = 'block';
    } else {
        customDaysGroup.style.display = 'none';
    }
});

// Click outside modal to close
paymentModal.addEventListener('click', (e) => {
    if (e.target === paymentModal) {
        closeModal();
    }
});

closeSavingsModalBtn.addEventListener('click', closeSavingsModal);
closeSavingsBtn.addEventListener('click', closeSavingsModal);

savingsModal.addEventListener('click', (e) => {
    if (e.target === savingsModal) {
        closeSavingsModal();
    }
});

alternativeCostInput.addEventListener('input', updateSavingsCalculation);

compareSelectedBtn.addEventListener('click', openCombinedSavingsCalculator);
closeCombinedSavingsModalBtn.addEventListener('click', closeCombinedSavingsModal);
closeCombinedSavingsBtn.addEventListener('click', closeCombinedSavingsModal);

combinedSavingsModal.addEventListener('click', (e) => {
    if (e.target === combinedSavingsModal) {
        closeCombinedSavingsModal();
    }
});

// Functions
function handleIncomeTypeChange(e) {
    incomeType = e.target.value;
    
    if (incomeType === 'yearly') {
        incomeLabel.textContent = 'per year';
        hoursPerWeekDiv.style.display = 'none';
    } else {
        incomeLabel.textContent = 'per hour';
        hoursPerWeekDiv.style.display = 'block';
    }
    
    calculateIncome();
}

function calculateIncome() {
    const inputValue = parseFloat(incomeAmountInput.value) || 0;
    weeklyHours = parseFloat(weeklyHoursInput.value) || 40;
    
    if (incomeType === 'yearly') {
        income = inputValue;
    } else {
        // Calculate yearly income from hourly rate
        income = inputValue * weeklyHours * 52;
    }
    
    updateIncomeBreakdown();
    updateSummary();
    updateHoursBreakdown();
    saveToLocalStorage();
}

function updateIncomeBreakdown() {
    const yearly = income;
    const monthly = income / 12;
    const weekly = income / 52;
    const daily = income / 365;
    const hourly = income / (weeklyHours * 52);
    
    yearlyIncomeEl.textContent = formatCurrency(yearly);
    monthlyIncomeEl.textContent = formatCurrency(monthly);
    weeklyIncomeEl.textContent = formatCurrency(weekly);
    dailyIncomeEl.textContent = formatCurrency(daily);
    hourlyIncomeEl.textContent = formatCurrency(hourly);
}

function openModal() {
    paymentModal.classList.add('active');
    clearModalInputs();
}

function closeModal() {
    paymentModal.classList.remove('active');
}

function clearModalInputs() {
    paymentNameInput.value = '';
    paymentAmountInput.value = '';
    paymentFrequencySelect.value = 'monthly';
    customDaysGroup.style.display = 'none';
    customDaysInput.value = '';
}

function savePayment() {
    const name = paymentNameInput.value.trim();
    const amount = parseFloat(paymentAmountInput.value) || 0;
    const frequency = paymentFrequencySelect.value;
    const customDays = parseInt(customDaysInput.value) || 30;
    
    if (!name) {
        alert('Please enter a payment name');
        return;
    }
    
    if (amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    if (frequency === 'custom' && customDays <= 0) {
        alert('Please enter a valid number of days');
        return;
    }
    
    const payment = {
        id: nextPaymentId++,
        name,
        amount,
        frequency,
        customDays: frequency === 'custom' ? customDays : null,
        yearlyAmount: calculateYearlyAmount(amount, frequency, customDays)
    };
    
    payments.push(payment);
    renderPayments();
    updateSummary();
    closeModal();
}

function calculateYearlyAmount(amount, frequency, customDays) {
    switch (frequency) {
        case 'daily':
            return amount * 365;
        case 'weekly':
            return amount * 52;
        case 'biweekly':
            return amount * 26;
        case 'semimonthly':
            return amount * 24;
        case 'monthly':
            return amount * 12;
        case 'quarterly':
            return amount * 4;
        case 'semiannual':
            return amount * 2;
        case 'yearly':
            return amount;
        case 'custom':
            return amount * (365 / customDays);
        default:
            return amount * 12;
    }
}

function getFrequencyLabel(frequency, customDays) {
    switch (frequency) {
        case 'daily':
            return 'Daily';
        case 'weekly':
            return 'Weekly';
        case 'biweekly':
            return 'Every 2 weeks';
        case 'semimonthly':
            return 'Twice a month';
        case 'monthly':
            return 'Monthly';
        case 'quarterly':
            return 'Every 3 months';
        case 'semiannual':
            return 'Twice a year';
        case 'yearly':
            return 'Yearly';
        case 'custom':
            return `Every ${customDays} days`;
        default:
            return frequency;
    }
}

function renderPayments() {
    if (payments.length === 0) {
        emptyState.style.display = 'block';
        paymentsContainer.innerHTML = '';
        saveToLocalStorage();
        return;
    }
    
    emptyState.style.display = 'none';
    
    paymentsContainer.innerHTML = payments.map(payment => `
        <div class="payment-item">
            <div class="payment-checkbox">
                <input type="checkbox" id="checkbox-${payment.id}" onchange="togglePaymentSelection(${payment.id})" ${selectedPaymentIds.has(payment.id) ? 'checked' : ''}>
            </div>
            <div class="payment-info">
                <div class="payment-name">${escapeHtml(payment.name)}</div>
                <div class="payment-frequency">${getFrequencyLabel(payment.frequency, payment.customDays)}</div>
            </div>
            <div class="payment-impact">
                <div class="payment-amount">${formatCurrency(payment.amount)}</div>
                <div class="payment-yearly">${formatCurrency(payment.yearlyAmount)} / year</div>
            </div>
            <div class="payment-actions">
                <button class="btn-savings" onclick="openSavingsCalculator(${payment.id})">Savings</button>
                <button class="delete-btn" onclick="deletePayment(${payment.id})">Delete</button>
            </div>
        </div>
    `).join('');
    
    updateHoursBreakdown();
    saveToLocalStorage();
}

function deletePayment(id) {
    if (confirm('Are you sure you want to delete this payment?')) {
        payments = payments.filter(p => p.id !== id);
        selectedPaymentIds.delete(id);
        renderPayments();
        updateSummary();
        updateCompareButtonVisibility();
    }
}

function togglePaymentSelection(paymentId) {
    if (selectedPaymentIds.has(paymentId)) {
        selectedPaymentIds.delete(paymentId);
    } else {
        selectedPaymentIds.add(paymentId);
    }
    updateCompareButtonVisibility();
}

function updateCompareButtonVisibility() {
    if (selectedPaymentIds.size >= 2) {
        compareSelectedBtn.style.display = 'block';
        compareSelectedBtn.textContent = `Compare Selected (${selectedPaymentIds.size})`;
    } else {
        compareSelectedBtn.style.display = 'none';
    }
}

function openSavingsCalculator(paymentId) {
    const payment = payments.find(p => p.id === paymentId);
    if (!payment) return;
    
    currentSavingsPayment = payment;
    
    // Set current cost information
    savingsPaymentNameEl.textContent = payment.name;
    currentCostAmountEl.textContent = formatCurrency(payment.amount);
    currentCostFrequencyEl.textContent = getFrequencyLabel(payment.frequency, payment.customDays);
    currentYearlyCostEl.textContent = formatCurrency(payment.yearlyAmount);
    
    const hoursPerYear = parseFloat(hoursPerYearInput.value) || 2080;
    const hourlyRate = income / hoursPerYear;
    const currentHours = payment.yearlyAmount / hourlyRate;
    currentHoursNeededEl.textContent = `${currentHours.toFixed(1)} hrs`;
    
    // Reset alternative cost
    alternativeCostInput.value = '0';
    
    // Update calculations
    updateSavingsCalculation();
    
    // Show modal
    savingsModal.classList.add('active');
}

function closeSavingsModal() {
    savingsModal.classList.remove('active');
    currentSavingsPayment = null;
}

function updateSavingsCalculation() {
    if (!currentSavingsPayment) return;
    
    const alternativeCost = parseFloat(alternativeCostInput.value) || 0;
    const alternativeYearly = calculateYearlyAmount(
        alternativeCost, 
        currentSavingsPayment.frequency, 
        currentSavingsPayment.customDays
    );
    
    const hoursPerYear = parseFloat(hoursPerYearInput.value) || 2080;
    const hourlyRate = income / hoursPerYear;
    const alternativeHours = alternativeYearly / hourlyRate;
    
    // Update alternative cost display
    alternativeYearlyCostEl.textContent = formatCurrency(alternativeYearly);
    alternativeHoursNeededEl.textContent = `${alternativeHours.toFixed(1)} hrs`;
    
    // Calculate savings
    const savingsPerPayment = currentSavingsPayment.amount - alternativeCost;
    const savingsYearly = currentSavingsPayment.yearlyAmount - alternativeYearly;
    const hoursSavedYearly = (currentSavingsPayment.yearlyAmount - alternativeYearly) / hourlyRate;
    const percentOfIncome = income > 0 ? (savingsYearly / income) * 100 : 0;
    
    // Update savings display
    savingsPerPaymentEl.textContent = formatCurrency(savingsPerPayment);
    savingsPerYearEl.textContent = formatCurrency(savingsYearly);
    hoursSavedEl.textContent = `${hoursSavedYearly.toFixed(1)} hrs`;
    percentReclaimedEl.textContent = `${percentOfIncome.toFixed(2)}%`;
    
    // Update long-term projections
    savings5YearEl.textContent = formatCurrency(savingsYearly * 5);
    savings10YearEl.textContent = formatCurrency(savingsYearly * 10);
    savings20YearEl.textContent = formatCurrency(savingsYearly * 20);
    
    // Generate insights
    generateSavingsInsights(savingsYearly, hoursSavedYearly, percentOfIncome);
}

function generateSavingsInsights(yearlyAmount, hoursYearly, percentOfIncome) {
    const insights = [];
    
    if (yearlyAmount > 0) {
        // Work days equivalent
        const workDaysPerYear = 260; // Typical work days in a year
        const hoursPerWorkDay = hoursPerYearInput.value / workDaysPerYear;
        const workDaysSaved = hoursYearly / hoursPerWorkDay;
        
        if (workDaysPerYear >= 1) {
            insights.push(`<div class="insight-item"><span class="insight-highlight">${workDaysSaved.toFixed(1)} work days saved</span> per year</div>`);
        }
        
        // Monthly savings context
        const monthlySavings = yearlyAmount / 12;
        if (monthlySavings >= 100) {
            insights.push(`<div class="insight-item"><span class="insight-highlight">${formatCurrency(monthlySavings)}</span> per month</div>`);
        }
        
        // Weekly hours saved
        const weeklyHoursSaved = hoursYearly / 52;
        if (weeklyHoursSaved >= 1) {
            insights.push(`<div class="insight-item"><span class="insight-highlight">${weeklyHoursSaved.toFixed(1)} hours</span> saved per week</div>`);
        }
        
    } else if (yearlyAmount === 0) {
        insights.push(`<div class="insight-item">Alternative costs the same as current payment</div>`);
    } else {
        insights.push(`<div class="insight-item">Alternative costs more than current payment</div>`);
    }
    
    savingsInsightsEl.innerHTML = insights.join('');
}

function updateSummary() {
    const totalYearlySpending = payments.reduce((sum, p) => sum + p.yearlyAmount, 0);
    const remaining = income - totalYearlySpending;
    const spentPercentage = income > 0 ? (totalYearlySpending / income) * 100 : 0;
    const remainingPercentage = income > 0 ? (remaining / income) * 100 : 100;
    
    remainingYearlyEl.textContent = formatCurrency(remaining);
    remainingPercentageEl.textContent = `${remainingPercentage.toFixed(1)}%`;
    
    totalSpentEl.textContent = formatCurrency(totalYearlySpending);
    spentPercentageEl.textContent = `${spentPercentage.toFixed(1)}%`;
    
    // Update color based on remaining percentage
    const remainingCard = document.querySelector('.total-remaining');
    if (remainingPercentage < 0) {
        remainingCard.style.background = 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)';
    } else if (remainingPercentage < 20) {
        remainingCard.style.background = 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
    } else {
        remainingCard.style.background = 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)';
    }
    
    renderImpactBreakdown(totalYearlySpending);
}

function renderImpactBreakdown(totalSpending) {
    if (payments.length === 0 || income === 0) {
        impactList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">Add payments to see their impact</p>';
        return;
    }
    
    // Sort payments by yearly amount (highest first)
    const sortedPayments = [...payments].sort((a, b) => b.yearlyAmount - a.yearlyAmount);
    
    impactList.innerHTML = sortedPayments.map(payment => {
        const percentage = (payment.yearlyAmount / income) * 100;
        const barWidth = Math.min(percentage, 100);
        
        return `
            <div class="impact-item">
                <div class="impact-name">${escapeHtml(payment.name)}</div>
                <div class="impact-bar-container">
                    <div class="impact-bar" style="width: ${barWidth}%"></div>
                </div>
                <div class="impact-percentage">${percentage.toFixed(2)}%</div>
            </div>
        `;
    }).join('');
}

function updateHoursBreakdown() {
    const hoursPerYear = parseFloat(hoursPerYearInput.value) || 2080;
    
    // Don't show hours section if no income or no payments
    if (income === 0 || payments.length === 0) {
        hoursSection.style.display = 'none';
        return;
    }
    
    hoursSection.style.display = 'block';
    
    const hourlyRate = income / hoursPerYear;
    
    // Calculate hours needed for each payment
    const paymentsWithHours = payments.map(payment => ({
        ...payment,
        hoursNeeded: payment.yearlyAmount / hourlyRate
    }));
    
    // Sort by hours needed (highest first)
    paymentsWithHours.sort((a, b) => b.hoursNeeded - a.hoursNeeded);
    
    // Render hours breakdown
    hoursBreakdownContainer.innerHTML = paymentsWithHours.map(payment => `
        <div class="hours-breakdown-item">
            <div class="hours-breakdown-name">${escapeHtml(payment.name)}</div>
            <div class="hours-breakdown-details">
                <div class="hours-needed">${payment.hoursNeeded.toFixed(1)} hours</div>
                <div class="hours-breakdown-amount">${formatCurrency(payment.yearlyAmount)} / year</div>
            </div>
        </div>
    `).join('');
    
    // Calculate totals
    const totalHours = paymentsWithHours.reduce((sum, p) => sum + p.hoursNeeded, 0);
    const percentageOfYear = (totalHours / hoursPerYear) * 100;
    const remainingHours = hoursPerYear - totalHours;
    
    totalHoursNeededEl.textContent = `${totalHours.toFixed(1)} hours`;
    percentageOfYearEl.textContent = `${percentageOfYear.toFixed(1)}%`;
    remainingHoursEl.textContent = `${remainingHours.toFixed(1)} hours`;
    
    // Update color based on percentage
    if (percentageOfYear >= 100) {
        percentageOfYearEl.style.color = '#ef4444';
    } else if (percentageOfYear >= 80) {
        percentageOfYearEl.style.color = '#f59e0b';
    } else {
        percentageOfYearEl.style.color = 'var(--primary-color)';
    }
}

function openCombinedSavingsCalculator() {
    if (selectedPaymentIds.size < 2) return;
    
    const selectedPayments = payments.filter(p => selectedPaymentIds.has(p.id));
    const hoursPerYear = parseFloat(hoursPerYearInput.value) || 2080;
    const hourlyRate = income / hoursPerYear;
    
    // Calculate current totals
    const totalCurrentYearly = selectedPayments.reduce((sum, p) => sum + p.yearlyAmount, 0);
    const totalCurrentHours = totalCurrentYearly / hourlyRate;
    
    combinedCurrentTotalEl.textContent = formatCurrency(totalCurrentYearly);
    combinedCurrentHoursEl.textContent = `${totalCurrentHours.toFixed(1)} hrs`;
    
    // Build the individual payment inputs
    combinedPaymentsList.innerHTML = selectedPayments.map(payment => `
        <div class="combined-payment-item">
            <div class="combined-payment-header">
                <div class="combined-payment-name">${escapeHtml(payment.name)}</div>
                <div class="combined-payment-current">
                    Currently: ${formatCurrency(payment.amount)} ${getFrequencyLabel(payment.frequency, payment.customDays).toLowerCase()} 
                    (${formatCurrency(payment.yearlyAmount)}/year)
                </div>
            </div>
            <div class="combined-payment-input">
                <label>Alternative cost:</label>
                <div class="input-wrapper">
                    <span class="currency-symbol">$</span>
                    <input type="number" 
                           class="combined-alt-cost" 
                           data-payment-id="${payment.id}"
                           placeholder="0.00" 
                           min="0" 
                           step="0.01" 
                           value="0">
                </div>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to all alternative cost inputs
    document.querySelectorAll('.combined-alt-cost').forEach(input => {
        input.addEventListener('input', updateCombinedSavingsCalculation);
    });
    
    // Initial calculation
    updateCombinedSavingsCalculation();
    
    // Show modal
    combinedSavingsModal.classList.add('active');
}

function closeCombinedSavingsModal() {
    combinedSavingsModal.classList.remove('active');
}

function updateCombinedSavingsCalculation() {
    const selectedPayments = payments.filter(p => selectedPaymentIds.has(p.id));
    const hoursPerYear = parseFloat(hoursPerYearInput.value) || 2080;
    const hourlyRate = income / hoursPerYear;
    
    // Calculate current totals
    const totalCurrentYearly = selectedPayments.reduce((sum, p) => sum + p.yearlyAmount, 0);
    
    // Calculate alternative totals
    let totalAlternativeYearly = 0;
    selectedPayments.forEach(payment => {
        const input = document.querySelector(`.combined-alt-cost[data-payment-id="${payment.id}"]`);
        const altCost = parseFloat(input?.value || 0);
        const altYearly = calculateYearlyAmount(altCost, payment.frequency, payment.customDays);
        totalAlternativeYearly += altYearly;
    });
    
    const totalAlternativeHours = totalAlternativeYearly / hourlyRate;
    
    // Calculate savings
    const savingsYearly = totalCurrentYearly - totalAlternativeYearly;
    const hoursSavedYearly = savingsYearly / hourlyRate;
    const percentOfIncome = income > 0 ? (savingsYearly / income) * 100 : 0;
    const monthlySavings = savingsYearly / 12;
    
    // Update display
    combinedAlternativeTotalEl.textContent = formatCurrency(totalAlternativeYearly);
    combinedAlternativeHoursEl.textContent = `${totalAlternativeHours.toFixed(1)} hrs`;
    
    combinedSavingsPerYearEl.textContent = formatCurrency(savingsYearly);
    combinedHoursSavedEl.textContent = `${hoursSavedYearly.toFixed(1)} hrs`;
    combinedPercentReclaimedEl.textContent = `${percentOfIncome.toFixed(2)}%`;
    combinedMonthlySavingsEl.textContent = formatCurrency(monthlySavings);
    
    combinedSavings5YearEl.textContent = formatCurrency(savingsYearly * 5);
    combinedSavings10YearEl.textContent = formatCurrency(savingsYearly * 10);
    combinedSavings20YearEl.textContent = formatCurrency(savingsYearly * 20);
    
    // Generate insights
    generateCombinedSavingsInsights(savingsYearly, hoursSavedYearly, percentOfIncome, selectedPayments.length);
}

function generateCombinedSavingsInsights(yearlyAmount, hoursYearly, percentOfIncome, numPayments) {
    const insights = [];
    
    if (yearlyAmount > 0) {
        // Work days equivalent
        const workDaysPerYear = 260;
        const hoursPerWorkDay = (parseFloat(hoursPerYearInput.value) || 2080) / workDaysPerYear;
        const workDaysSaved = hoursYearly / hoursPerWorkDay;
        
        if (workDaysSaved >= 1) {
            insights.push(`<div class="insight-item"><span class="insight-highlight">${workDaysSaved.toFixed(1)} work days saved</span> per year by adjusting ${numPayments} payments</div>`);
        }
        
        // Monthly savings context
        const monthlySavings = yearlyAmount / 12;
        if (monthlySavings >= 100) {
            insights.push(`<div class="insight-item"><span class="insight-highlight">${formatCurrency(monthlySavings)}</span> per month in combined savings</div>`);
        }
        
        // Weekly hours saved
        const weeklyHoursSaved = hoursYearly / 52;
        if (weeklyHoursSaved >= 1) {
            insights.push(`<div class="insight-item"><span class="insight-highlight">${weeklyHoursSaved.toFixed(1)} hours</span> saved per week</div>`);
        }
        
        // Income reclaimed context
        if (percentOfIncome >= 5) {
            insights.push(`<div class="insight-item">Reclaiming over <span class="insight-highlight">${percentOfIncome.toFixed(1)}%</span> of annual income</div>`);
        }
        
    } else if (yearlyAmount === 0) {
        insights.push(`<div class="insight-item">Alternative costs equal current costs</div>`);
    } else {
        insights.push(`<div class="insight-item">Alternatives cost more than current payments</div>`);
    }
    
    combinedSavingsInsightsEl.innerHTML = insights.join('');
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// LocalStorage functions
function saveToLocalStorage() {
    const data = {
        income,
        incomeType,
        weeklyHours,
        payments,
        nextPaymentId,
        hoursPerYear: parseFloat(hoursPerYearInput.value) || 2080
    };
    localStorage.setItem('moneyPerspectiveData', JSON.stringify(data));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('moneyPerspectiveData');
    if (!saved) return;
    
    try {
        const data = JSON.parse(saved);
        
        // Restore income settings
        if (data.income !== undefined) {
            income = data.income;
            incomeType = data.incomeType || 'yearly';
            weeklyHours = data.weeklyHours || 40;
            
            // Set the radio button
            document.querySelector(`input[name="incomeType"][value="${incomeType}"]`).checked = true;
            
            // Set hours per week
            weeklyHoursInput.value = weeklyHours;
            
            // Calculate and set the income input based on type
            if (incomeType === 'yearly') {
                incomeAmountInput.value = income;
                incomeLabel.textContent = 'per year';
                hoursPerWeekDiv.style.display = 'none';
            } else {
                const hourlyRate = income / (weeklyHours * 52);
                incomeAmountInput.value = hourlyRate.toFixed(2);
                incomeLabel.textContent = 'per hour';
                hoursPerWeekDiv.style.display = 'block';
            }
        }
        
        // Restore hours per year
        if (data.hoursPerYear) {
            hoursPerYearInput.value = data.hoursPerYear;
        }
        
        // Restore payments
        if (data.payments && Array.isArray(data.payments)) {
            payments = data.payments;
            nextPaymentId = data.nextPaymentId || (Math.max(...payments.map(p => p.id), 0) + 1);
        }
        
        // Update UI
        updateIncomeBreakdown();
        renderPayments();
        updateSummary();
        updateHoursBreakdown();
        
    } catch (e) {
        console.error('Error loading from localStorage:', e);
    }
}

// Initialize
loadFromLocalStorage();
calculateIncome();
renderPayments();
updateSummary();
updateHoursBreakdown();