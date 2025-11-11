// Main Application JavaScript - FIXED VERSION

// Utility Functions
class Utils {
    static showToast(message, type = 'info') {
        // Create toast container if not exists
        let toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toastContainer';
            toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
            document.body.appendChild(toastContainer);
        }

        // Create toast
        const toastId = 'toast-' + Date.now();
        const toast = document.createElement('div');
        toast.id = toastId;
        toast.className = `toast align-items-center text-bg-${type} border-0`;
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        
        toastContainer.appendChild(toast);
        
        // Initialize and show toast
        const bsToast = new bootstrap.Toast(toast, { delay: 3000 });
        bsToast.show();
        
        // Remove toast after hide
        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
        
        return toastId;
    }

    static formatDate(date) {
        if (!date) return '-';
        try {
            return new Date(date).toLocaleDateString('id-ID', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch (error) {
            return '-';
        }
    }

    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    static formatCurrency(amount) {
        if (!amount) amount = 0;
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    }

    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Data Storage Management
class StorageManager {
    static get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error reading from storage:', error);
            return null;
        }
    }

    static set(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error writing to storage:', error);
            return false;
        }
    }

    static remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from storage:', error);
            return false;
        }
    }

    static clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing storage:', error);
            return false;
        }
    }

    // Initialize sample data if not exists
    static initializeSampleData() {
        console.log('🔄 Initializing sample data...');
        
        // Initialize users
        if (!this.get('users')) {
            const sampleUsers = {
                'admin': { 
                    username: 'admin', 
                    password: 'admin123', 
                    role: 'admin', 
                    name: 'Administrator Sistem',
                    email: 'admin@sekolah.sch.id'
                },
                'guru1': { 
                    username: 'guru1', 
                    password: 'guru123', 
                    role: 'guru', 
                    name: 'Budi Santoso, S.Pd',
                    subject: 'Matematika',
                    email: 'budi.santoso@sekolah.sch.id'
                },
                'guru2': { 
                    username: 'guru2', 
                    password: 'guru123', 
                    role: 'guru', 
                    name: 'Sari Indah, S.Pd',
                    subject: 'Bahasa Indonesia',
                    email: 'sari.indah@sekolah.sch.id'
                },
                'siswa1': { 
                    username: 'siswa1', 
                    password: 'siswa123', 
                    role: 'siswa', 
                    name: 'Andi Wijaya',
                    nisn: '1234567890',
                    kelas: 'X A',
                    email: 'andi.wijaya@sekolah.sch.id'
                },
                'siswa2': { 
                    username: 'siswa2', 
                    password: 'siswa123', 
                    role: 'siswa', 
                    name: 'Siti Rahayu',
                    nisn: '1234567891',
                    kelas: 'X A',
                    email: 'siti.rahayu@sekolah.sch.id'
                }
            };
            this.set('users', sampleUsers);
            console.log('✅ Sample users created');
        }

        // Initialize students
        if (!this.get('students')) {
            const sampleStudents = [
                { 
                    id: this.generateId(), 
                    nisn: '1234567890', 
                    name: 'Andi Wijaya', 
                    kelas: 'X A', 
                    username: 'siswa1',
                    email: 'andi.wijaya@sekolah.sch.id'
                },
                { 
                    id: this.generateId(), 
                    nisn: '1234567891', 
                    name: 'Siti Rahayu', 
                    kelas: 'X A', 
                    username: 'siswa2',
                    email: 'siti.rahayu@sekolah.sch.id'
                },
                { 
                    id: this.generateId(), 
                    nisn: '1234567892', 
                    name: 'Rudi Hermawan', 
                    kelas: 'X B', 
                    username: 'siswa3',
                    email: 'rudi.hermawan@sekolah.sch.id'
                }
            ];
            this.set('students', sampleStudents);
            console.log('✅ Sample students created');
        }

        // Initialize teachers
        if (!this.get('teachers')) {
            const sampleTeachers = [
                { 
                    id: this.generateId(), 
                    nip: '198001012000121001', 
                    name: 'Budi Santoso, S.Pd', 
                    subject: 'Matematika', 
                    username: 'guru1',
                    email: 'budi.santoso@sekolah.sch.id'
                },
                { 
                    id: this.generateId(), 
                    nip: '198102022001122002', 
                    name: 'Sari Indah, S.Pd', 
                    subject: 'Bahasa Indonesia', 
                    username: 'guru2',
                    email: 'sari.indah@sekolah.sch.id'
                }
            ];
            this.set('teachers', sampleTeachers);
            console.log('✅ Sample teachers created');
        }

        // Initialize classes
        if (!this.get('classes')) {
            const sampleClasses = ['X A', 'X B', 'XI IPA', 'XI IPS', 'XII IPA', 'XII IPS'];
            this.set('classes', sampleClasses);
            console.log('✅ Sample classes created');
        }

        // Initialize subjects
        if (!this.get('subjects')) {
            const sampleSubjects = [
                'Matematika', 
                'Bahasa Indonesia', 
                'Bahasa Inggris', 
                'Fisika', 
                'Kimia', 
                'Biologi', 
                'Sejarah', 
                'Geografi', 
                'Ekonomi',
                'Seni Budaya',
                'Pendidikan Jasmani',
                'Informatika'
            ];
            this.set('subjects', sampleSubjects);
            console.log('✅ Sample subjects created');
        }

        // Initialize materials
        if (!this.get('materials')) {
            const sampleMaterials = [
                {
                    id: this.generateId(),
                    subject: 'Matematika',
                    topic: 'Aljabar',
                    title: 'Pengenalan Aljabar Dasar',
                    content: 'Aljabar adalah cabang matematika yang mempelajari struktur, hubungan, dan kuantitas. Dalam pelajaran ini kita akan mempelajari dasar-dasar aljabar termasuk variabel, konstanta, dan operasi aljabar.',
                    type: 'text',
                    teacher: 'guru1',
                    createdAt: new Date('2024-01-15').toISOString()
                },
                {
                    id: this.generateId(),
                    subject: 'Bahasa Indonesia',
                    topic: 'Tata Bahasa',
                    title: 'Struktur Kalimat yang Baik',
                    content: 'Struktur kalimat yang baik terdiri dari subjek, predikat, objek, dan keterangan. Pelajaran ini akan membantu memahami bagaimana menyusun kalimat yang efektif dan mudah dipahami.',
                    type: 'text',
                    teacher: 'guru2',
                    createdAt: new Date('2024-01-10').toISOString()
                }
            ];
            this.set('materials', sampleMaterials);
            console.log('✅ Sample materials created');
        }

        // Initialize quizzes
        if (!this.get('quizzes')) {
            const sampleQuizzes = [
                {
                    id: this.generateId(),
                    subject: 'Matematika',
                    title: 'Kuis Aljabar Dasar',
                    description: 'Kuis untuk menguji pemahaman dasar aljabar',
                    questions: [
                        {
                            id: this.generateId(),
                            type: 'single',
                            question: 'Berapakah hasil dari 2x + 3x?',
                            options: ['5x', '6x', '5', '6'],
                            correctAnswer: 0
                        },
                        {
                            id: this.generateId(),
                            type: 'truefalse',
                            question: 'x + x = 2x',
                            correctAnswer: true
                        }
                    ],
                    teacher: 'guru1',
                    createdAt: new Date().toISOString()
                }
            ];
            this.set('quizzes', sampleQuizzes);
            console.log('✅ Sample quizzes created');
        }

        console.log('🎉 Sample data initialization completed');
    }

    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
}

