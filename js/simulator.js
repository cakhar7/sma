// Budget Simulator for Students

class BudgetSimulator {
    constructor() {
        this.categories = [
            { id: 'food', name: 'Makanan & Minuman', budget: 0, spent: 0, color: '#0d6efd' },
            { id: 'transport', name: 'Transportasi', budget: 0, spent: 0, color: '#198754' },
            { id: 'entertainment', name: 'Hiburan', budget: 0, spent: 0, color: '#ffc107' },
            { id: 'education', name: 'Pendidikan', budget: 0, spent: 0, color: '#dc3545' },
            { id: 'savings', name: 'Tabungan', budget: 0, spent: 0, color: '#6f42c1' }
        ];
        
        this.transactions = [];
        this.totalBudget = 0;
    }

    initialize() {
        this.loadFromStorage();
        this.renderCategories();
        this.renderTransactions();
        this.updateSummary();
        
        // Event listeners
        document.getElementById('setBudgetBtn').addEventListener('click', () => this.setBudget());
        document.getElementById('addExpenseBtn').addEventListener('click', () => this.addExpense());
        document.getElementById('resetBudgetBtn').addEventListener('click', () => this.resetBudget());
    }

    setBudget() {
        const total = parseFloat(document.getElementById('totalBudget').value) || 0;
        
        if (total > 0) {
            this.totalBudget = total;
            
            // Distribute budget equally among categories (can be customized)
            const baseAmount = total / this.categories.length;
            this.categories.forEach(category => {
                category.budget = Math.round(baseAmount);
                category.spent = 0;
            });
            
            this.transactions = [];
            this.saveToStorage();
            this.renderCategories();
            this.renderTransactions();
            this.updateSummary();
            
            Utils.showToast('Budget berhasil diset!', 'success');
        } else {
            Utils.showToast('Masukkan jumlah budget yang valid!', 'warning');
        }
    }

    addExpense() {
        const categoryId = document.getElementById('expenseCategory').value;
        const amount = parseFloat(document.getElementById('expenseAmount').value) || 0;
        const description = document.getElementById('expenseDescription').value.trim();
        
        if (!categoryId || amount <= 0 || !description) {
            Utils.showToast('Lengkapi semua field dengan data yang valid!', 'warning');
            return;
        }
        
        const category = this.categories.find(c => c.id === categoryId);
        
        if (category.spent + amount > category.budget) {
            if (!confirm('Pengeluaran ini akan melebihi budget yang dialokasikan. Lanjutkan?')) {
                return;
            }
        }
        
        // Add transaction
        const transaction = {
            id: Utils.generateId(),
            category: categoryId,
            amount: amount,
            description: description,
            date: new Date().toISOString()
        };
        
        this.transactions.push(transaction);
        category.spent += amount;
        
        this.saveToStorage();
        this.renderCategories();
        this.renderTransactions();
        this.updateSummary();
        
        // Reset form
        document.getElementById('expenseAmount').value = '';
        document.getElementById('expenseDescription').value = '';
        
        Utils.showToast('Pengeluaran berhasil dicatat!', 'success');
    }

    resetBudget() {
        if (confirm('Apakah Anda yakin ingin mereset semua data budget?')) {
            this.totalBudget = 0;
            this.categories.forEach(category => {
                category.budget = 0;
                category.spent = 0;
            });
            this.transactions = [];
            
            this.saveToStorage();
            this.renderCategories();
            this.renderTransactions();
            this.updateSummary();
            
            Utils.showToast('Budget berhasil direset!', 'info');
        }
    }