// Mobile Sidebar Handler
class MobileSidebar {
    constructor() {
        this.isOpen = false;
        this.init();
    }

    init() {
        console.log('🔄 Initializing mobile sidebar...');
        this.createOverlay();
        this.addEventListeners();
        this.handleResize();
    }

    createOverlay() {
        // Remove existing overlay if any
        const existingOverlay = document.querySelector('.sidebar-overlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }

        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        overlay.addEventListener('click', () => this.hide());
        document.body.appendChild(overlay);
        console.log('✅ Sidebar overlay created');
    }

    addEventListeners() {
        // Sidebar toggle button
        const toggleBtn = document.getElementById('sidebarToggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.toggle();
            });
            console.log('✅ Sidebar toggle button event listener added');
        } else {
            console.log('❌ Sidebar toggle button not found');
        }

        // Nav link clicks on mobile
        const navLinks = document.querySelectorAll('.sidebar .nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth < 992) {
                    this.hide();
                }
            });
        });

        // Window resize
        window.addEventListener('resize', () => this.handleResize());
    }

    toggle() {
        if (this.isOpen) {
            this.hide();
        } else {
            this.show();
        }
    }

    show() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        
        if (sidebar && overlay) {
            sidebar.classList.add('show');
            overlay.classList.add('show');
            this.isOpen = true;
            document.body.style.overflow = 'hidden';
            console.log('📱 Sidebar shown');
        }
    }

    hide() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        
        if (sidebar && overlay) {
            sidebar.classList.remove('show');
            overlay.classList.remove('show');
            this.isOpen = false;
            document.body.style.overflow = '';
            console.log('📱 Sidebar hidden');
        }
    }

    handleResize() {
        if (window.innerWidth >= 992) {
            this.hide();
        }
    }
}