    renderCategories() {
        const container = document.getElementById('budgetCategories');
        const totalSpent = this.categories.reduce((sum, cat) => sum + cat.spent, 0);
        const remaining = this.totalBudget - totalSpent;
        
        container.innerHTML = this.categories.map(category => {
            const percentage = category.budget > 0 ? (category.spent / category.budget) * 100 : 0;
            const progressClass = percentage > 100 ? 'bg-danger' : percentage > 80 ? 'bg-warning' : 'bg-success';
            
            return `
                <div class="budget-category">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0">${category.name}</h6>
                        <span class="badge ${category.spent > category.budget ? 'bg-danger' : 'bg-primary'}">
                            ${Utils.formatCurrency(category.spent)} / ${Utils.formatCurrency(category.budget)}
                        </span>
                    </div>
                    <div class="progress mb-2">
                        <div class="progress-bar ${progressClass}" 
                             role="progressbar" 
                             style="width: ${Math.min(percentage, 100)}%"
                             aria-valuenow="${percentage}" 
                             aria-valuemin="0" 
                             aria-valuemax="100">
                            ${percentage.toFixed(1)}%
                        </div>
                    </div>
                    <small class="text-muted">
                        Sisa: ${Utils.formatCurrency(category.budget - category.spent)}
                    </small>
                </div>
            `;
        }).join('');
        
        // Update summary
        document.getElementById('totalBudgetDisplay').textContent = Utils.formatCurrency(this.totalBudget);
        document.getElementById('totalSpentDisplay').textContent = Utils.formatCurrency(totalSpent);
        document.getElementById('remainingBudgetDisplay').textContent = Utils.formatCurrency(remaining);
        document.getElementById('remainingBudgetDisplay').className = 
            remaining < 0 ? 'text-danger' : remaining < this.totalBudget * 0.2 ? 'text-warning' : 'text-success';
    }

    renderTransactions() {
        const container = document.getElementById('transactionHistory');
        
        if (this.transactions.length === 0) {
            container.innerHTML = '<p class="text-muted text-center">Belum ada transaksi.</p>';
            return;
        }
        
        const sortedTransactions = this.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        container.innerHTML = sortedTransactions.map(transaction => {
            const category = this.categories.find(c => c.id === transaction.category);
            return `
                <div class="list-group-item">
                    <div class="d-flex w-100 justify-content-between">
                        <h6 class="mb-1">${transaction.description}</h6>
                        <small class="text-danger">-${Utils.formatCurrency(transaction.amount)}</small>
                    </div>
                    <p class="mb-1">
                        <span class="badge bg-secondary">${category.name}</span>
                    </p>
                    <small class="text-muted">${Utils.formatDate(transaction.date)}</small>
                </div>
            `;
        }).join('');
    }

    updateSummary() {
        const totalSpent = this.categories.reduce((sum, cat) => sum + cat.spent, 0);
        const remaining = this.totalBudget - totalSpent;
        
        // Update chart if available
        this.renderChart();
    }

    renderChart() {
        const ctx = document.getElementById('budgetChart');
        if (!ctx) return;
        
        const chartData = {
            labels: this.categories.map(c => c.name),
            datasets: [{
                data: this.categories.map(c => c.spent),
                backgroundColor: this.categories.map(c => c.color),
                borderWidth: 1
            }]
        };
        
        // Simple chart implementation (in a real app, you might use Chart.js)
        ctx.innerHTML = `
            <div class="text-center py-4">
                <h5>Distribusi Pengeluaran</h5>
                <div class="d-flex flex-wrap justify-content-center mt-3">
                    ${this.categories.map((category, index) => `
                        <div class="me-4 mb-2 text-center">
                            <div style="width: 20px; height: 20px; background-color: ${category.color}; display: inline-block;"></div>
                            <small class="d-block">${category.name}</small>
                            <small class="d-block">${Utils.formatCurrency(category.spent)}</small>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    saveToStorage() {
        const budgetData = {
            categories: this.categories,
            transactions: this.transactions,
            totalBudget: this.totalBudget
        };
        StorageManager.set('budgetData', budgetData);
    }

    loadFromStorage() {
        const budgetData = StorageManager.get('budgetData');
        if (budgetData) {
            this.categories = budgetData.categories || this.categories;
            this.transactions = budgetData.transactions || [];
            this.totalBudget = budgetData.totalBudget || 0;
        }
    }
}

// Initialize budget simulator
let budgetSimulator;
document.addEventListener('DOMContentLoaded', function() {
    budgetSimulator = new BudgetSimulator();
});