// Bootstrap Components Manager
class BootstrapManager {
    static init() {
        this.initTooltips();
        this.initPopovers();
        this.initTabs();
    }

    static initTooltips() {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        const tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }

    static initPopovers() {
        const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
        const popoverList = popoverTriggerList.map(function (popoverTriggerEl) {
            return new bootstrap.Popover(popoverTriggerEl);
        });
    }

    static initTabs() {
        const tabEls = document.querySelectorAll('a[data-bs-toggle="tab"]');
        tabEls.forEach(tabEl => {
            tabEl.addEventListener('shown.bs.tab', function (event) {
                // Save active tab to localStorage
                const activeTab = event.target.getAttribute('href');
                localStorage.setItem('activeTab', activeTab);
            });
        });

        // Restore active tab
        const activeTab = localStorage.getItem('activeTab');
        if (activeTab) {
            const tabTrigger = document.querySelector(`a[href="${activeTab}"]`);
            if (tabTrigger) {
                new bootstrap.Tab(tabTrigger).show();
            }
        }
    }
}

// Authentication Helper
class AuthHelper {
    static checkAuth() {
        const currentUser = StorageManager.get('currentUser');
        const currentPath = window.location.pathname;
        
        console.log('🔐 Auth check:', { currentUser, currentPath });

        if (!currentUser) {
            if (currentPath.includes('dashboard.html')) {
                console.log('🚫 No user logged in, redirecting to login...');
                window.location.href = 'login.html';
                return null;
            }
            return null;
        }

        // If user is logged in and on login page, redirect to dashboard
        if (currentPath.includes('login.html')) {
            console.log('✅ User logged in, redirecting to dashboard...');
            window.location.href = `${currentUser.role}-dashboard.html`;
            return null;
        }

        return currentUser;
    }

    static logout() {
        StorageManager.remove('currentUser');
        Utils.showToast('Logout berhasil!', 'info');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM loaded, initializing application...');

    // Initialize sample data
    StorageManager.initializeSampleData();
    
    // Check authentication
    AuthHelper.checkAuth();

    // Initialize mobile sidebar
    new MobileSidebar();
    
    // Initialize Bootstrap components
    BootstrapManager.init();

    // Add logout event listener
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            AuthHelper.logout();
        });
    }

    // Register service worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
            navigator.serviceWorker.register('/sw.js')
                .then(function(registration) {
                    console.log('✅ ServiceWorker registered with scope:', registration.scope);
                })
                .catch(function(error) {
                    console.log('❌ ServiceWorker registration failed:', error);
                });
        });
    }

    console.log('🎉 Application initialization completed');
});

// Global error handler
window.addEventListener('error', function(e) {
    console.error('🚨 Global error:', e.error);
    Utils.showToast('Terjadi kesalahan sistem', 'danger');
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Utils, StorageManager, AuthHelper };
}