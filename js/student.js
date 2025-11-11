// Student Dashboard Functionality - FINAL VERSION WITH COMPLETE GRADING SYSTEM
class StudentManager {
    constructor() {
        console.log('🔄 Initializing Student Manager...');
        
        // Check authentication first
        this.currentUser = this.checkAuthentication();
        if (!this.currentUser) return;
        
        this.initializeDashboard();
        this.loadData();
        this.initEventListeners();
        
        // Initialize quiz state
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.quizAnswers = [];
        this.quizTimer = null;
        this.timeRemaining = 0;
        
        // Flag untuk mencegah multiple initialization
        this.initialized = true;
        console.log('✅ Student Manager initialized successfully');
    }

    checkAuthentication() {
        try {
            // Cek jika sudah ada currentUser di session (untuk menghindari loop)
            if (sessionStorage.getItem('auth_checked')) {
                const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
                return currentUser.id && currentUser.role === 'siswa' ? currentUser : null;
            }
            
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            
            if (!currentUser || !currentUser.id || currentUser.role !== 'siswa') {
                console.log('❌ Unauthorized access, redirecting to login...');
                sessionStorage.setItem('auth_checked', 'true');
                setTimeout(() => {
                    window.location.replace('login.html');
                }, 100);
                return null;
            }
            
            console.log('✅ Student authenticated:', currentUser.name);
            sessionStorage.setItem('auth_checked', 'true');
            return currentUser;
        } catch (error) {
            console.error('❌ Authentication error:', error);
            sessionStorage.setItem('auth_checked', 'true');
            window.location.replace('login.html');
            return null;
        }
    }

    initializeDashboard() {
        console.log('🔄 Initializing student dashboard...');
        
        // Set user info
        this.setUserInfo();
        
        // Initialize first tab dengan timeout lebih panjang
        setTimeout(() => {
            this.initializeFirstTab();
        }, 500);
    }

    setUserInfo() {
        try {
            const studentNameElement = document.getElementById('studentName');
            const studentClassElement = document.getElementById('studentClass');
            const studentAvatar = document.getElementById('studentAvatar');
            
            if (studentNameElement) {
                studentNameElement.textContent = this.currentUser.name || 'Siswa';
            }
            if (studentClassElement) {
                studentClassElement.textContent = this.currentUser.kelas || 'Kelas';
            }
            if (studentAvatar) {
                // Set avatar based on first letter of name
                const firstLetter = (this.currentUser.name || 'S').charAt(0).toUpperCase();
                studentAvatar.textContent = firstLetter;
            }
        } catch (error) {
            console.error('❌ Error setting user info:', error);
        }
    }

    initializeFirstTab() {
        console.log('📊 Loading first tab content...');
        // Load dashboard data
        this.loadDashboard();
    }

    initEventListeners() {
        try {
            console.log('🔗 Initializing event listeners...');
            
            // Logout button
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.logout();
                });
            }

            // Quiz buttons - FIXED: Reinitialize setiap kali modal dibuka
            this.initQuizEventListeners();
            
            // Tab events
            this.initTabEvents();
            
            // Mobile sidebar
            this.initMobileSidebar();

            // Search functionality
            this.initSearch();
            
            console.log('✅ Event listeners initialized');
        } catch (error) {
            console.error('❌ Error initializing event listeners:', error);
        }
    }

    initMobileSidebar() {
        try {
            const sidebarToggle = document.getElementById('sidebarToggle');
            const sidebarOverlay = document.querySelector('.sidebar-overlay');
            
            if (sidebarToggle) {
                sidebarToggle.addEventListener('click', (e) => {
                    e.preventDefault();
                    const sidebar = document.querySelector('.sidebar');
                    if (sidebar) {
                        sidebar.classList.toggle('show');
                    }
                    if (sidebarOverlay) {
                        sidebarOverlay.classList.toggle('show');
                    }
                });
            }
            
            if (sidebarOverlay) {
                sidebarOverlay.addEventListener('click', (e) => {
                    e.preventDefault();
                    const sidebar = document.querySelector('.sidebar');
                    if (sidebar) {
                        sidebar.classList.remove('show');
                    }
                    sidebarOverlay.classList.remove('show');
                });
            }
            
            // Close sidebar when nav link is clicked on mobile
            const navLinks = document.querySelectorAll('.sidebar .nav-link');
            navLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    if (window.innerWidth < 992) {
                        const sidebar = document.querySelector('.sidebar');
                        const sidebarOverlay = document.querySelector('.sidebar-overlay');
                        if (sidebar) sidebar.classList.remove('show');
                        if (sidebarOverlay) sidebarOverlay.classList.remove('show');
                    }
                });
            });
        } catch (error) {
            console.error('❌ Error initializing mobile sidebar:', error);
        }
    }

    initQuizEventListeners() {
        try {
            console.log('🔗 Initializing quiz event listeners...');
            
            // Quiz navigation buttons - FIXED: Reinitialize setiap kali
            const nextQuestionBtn = document.getElementById('nextQuestionBtn');
            const prevQuestionBtn = document.getElementById('prevQuestionBtn');
            const submitQuizBtn = document.getElementById('submitQuizBtn');
            
            // Hapus event listener lama jika ada
            if (nextQuestionBtn) {
                nextQuestionBtn.replaceWith(nextQuestionBtn.cloneNode(true));
            }
            if (prevQuestionBtn) {
                prevQuestionBtn.replaceWith(prevQuestionBtn.cloneNode(true));
            }
            if (submitQuizBtn) {
                submitQuizBtn.replaceWith(submitQuizBtn.cloneNode(true));
            }
            
            // Dapatkan elemen yang baru
            const newNextBtn = document.getElementById('nextQuestionBtn');
            const newPrevBtn = document.getElementById('prevQuestionBtn');
            const newSubmitBtn = document.getElementById('submitQuizBtn');
            
            if (newNextBtn) {
                newNextBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    console.log('▶️ Next button clicked');
                    this.nextQuestion();
                });
            }
            
            if (newPrevBtn) {
                newPrevBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    console.log('◀️ Previous button clicked');
                    this.prevQuestion();
                });
            }
            
            if (newSubmitBtn) {
                newSubmitBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    console.log('📤 Submit button clicked');
                    this.submitQuiz();
                });
            }
            
            console.log('✅ Quiz event listeners initialized');
        } catch (error) {
            console.error('❌ Error initializing quiz event listeners:', error);
        }
    }

    initTabEvents() {
        try {
            console.log('🔗 Setting up tab events...');
            const tabTriggers = document.querySelectorAll('[data-bs-toggle="tab"]');
            
            tabTriggers.forEach(trigger => {
                // Hapus event listener lama jika ada
                const newTrigger = trigger.cloneNode(true);
                trigger.parentNode.replaceChild(newTrigger, trigger);
                
                // Tambah event listener baru
                newTrigger.addEventListener('shown.bs.tab', (event) => {
                    console.log('📌 Tab clicked:', event.target.getAttribute('href'));
                    const target = event.target.getAttribute('href');
                    if (target) {
                        this.handleTabChange(target);
                    }
                });
            });
            
            console.log('✅ Tab events initialized');
        } catch (error) {
            console.error('❌ Error initializing tab events:', error);
        }
    }

    initSearch() {
        try {
            const searchInput = document.getElementById('searchInput');
            const searchBtn = document.getElementById('searchBtn');
            
            if (searchInput) {
                // Hapus event listener lama
                searchInput.removeEventListener('input', this.handleSearch);
                searchInput.removeEventListener('keypress', this.handleSearch);
                
                searchInput.addEventListener('input', (e) => {
                    this.handleSearch(e.target.value);
                });
                
                searchInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        this.handleSearch(e.target.value);
                    }
                });
            }
            
            if (searchBtn) {
                searchBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    const searchInput = document.getElementById('searchInput');
                    if (searchInput) {
                        this.handleSearch(searchInput.value);
                    }
                });
            }
        } catch (error) {
            console.error('❌ Error initializing search:', error);
        }
    }

    handleSearch(searchTerm) {
        try {
            console.log('🔍 Handling search:', searchTerm);
            const activeTab = document.querySelector('.tab-pane.active');
            if (!activeTab) return;
            
            const tabId = activeTab.id;
            console.log('🔍 Searching in tab:', tabId, 'for:', searchTerm);
            
            switch(tabId) {
                case 'materials':
                    if (window.siswaMateriManager) {
                        window.siswaMateriManager.searchMaterials(searchTerm);
                    }
                    break;
                case 'quizzes':
                    this.searchQuizzes(searchTerm);
                    break;
                default:
                    // No search for other tabs
                    break;
            }
        } catch (error) {
            console.error('❌ Error handling search:', error);
        }
    }

    searchQuizzes(searchTerm) {
        try {
            const quizzes = this.getAllQuizzes(true);
            const container = document.getElementById('quizzesContainer');
            
            if (!container) return;
            
            if (!searchTerm.trim()) {
                this.loadQuizzes();
                return;
            }
            
            const filteredQuizzes = quizzes.filter(quiz => 
                quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                quiz.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (quiz.description && quiz.description.toLowerCase().includes(searchTerm.toLowerCase()))
            );
            
            if (filteredQuizzes.length === 0) {
                container.innerHTML = `
                    <div class="text-center text-muted py-5">
                        <i class="bi bi-search display-4"></i>
                        <p class="mt-3">Tidak ada kuis yang cocok dengan "${searchTerm}"</p>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = filteredQuizzes.map(quiz => {
                const isCompleted = this.isQuizCompleted(quiz.id);
                const result = this.getQuizResult(quiz.id);
                const status = this.getQuizStatus(quiz);
                const canTakeQuiz = status.status === 'active' || status.status === 'always';
                
                return `
                    <div class="card mb-4">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h5 class="card-title">${this.highlightText(quiz.title, searchTerm)}</h5>
                                    <p class="card-text text-muted">${quiz.description || 'Tidak ada deskripsi'}</p>
                                </div>
                                <div>
                                    ${status.badge}
                                    ${isCompleted ? `
                                        <span class="badge bg-success ms-1">
                                            <i class="bi bi-check-circle"></i> Selesai
                                        </span>
                                    ` : ''}
                                </div>
                            </div>
                            
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <small class="text-muted">
                                        <i class="bi bi-journal-bookmark"></i> ${this.highlightText(quiz.subject, searchTerm)}
                                    </small>
                                </div>
                                <div class="col-md-6">
                                    <small class="text-muted">
                                        <i class="bi bi-question-circle"></i> ${quiz.questions?.length || 0} soal
                                    </small>
                                </div>
                            </div>
                            
                            ${quiz.scheduleEnabled ? `
                                <div class="alert alert-info">
                                    <small>
                                        <i class="bi bi-clock"></i> 
                                        <strong>Jadwal:</strong> ${this.formatDateTimeDisplay(quiz.startTime)} - ${this.formatDateTimeDisplay(quiz.endTime)}
                                    </small>
                                </div>
                            ` : ''}
                            
                            ${status.status === 'upcoming' ? `
                                <div class="alert alert-warning">
                                    <small>
                                        <i class="bi bi-info-circle"></i> 
                                        Kuis akan tersedia pada: ${this.formatDateTimeDisplay(quiz.startTime)}
                                    </small>
                                </div>
                            ` : ''}
                            
                            ${status.status === 'expired' ? `
                                <div class="alert alert-danger">
                                    <small>
                                        <i class="bi bi-exclamation-circle"></i> 
                                        Kuis telah berakhir pada: ${this.formatDateTimeDisplay(quiz.endTime)}
                                    </small>
                                </div>
                            ` : ''}
                            
                            ${result ? `
                                <div class="alert alert-success">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <span>Nilai Terakhir: <strong>${result.score}/${result.totalQuestions}</strong></span>
                                        <span class="badge bg-primary">${result.percentage}%</span>
                                    </div>
                                </div>
                            ` : ''}
                            
                            <div class="d-flex gap-2">
                                ${canTakeQuiz ? `
                                    <button class="btn btn-primary" onclick="studentManager.startQuiz('${quiz.id}')">
                                        <i class="bi bi-play-circle"></i> 
                                        ${isCompleted ? 'Kerjakan Lagi' : 'Mulai Kuis'}
                                    </button>
                                ` : `
                                    <button class="btn btn-secondary" disabled>
                                        <i class="bi bi-clock"></i> 
                                        ${status.status === 'upcoming' ? 'Akan Datang' : 'Tidak Tersedia'}
                                    </button>
                                `}
                                
                                ${isCompleted ? `
                                    <button class="btn btn-outline-info" onclick="studentManager.viewQuizResult('${quiz.id}')">
                                        <i class="bi bi-graph-up"></i> Lihat Hasil
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
            
        } catch (error) {
            console.error('❌ Error searching quizzes:', error);
        }
    }

    highlightText(text, searchTerm) {
        if (!searchTerm.trim() || !text) return text;
        
        const regex = new RegExp(`(${this.escapeRegex(searchTerm)})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    logout() {
        try {
            console.log('🚪 Logging out...');
            // Clear any active quiz timer
            if (this.quizTimer) {
                clearInterval(this.quizTimer);
            }
            
            // Clear session and local storage
            sessionStorage.removeItem('auth_checked');
            sessionStorage.clear();
            localStorage.removeItem('currentUser');
            
            // Redirect to login
            window.location.href = 'login.html';
        } catch (error) {
            console.error('❌ Error during logout:', error);
            window.location.href = 'login.html';
        }
    }

    handleTabChange(tabId) {
        console.log('🔄 Switching to tab:', tabId);
        
        try {
            switch(tabId) {
                case '#dashboard':
                    this.loadDashboard();
                    break;
                case '#materials':
                    this.loadMaterials();
                    break;
                case '#quizzes':
                    this.loadQuizzes();
                    break;
                case '#budget':
                    this.initializeBudgetSimulator();
                    break;
                case '#results':
                    this.loadQuizResults();
                    break;
            }
        } catch (error) {
            console.error('❌ Error handling tab change:', error);
            this.showToast('Terjadi kesalahan saat memuat tab', 'warning');
        }
    }

    loadData() {
        try {
            console.log('📥 Loading initial data...');
            this.updateStats();
        } catch (error) {
            console.error('❌ Error loading data:', error);
        }
    }

    // FIXED: Update Stats dengan sistem nilai lengkap
    updateStats() {
        try {
            console.log('📊 Updating student stats...');
            
            // Get stats from materi manager if available
            if (window.siswaMateriManager) {
                const materiStats = window.siswaMateriManager.getStats();
                this.updateElementText('totalMaterials', materiStats.totalMaterials);
                this.updateElementText('completedMaterials', materiStats.completedMaterials);
            } else {
                // Fallback: count materials manually
                const materials = JSON.parse(localStorage.getItem('school_materials') || '[]');
                const myMaterials = this.getMyMaterials(materials);
                this.updateElementText('totalMaterials', myMaterials.length);
                this.updateElementText('completedMaterials', '0');
            }
            
            // Update quiz stats dengan sistem nilai lengkap
            const availableQuizzes = this.getAllQuizzes(false);
            const quizResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
            const myResults = quizResults.filter(r => r.studentId === this.currentUser.id);
            
            // Hitung statistik nilai
            const totalQuizzesCompleted = myResults.length;
            const averagePercentage = totalQuizzesCompleted > 0 
                ? (myResults.reduce((sum, result) => sum + result.percentage, 0) / totalQuizzesCompleted).toFixed(1)
                : 0;

            const totalPoints = myResults.reduce((sum, result) => sum + result.score, 0);
            const maxPoints = myResults.reduce((sum, result) => sum + result.totalQuestions, 0);
            
            // Hitung grade rata-rata
            const averageGrade = this.getGradeText(averagePercentage);

            this.updateElementText('availableQuizzes', availableQuizzes.length);
            this.updateElementText('completedQuizzes', totalQuizzesCompleted);
            this.updateElementText('averageScore', averagePercentage + '%');
            this.updateElementText('totalPoints', totalPoints);
            this.updateElementText('maxPoints', maxPoints);
            
            // Update grade display jika ada elemennya
            this.updateElementText('averageGrade', averageGrade);
            
            console.log('✅ Stats updated - Average grade:', averageGrade, '(', averagePercentage + '%)');
        } catch (error) {
            console.error('❌ Error updating stats:', error);
        }
    }

    // Get materials for current student
    getMyMaterials(allMaterials) {
        if (!this.currentUser) return [];
        
        return allMaterials.filter(materi => {
            const kelasSiswa = this.currentUser.kelas || '';
            const kelasMateri = materi.kelas || '';
            
            return kelasMateri.includes(kelasSiswa) || 
                   kelasMateri === 'Semua' || 
                   !kelasMateri || 
                   kelasMateri === '' ||
                   kelasSiswa.includes(kelasMateri);
        });
    }

    // Get all quizzes
    getAllQuizzes(includeUpcoming = true) {
        try {
            const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
            console.log('📝 Total quizzes in storage:', quizzes.length);
            
            if (!includeUpcoming) {
                const now = new Date();
                const availableQuizzes = quizzes.filter(quiz => {
                    return this.isQuizAvailable(quiz, now);
                });
                console.log('✅ Available quizzes after schedule filter:', availableQuizzes.length);
                return availableQuizzes;
            }
            
            console.log('✅ Returning all quizzes including upcoming:', quizzes.length);
            return quizzes;
        } catch (error) {
            console.error('❌ Error getting quizzes:', error);
            return [];
        }
    }

    // Check if quiz is available based on schedule
    isQuizAvailable(quiz, currentTime = new Date()) {
        try {
            if (!quiz.scheduleEnabled) {
                return true;
            }

            if (quiz.scheduleEnabled && quiz.startTime && quiz.endTime) {
                const startTime = new Date(quiz.startTime);
                const endTime = new Date(quiz.endTime);
                return currentTime >= startTime && currentTime <= endTime;
            }

            return false;
        } catch (error) {
            console.error('❌ Error checking quiz availability:', error);
            return false;
        }
    }

    // Get quiz status for display
    getQuizStatus(quiz) {
        const now = new Date();
        
        if (quiz.scheduleEnabled && quiz.startTime && quiz.endTime) {
            const startTime = new Date(quiz.startTime);
            const endTime = new Date(quiz.endTime);
            
            if (now < startTime) {
                return {
                    status: 'upcoming',
                    badge: `<span class="badge bg-warning">⏳ Akan Datang</span>`,
                    message: 'Kuis akan tersedia pada ' + this.formatDateTimeDisplay(quiz.startTime)
                };
            } else if (now >= startTime && now <= endTime) {
                return {
                    status: 'active',
                    badge: `<span class="badge bg-success">✅ Aktif</span>`,
                    message: 'Kuis sedang berlangsung'
                };
            } else {
                return {
                    status: 'expired',
                    badge: `<span class="badge bg-danger">❌ Kadaluarsa</span>`,
                    message: 'Kuis telah berakhir'
                };
            }
        }
        
        return {
            status: 'always',
            badge: `<span class="badge bg-secondary">🔄 Tersedia</span>`,
            message: 'Kuis selalu tersedia'
        };
    }

    updateElementText(elementId, value) {
        try {
            const element = document.getElementById(elementId);
            if (element) {
                element.textContent = value;
            }
        } catch (error) {
            console.error(`❌ Error updating element ${elementId}:`, error);
        }
    }

    // Dashboard Tab
    loadDashboard() {
        console.log('📊 Loading student dashboard data...');
        try {
            this.updateStats();
            this.loadRecentActivities();
            this.loadProgressChart();
        } catch (error) {
            console.error('❌ Error loading dashboard:', error);
            this.showToast('Gagal memuat dashboard', 'warning');
        }
    }

    loadRecentActivities() {
        try {
            console.log('🔄 Loading recent activities...');
            
            const quizzes = this.getAllQuizzes(true);
            const recentQuizzes = quizzes
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 3);

            const container = document.getElementById('recentQuizzesList');
            
            if (container) {
                if (recentQuizzes.length === 0) {
                    container.innerHTML = `
                        <div class="text-center text-muted py-3">
                            <i class="bi bi-question-circle"></i>
                            <p class="mt-2">Belum ada kuis tersedia</p>
                        </div>
                    `;
                    return;
                }

                container.innerHTML = recentQuizzes.map(quiz => {
                    const status = this.getQuizStatus(quiz);
                    const isCompleted = this.isQuizCompleted(quiz.id);
                    const result = this.getQuizResult(quiz.id);
                    
                    let completionBadge = '';
                    if (isCompleted && result) {
                        const gradeClass = this.getGradeClass(result.percentage);
                        completionBadge = `<span class="badge ${gradeClass} ms-1">${result.percentage}%</span>`;
                    }
                    
                    return `
                    <div class="card mb-2">
                        <div class="card-body py-2">
                            <div class="d-flex justify-content-between align-items-center">
                                <div style="flex: 1;">
                                    <h6 class="mb-1 text-truncate">${quiz.title}</h6>
                                    <small class="text-muted">
                                        <i class="bi bi-journal-bookmark"></i> ${quiz.subject} • 
                                        <i class="bi bi-question-circle"></i> ${quiz.questions?.length || 0} soal
                                    </small>
                                    <div class="mt-1">
                                        ${status.badge}
                                        ${completionBadge}
                                    </div>
                                </div>
                                ${status.status === 'active' || status.status === 'always' ? `
                                    <button class="btn btn-sm btn-success ms-2" onclick="studentManager.startQuiz('${quiz.id}')">
                                        <i class="bi bi-play-circle"></i>
                                    </button>
                                ` : `
                                    <button class="btn btn-sm btn-secondary ms-2" disabled title="${status.message}">
                                        <i class="bi bi-clock"></i>
                                    </button>
                                `}
                            </div>
                        </div>
                    </div>
                `}).join('');
            }
        } catch (error) {
            console.error('❌ Error loading recent activities:', error);
        }
    }

    loadProgressChart() {
        try {
            const quizResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
            const myResults = quizResults.filter(r => r.studentId === this.currentUser.id);
            
            if (myResults.length === 0) {
                const progressContainer = document.getElementById('progressChart');
                if (progressContainer) {
                    progressContainer.innerHTML = `
                        <div class="card">
                            <div class="card-header">
                                <h6 class="mb-0">Progress Belum Tersedia</h6>
                            </div>
                            <div class="card-body text-center text-muted">
                                <i class="bi bi-graph-up display-4"></i>
                                <p class="mt-2">Kerjakan kuis untuk melihat progress</p>
                            </div>
                        </div>
                    `;
                }
                return;
            }
            
            const progressContainer = document.getElementById('progressChart');
            if (progressContainer) {
                const latestResults = myResults
                    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
                    .slice(0, 5);
                
                if (latestResults.length > 0) {
                    progressContainer.innerHTML = `
                        <div class="card">
                            <div class="card-header">
                                <h6 class="mb-0">Progress Kuis Terakhir</h6>
                            </div>
                            <div class="card-body">
                                ${latestResults.map(result => `
                                    <div class="mb-3">
                                        <div class="d-flex justify-content-between mb-1">
                                            <small>${result.quizTitle}</small>
                                            <small class="fw-bold ${this.getGradeClass(result.percentage).replace('bg-', 'text-')}">
                                                ${result.percentage}%
                                            </small>
                                        </div>
                                        <div class="progress" style="height: 8px;">
                                            <div class="progress-bar ${this.getGradeClass(result.percentage)}" 
                                                 style="width: ${result.percentage}%"></div>
                                        </div>
                                        <small class="text-muted">${this.formatDate(result.completedAt)} • Grade: ${result.grade}</small>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }
            }
        } catch (error) {
            console.error('❌ Error loading progress chart:', error);
        }
    }

    // Materials Tab
    loadMaterials() {
        console.log('📚 Loading materials tab...');
        try {
            if (window.siswaMateriManager) {
                window.siswaMateriManager.loadMateriSiswa();
            } else {
                this.showMateriFallback();
            }
        } catch (error) {
            console.error('❌ Error loading materials:', error);
            this.showMateriFallback();
        }
    }

    showMateriFallback() {
        try {
            const container = document.getElementById('materialsContainer');
            if (!container) return;
            
            container.innerHTML = `
                <div class="text-center text-muted py-5">
                    <i class="bi bi-file-earmark-x display-4"></i>
                    <p class="mt-3">Sistem materi sedang dimuat...</p>
                    <button class="btn btn-primary mt-2" onclick="location.reload()">
                        <i class="bi bi-arrow-clockwise"></i> Refresh Halaman
                    </button>
                </div>
            `;
        } catch (error) {
            console.error('❌ Error showing materi fallback:', error);
        }
    }

    // FIXED: Load Quizzes dengan sistem nilai lengkap
    loadQuizzes() {
        console.log('🔄 Loading quizzes for student...');
        
        try {
            const quizzes = this.getAllQuizzes(true);
            const container = document.getElementById('quizzesContainer');
            
            if (!container) {
                console.log('❌ Quizzes container not found');
                return;
            }
            
            console.log(`📊 Found ${quizzes.length} quizzes in storage`);
            
            if (quizzes.length === 0) {
                container.innerHTML = `
                    <div class="text-center text-muted py-5">
                        <i class="bi bi-question-circle display-4"></i>
                        <p class="mt-3">Belum ada kuis yang tersedia</p>
                        <small>Guru akan membuat kuis untuk kelas Anda</small>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = quizzes.map(quiz => {
                const isCompleted = this.isQuizCompleted(quiz.id);
                const result = this.getQuizResult(quiz.id);
                const status = this.getQuizStatus(quiz);
                const canTakeQuiz = status.status === 'active' || status.status === 'always';
                
                // Tentukan badge status berdasarkan pengerjaan
                let completionBadge = '';
                if (isCompleted && result) {
                    const gradeClass = this.getGradeClass(result.percentage);
                    completionBadge = `
                        <span class="badge ${gradeClass} ms-1">
                            <i class="bi bi-check-circle"></i> ${result.percentage}%
                        </span>
                    `;
                } else if (isCompleted) {
                    completionBadge = `
                        <span class="badge bg-secondary ms-1">
                            <i class="bi bi-check-circle"></i> Selesai
                        </span>
                    `;
                }
                
                return `
                    <div class="card mb-4">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h5 class="card-title">${quiz.title}</h5>
                                    <p class="card-text text-muted">${quiz.description || 'Tidak ada deskripsi'}</p>
                                </div>
                                <div>
                                    ${status.badge}
                                    ${completionBadge}
                                </div>
                            </div>
                            
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <small class="text-muted">
                                        <i class="bi bi-journal-bookmark"></i> ${quiz.subject}
                                    </small>
                                </div>
                                <div class="col-md-6">
                                    <small class="text-muted">
                                        <i class="bi bi-question-circle"></i> ${quiz.questions?.length || 0} soal
                                        ${quiz.timePerQuestion > 0 ? ` • ⏱️ ${quiz.timePerQuestion}m/soal` : ''}
                                    </small>
                                </div>
                            </div>
                            
                            ${quiz.scheduleEnabled ? `
                                <div class="alert alert-info">
                                    <small>
                                        <i class="bi bi-clock"></i> 
                                        <strong>Jadwal:</strong> ${this.formatDateTimeDisplay(quiz.startTime)} - ${this.formatDateTimeDisplay(quiz.endTime)}
                                    </small>
                                </div>
                            ` : ''}
                            
                            ${status.status === 'upcoming' ? `
                                <div class="alert alert-warning">
                                    <small>
                                        <i class="bi bi-info-circle"></i> 
                                        Kuis akan tersedia pada: ${this.formatDateTimeDisplay(quiz.startTime)}
                                    </small>
                                </div>
                            ` : ''}
                            
                            ${status.status === 'expired' ? `
                                <div class="alert alert-danger">
                                    <small>
                                        <i class="bi bi-exclamation-circle"></i> 
                                        Kuis telah berakhir pada: ${this.formatDateTimeDisplay(quiz.endTime)}
                                    </small>
                                </div>
                            ` : ''}
                            
                            ${result ? `
                                <div class="alert alert-success">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <span><strong>Nilai: ${result.score}/${result.totalQuestions} (${result.percentage}%)</strong></span>
                                        <span class="badge ${this.getGradeClass(result.percentage)}">${this.getGradeText(result.percentage)}</span>
                                    </div>
                                    <small class="text-muted">
                                        <i class="bi bi-clock"></i> Diselesaikan: ${this.formatDateTimeDisplay(result.completedAt)}
                                        ${result.timeSpent ? ` • ⏱️ ${result.timeSpent}` : ''}
                                    </small>
                                </div>
                            ` : ''}
                            
                            <div class="d-flex gap-2 flex-wrap">
                                ${canTakeQuiz ? `
                                    <button class="btn btn-primary" onclick="studentManager.startQuiz('${quiz.id}')">
                                        <i class="bi bi-play-circle"></i> 
                                        ${isCompleted ? 'Kerjakan Ulang' : 'Mulai Kuis'}
                                    </button>
                                ` : `
                                    <button class="btn btn-secondary" disabled>
                                        <i class="bi bi-clock"></i> 
                                        ${status.status === 'upcoming' ? 'Akan Datang' : 'Tidak Tersedia'}
                                    </button>
                                `}
                                
                                ${isCompleted ? `
                                    <button class="btn btn-outline-info" onclick="studentManager.viewQuizResult('${quiz.id}')">
                                        <i class="bi bi-graph-up"></i> Lihat Hasil
                                    </button>
                                    <button class="btn btn-outline-warning" onclick="studentManager.viewDetailedResult('${quiz.id}')">
                                        <i class="bi bi-eye"></i> Detail
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
            
            console.log('✅ Quizzes loaded with grading system');
        } catch (error) {
            console.error('❌ Error loading quizzes:', error);
            const container = document.getElementById('quizzesContainer');
            if (container) {
                container.innerHTML = '<div class="text-center text-danger py-4">Gagal memuat kuis</div>';
            }
        }
    }

    // FIXED: Load Quiz Results dengan sistem nilai lengkap
    loadQuizResults() {
        try {
            const quizResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
            const myResults = quizResults.filter(r => r.studentId === this.currentUser.id)
                .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
            
            const container = document.getElementById('quizResultsContainer');
            if (!container) return;
            
            if (myResults.length === 0) {
                container.innerHTML = `
                    <div class="text-center text-muted py-5">
                        <i class="bi bi-graph-up display-4"></i>
                        <p class="mt-3">Belum ada hasil kuis</p>
                        <small>Silakan kerjakan kuis terlebih dahulu</small>
                    </div>
                `;
                return;
            }
            
            // Hitung statistik keseluruhan
            const totalQuizzes = myResults.length;
            const averagePercentage = (myResults.reduce((sum, result) => sum + result.percentage, 0) / totalQuizzes).toFixed(1);
            const bestResult = myResults.reduce((best, current) => 
                current.percentage > best.percentage ? current : best, myResults[0]
            );
            
            container.innerHTML = `
                <div class="row mb-4">
                    <div class="col-md-4">
                        <div class="card text-center">
                            <div class="card-body">
                                <h5 class="card-title">Total Kuis</h5>
                                <div class="display-4 text-primary">${totalQuizzes}</div>
                                <small class="text-muted">Kuis yang sudah dikerjakan</small>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="card text-center">
                            <div class="card-body">
                                <h5 class="card-title">Rata-rata Nilai</h5>
                                <div class="display-4 ${this.getGradeClass(averagePercentage)}">${averagePercentage}%</div>
                                <small class="text-muted">Grade: ${this.getGradeText(averagePercentage)}</small>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="card text-center">
                            <div class="card-body">
                                <h5 class="card-title">Nilai Terbaik</h5>
                                <div class="display-4 ${this.getGradeClass(bestResult.percentage)}">${bestResult.percentage}%</div>
                                <small class="text-muted">${bestResult.quizTitle}</small>
                            </div>
                        </div>
                    </div>
                </div>
                
                <h5 class="mb-3">Riwayat Nilai Kuis</h5>
                ${myResults.map(result => {
                    const badgeClass = this.getGradeClass(result.percentage);
                    const gradeText = this.getGradeText(result.percentage);
                    
                    return `
                        <div class="card mb-3">
                            <div class="card-body">
                                <div class="row align-items-center">
                                    <div class="col-md-5">
                                        <h6 class="card-title mb-1">${result.quizTitle}</h6>
                                        <small class="text-muted">
                                            <i class="bi bi-journal-bookmark"></i> ${result.quizSubject} • 
                                            <i class="bi bi-clock"></i> ${this.formatDate(result.completedAt)}
                                        </small>
                                    </div>
                                    <div class="col-md-3 text-center">
                                        <div class="display-6 fw-bold ${badgeClass.replace('bg-', 'text-')}">
                                            ${result.percentage}%
                                        </div>
                                        <small>${result.score}/${result.totalQuestions} soal</small>
                                    </div>
                                    <div class="col-md-2 text-center">
                                        <span class="badge ${badgeClass} fs-6 p-2">${gradeText}</span>
                                    </div>
                                    <div class="col-md-2 text-end">
                                        <button class="btn btn-outline-primary btn-sm mb-1" 
                                                onclick="studentManager.viewDetailedResult('${result.quizId}')">
                                            <i class="bi bi-eye"></i> Detail
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            `;
        } catch (error) {
            console.error('❌ Error loading quiz results:', error);
        }
    }

    isQuizCompleted(quizId) {
        try {
            const results = JSON.parse(localStorage.getItem('quiz_results') || '[]');
            return results.some(result => result.quizId === quizId && result.studentId === this.currentUser.id);
        } catch (error) {
            console.error('❌ Error checking quiz completion:', error);
            return false;
        }
    }

    getQuizResult(quizId) {
        try {
            const results = JSON.parse(localStorage.getItem('quiz_results') || '[]');
            return results.find(result => result.quizId === quizId && result.studentId === this.currentUser.id);
        } catch (error) {
            console.error('❌ Error getting quiz result:', error);
            return null;
        }
    }

    // NEW: Method untuk mendapatkan kelas CSS berdasarkan nilai
    getGradeClass(percentage) {
        if (percentage >= 85) return 'bg-success';
        if (percentage >= 70) return 'bg-primary';
        if (percentage >= 60) return 'bg-warning';
        if (percentage >= 50) return 'bg-orange';
        return 'bg-danger';
    }

    // NEW: Method untuk mendapatkan teks nilai
    getGradeText(percentage) {
        if (percentage >= 85) return 'A';
        if (percentage >= 70) return 'B';
        if (percentage >= 60) return 'C';
        if (percentage >= 50) return 'D';
        return 'E';
    }

    // FIXED: Start Quiz Method
    startQuiz(quizId) {
        try {
            console.log('🎯 Starting quiz:', quizId);
            const quizzes = this.getAllQuizzes(true);
            const quiz = quizzes.find(q => q.id === quizId);
            
            if (quiz) {
                // Double check if quiz is available
                if (!this.isQuizAvailable(quiz)) {
                    this.showToast('Kuis tidak tersedia saat ini. Periksa jadwal kuis.', 'warning');
                    return;
                }
                
                this.currentQuiz = quiz;
                this.currentQuestionIndex = 0;
                this.quizAnswers = new Array(quiz.questions?.length || 0).fill(null);
                
                console.log('📝 Quiz initialized with', quiz.questions?.length, 'questions');
                
                // Initialize timer if quiz has time limit
                this.initializeQuizTimer();
                
                // Reinitialize event listeners untuk tombol navigasi
                this.initQuizEventListeners();
                
                this.showQuestion();
                
                const modal = new bootstrap.Modal(document.getElementById('quizModal'));
                document.getElementById('quizModalTitle').textContent = quiz.title;
                modal.show();
                
                console.log('✅ Started quiz:', quiz.title);
            } else {
                this.showToast('Kuis tidak ditemukan!', 'danger');
            }
        } catch (error) {
            console.error('❌ Error starting quiz:', error);
            this.showToast('Gagal memulai kuis', 'danger');
        }
    }

    initializeQuizTimer() {
        // Clear any existing timer
        if (this.quizTimer) {
            clearInterval(this.quizTimer);
        }
        
        // Calculate total time if timePerQuestion is set
        if (this.currentQuiz.timePerQuestion && this.currentQuiz.timePerQuestion > 0) {
            const totalTime = this.currentQuiz.timePerQuestion * this.currentQuiz.questions.length;
            this.timeRemaining = totalTime * 60; // Convert to seconds
            
            // Update timer display
            this.updateTimerDisplay();
            
            // Start countdown
            this.quizTimer = setInterval(() => {
                this.timeRemaining--;
                this.updateTimerDisplay();
                
                if (this.timeRemaining <= 0) {
                    this.submitQuiz();
                }
            }, 1000);
        }
    }

    updateTimerDisplay() {
        const timerElement = document.getElementById('quizTimer');
        if (!timerElement) return;
        
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        
        timerElement.innerHTML = `
            <i class="bi bi-clock"></i> 
            ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}
            ${this.timeRemaining < 300 ? '<span class="badge bg-danger ms-1">⏰</span>' : ''}
        `;
        
        // Add warning class when time is running out
        if (this.timeRemaining < 300) { // 5 minutes
            timerElement.className = 'badge bg-danger';
        } else if (this.timeRemaining < 600) { // 10 minutes
            timerElement.className = 'badge bg-warning';
        } else {
            timerElement.className = 'badge bg-info';
        }
    }

    // FIXED: Show Question Method
    showQuestion() {
        if (!this.currentQuiz || !this.currentQuiz.questions || this.currentQuestionIndex >= this.currentQuiz.questions.length) {
            console.log('📦 No more questions, submitting quiz...');
            this.submitQuiz();
            return;
        }
        
        try {
            const question = this.currentQuiz.questions[this.currentQuestionIndex];
            const container = document.getElementById('quizQuestionContainer');
            
            if (!container) {
                console.error('❌ Quiz question container not found');
                return;
            }
            
            console.log('📝 Showing question:', this.currentQuestionIndex + 1, 'Type:', question.type);
            
            let optionsHtml = '';
            const currentAnswer = this.quizAnswers[this.currentQuestionIndex];
            
            switch(question.type) {
                case 'single':
                    optionsHtml = (question.options || []).map((option, index) => `
                        <div class="form-check mb-2">
                            <input class="form-check-input" type="radio" name="quizOption_${this.currentQuestionIndex}" 
                                   value="${index}" id="option_${this.currentQuestionIndex}_${index}"
                                   ${currentAnswer === index ? 'checked' : ''}
                                   onchange="studentManager.selectSingleOption(${index})">
                            <label class="form-check-label" for="option_${this.currentQuestionIndex}_${index}">
                                ${option}
                            </label>
                        </div>
                    `).join('');
                    break;
                    
                case 'multiple':
                    optionsHtml = (question.options || []).map((option, index) => {
                        const isChecked = currentAnswer && currentAnswer.includes(index);
                        return `
                            <div class="form-check mb-2">
                                <input class="form-check-input" type="checkbox" 
                                       value="${index}" id="option_${this.currentQuestionIndex}_${index}"
                                       ${isChecked ? 'checked' : ''}
                                       onchange="studentManager.toggleMultipleOption(${index})">
                                <label class="form-check-label" for="option_${this.currentQuestionIndex}_${index}">
                                    ${option}
                                </label>
                            </div>
                        `;
                    }).join('');
                    break;
                    
                case 'truefalse':
                    optionsHtml = `
                        <div class="form-check mb-2">
                            <input class="form-check-input" type="radio" name="trueFalse_${this.currentQuestionIndex}" 
                                   value="0" id="trueOption_${this.currentQuestionIndex}"
                                   ${currentAnswer === 0 ? 'checked' : ''}
                                   onchange="studentManager.selectTrueFalse(0)">
                            <label class="form-check-label" for="trueOption_${this.currentQuestionIndex}">
                                Benar
                            </label>
                        </div>
                        <div class="form-check mb-2">
                            <input class="form-check-input" type="radio" name="trueFalse_${this.currentQuestionIndex}" 
                                   value="1" id="falseOption_${this.currentQuestionIndex}"
                                   ${currentAnswer === 1 ? 'checked' : ''}
                                   onchange="studentManager.selectTrueFalse(1)">
                            <label class="form-check-label" for="falseOption_${this.currentQuestionIndex}">
                                Salah
                            </label>
                        </div>
                    `;
                    break;
                    
                case 'explanation':
                    optionsHtml = (question.options || []).map((option, index) => `
                        <div class="form-check mb-2">
                            <input class="form-check-input" type="radio" name="explanationOption_${this.currentQuestionIndex}" 
                                   value="${index}" id="exp_option_${this.currentQuestionIndex}_${index}"
                                   ${currentAnswer && currentAnswer.selectedOption === index ? 'checked' : ''}
                                   onchange="studentManager.selectExplanationOption(${index})">
                            <label class="form-check-label" for="exp_option_${this.currentQuestionIndex}_${index}">
                                ${option}
                            </label>
                        </div>
                    `).join('');
                    
                    // Add explanation textarea for explanation type questions
                    optionsHtml += `
                        <div class="mt-3">
                            <label for="explanationText_${this.currentQuestionIndex}" class="form-label">Alasan Jawaban:</label>
                            <textarea class="form-control" id="explanationText_${this.currentQuestionIndex}" rows="3" 
                                      placeholder="Jelaskan alasan Anda memilih jawaban di atas..."
                                      oninput="studentManager.updateExplanationText(this.value)">${currentAnswer && currentAnswer.explanation ? currentAnswer.explanation : ''}</textarea>
                        </div>
                    `;
                    break;
                    
                default:
                    console.error('❌ Unknown question type:', question.type);
                    optionsHtml = '<div class="alert alert-danger">Jenis soal tidak dikenali</div>';
                    break;
            }
            
            container.innerHTML = `
                <div class="quiz-question">
                    <h5>Soal ${this.currentQuestionIndex + 1}</h5>
                    <div class="card">
                        <div class="card-body">
                            <p class="card-text">${question.text || question.question || 'Tidak ada pertanyaan'}</p>
                            <div class="quiz-options mt-3">
                                ${optionsHtml}
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            this.updateQuizNavigation();
            
        } catch (error) {
            console.error('❌ Error showing question:', error);
            this.showToast('Gagal menampilkan soal', 'danger');
        }
    }

    // FIXED: Update Quiz Navigation Method
    updateQuizNavigation() {
        try {
            const prevBtn = document.getElementById('prevQuestionBtn');
            const nextBtn = document.getElementById('nextQuestionBtn');
            const submitBtn = document.getElementById('submitQuizBtn');
            const progress = document.getElementById('quizProgress');
            
            console.log('🔄 Updating navigation - Current question:', this.currentQuestionIndex + 1, 'Total:', this.currentQuiz.questions.length);
            
            if (prevBtn) {
                prevBtn.disabled = this.currentQuestionIndex === 0;
                prevBtn.innerHTML = '<i class="bi bi-chevron-left"></i> Sebelumnya';
                console.log('◀️ Previous button:', prevBtn.disabled ? 'disabled' : 'enabled');
            }
            
            if (nextBtn && submitBtn) {
                const isLastQuestion = this.currentQuestionIndex === this.currentQuiz.questions.length - 1;
                nextBtn.style.display = isLastQuestion ? 'none' : 'inline-block';
                submitBtn.style.display = isLastQuestion ? 'inline-block' : 'none';
                
                nextBtn.innerHTML = 'Berikutnya <i class="bi bi-chevron-right"></i>';
                submitBtn.innerHTML = 'Kumpulkan <i class="bi bi-send-check"></i>';
                
                console.log('▶️ Next button:', isLastQuestion ? 'hidden' : 'visible');
                console.log('📤 Submit button:', isLastQuestion ? 'visible' : 'hidden');
            }
            
            if (progress) {
                progress.textContent = `Soal ${this.currentQuestionIndex + 1} dari ${this.currentQuiz.questions.length}`;
            }
            
        } catch (error) {
            console.error('❌ Error updating quiz navigation:', error);
        }
    }

    selectSingleOption(optionIndex) {
        try {
            console.log('🔘 Single option selected:', optionIndex);
            this.quizAnswers[this.currentQuestionIndex] = optionIndex;
        } catch (error) {
            console.error('❌ Error selecting single option:', error);
        }
    }

    toggleMultipleOption(optionIndex) {
        try {
            console.log('☑️ Multiple option toggled:', optionIndex);
            const currentAnswer = this.quizAnswers[this.currentQuestionIndex] || [];
            let updatedAnswer;
            
            if (Array.isArray(currentAnswer)) {
                if (currentAnswer.includes(optionIndex)) {
                    updatedAnswer = currentAnswer.filter(i => i !== optionIndex);
                } else {
                    updatedAnswer = [...currentAnswer, optionIndex];
                }
            } else {
                updatedAnswer = [optionIndex];
            }
            
            this.quizAnswers[this.currentQuestionIndex] = updatedAnswer;
        } catch (error) {
            console.error('❌ Error toggling multiple option:', error);
        }
    }

    selectTrueFalse(value) {
        try {
            console.log('🔘 True/False selected:', value === 0 ? 'Benar' : 'Salah');
            this.quizAnswers[this.currentQuestionIndex] = value;
        } catch (error) {
            console.error('❌ Error selecting true/false:', error);
        }
    }

    selectExplanationOption(optionIndex) {
        try {
            console.log('🔘 Explanation option selected:', optionIndex);
            const currentAnswer = this.quizAnswers[this.currentQuestionIndex] || {};
            this.quizAnswers[this.currentQuestionIndex] = {
                ...currentAnswer,
                selectedOption: optionIndex
            };
        } catch (error) {
            console.error('❌ Error selecting explanation option:', error);
        }
    }

    updateExplanationText(text) {
        try {
            console.log('📝 Explanation text updated');
            const currentAnswer = this.quizAnswers[this.currentQuestionIndex] || {};
            this.quizAnswers[this.currentQuestionIndex] = {
                ...currentAnswer,
                explanation: text
            };
        } catch (error) {
            console.error('❌ Error updating explanation text:', error);
        }
    }

    // FIXED: Next Question Method
    nextQuestion() {
        try {
            console.log('▶️ Moving to next question...');
            if (this.currentQuestionIndex < this.currentQuiz.questions.length - 1) {
                this.currentQuestionIndex++;
                console.log('✅ Now at question:', this.currentQuestionIndex + 1);
                this.showQuestion();
            } else {
                console.log('❌ Cannot go next - already at last question');
            }
        } catch (error) {
            console.error('❌ Error moving to next question:', error);
            this.showToast('Gagal pindah ke soal berikutnya', 'danger');
        }
    }

    // FIXED: Previous Question Method
    prevQuestion() {
        try {
            console.log('◀️ Moving to previous question...');
            if (this.currentQuestionIndex > 0) {
                this.currentQuestionIndex--;
                console.log('✅ Now at question:', this.currentQuestionIndex + 1);
                this.showQuestion();
            } else {
                console.log('❌ Cannot go previous - already at first question');
            }
        } catch (error) {
            console.error('❌ Error moving to previous question:', error);
            this.showToast('Gagal pindah ke soal sebelumnya', 'danger');
        }
    }

    // FIXED: Submit Quiz dengan sistem nilai lengkap
    submitQuiz() {
        try {
            console.log('📤 Submitting quiz...');
            if (!this.currentQuiz) {
                this.showToast('Tidak ada kuis yang aktif', 'warning');
                return;
            }
            
            // Clear timer
            if (this.quizTimer) {
                clearInterval(this.quizTimer);
                this.quizTimer = null;
            }
            
            // Calculate score
            const score = this.calculateScore();
            const totalQuestions = this.currentQuiz.questions.length;
            const percentage = Math.round((score / totalQuestions) * 100);
            
            console.log('📊 Quiz result:', { score, totalQuestions, percentage });
            
            // Save result dengan sistem nilai lengkap
            this.saveQuizResult(score, totalQuestions, percentage);
            
            // Show result
            this.showQuizResult(score, totalQuestions, percentage);
            
            // Close quiz modal
            this.closeModal('quizModal');
            
            // Reset quiz state
            this.currentQuiz = null;
            this.currentQuestionIndex = 0;
            this.quizAnswers = [];
            this.timeRemaining = 0;
            
            // Update stats and reload quizzes
            this.updateStats();
            this.loadQuizzes();
            
            console.log('✅ Quiz submitted successfully');
        } catch (error) {
            console.error('❌ Error submitting quiz:', error);
            this.showToast('Gagal mengirim kuis', 'danger');
        }
    }

    calculateScore() {
        let score = 0;
        
        try {
            this.currentQuiz.questions.forEach((question, index) => {
                const userAnswer = this.quizAnswers[index];
                
                switch(question.type) {
                    case 'single':
                        if (userAnswer === question.correctAnswer) {
                            score++;
                        }
                        break;
                        
                    case 'multiple':
                        if (Array.isArray(userAnswer) && Array.isArray(question.correctAnswer)) {
                            const userSorted = [...userAnswer].sort();
                            const correctSorted = [...question.correctAnswer].sort();
                            if (JSON.stringify(userSorted) === JSON.stringify(correctSorted)) {
                                score++;
                            }
                        }
                        break;
                        
                    case 'truefalse':
                        if (userAnswer === question.correctAnswer) {
                            score++;
                        }
                        break;
                        
                    case 'explanation':
                        if (userAnswer && userAnswer.selectedOption === question.correctAnswer) {
                            score++;
                        }
                        break;
                }
            });
        } catch (error) {
            console.error('❌ Error calculating score:', error);
        }
        
        console.log('🎯 Score calculated:', score);
        return score;
    }

    // FIXED: Save Quiz Result dengan data lengkap
    saveQuizResult(score, totalQuestions, percentage) {
        try {
            const quizResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
            
            // Remove existing result for this quiz by this student
            const filteredResults = quizResults.filter(result => 
                !(result.quizId === this.currentQuiz.id && result.studentId === this.currentUser.id)
            );
            
            // Hitung grade
            const grade = this.getGradeText(percentage);
            const gradeClass = this.getGradeClass(percentage);
            
            // Add new result dengan data lengkap
            const newResult = {
                quizId: this.currentQuiz.id,
                quizTitle: this.currentQuiz.title,
                quizSubject: this.currentQuiz.subject,
                studentId: this.currentUser.id,
                studentName: this.currentUser.name,
                studentClass: this.currentUser.kelas,
                score: score,
                totalQuestions: totalQuestions,
                percentage: percentage,
                grade: grade,
                gradeClass: gradeClass,
                completedAt: new Date().toISOString(),
                timeSpent: this.calculateTimeSpent(),
                answers: [...this.quizAnswers], // Simpan jawaban untuk review
                questions: [...this.currentQuiz.questions] // Simpan soal untuk review
            };
            
            filteredResults.push(newResult);
            localStorage.setItem('quiz_results', JSON.stringify(filteredResults));
            
            console.log('💾 Quiz result saved with grade:', grade);
            
            // Update student grades summary
            this.updateStudentGrades();
            
        } catch (error) {
            console.error('❌ Error saving quiz result:', error);
        }
    }

    // NEW: Update student grades summary
    updateStudentGrades() {
        try {
            const quizResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
            const myResults = quizResults.filter(r => r.studentId === this.currentUser.id);
            
            const gradesSummary = {
                studentId: this.currentUser.id,
                studentName: this.currentUser.name,
                studentClass: this.currentUser.kelas,
                totalQuizzes: myResults.length,
                averageScore: myResults.length > 0 ? 
                    (myResults.reduce((sum, result) => sum + result.percentage, 0) / myResults.length).toFixed(1) : 0,
                completedQuizzes: myResults.map(result => ({
                    quizId: result.quizId,
                    quizTitle: result.quizTitle,
                    score: result.score,
                    totalQuestions: result.totalQuestions,
                    percentage: result.percentage,
                    grade: result.grade,
                    completedAt: result.completedAt
                })),
                lastUpdated: new Date().toISOString()
            };
            
            // Simpan summary ke localStorage
            let allGrades = JSON.parse(localStorage.getItem('student_grades') || '[]');
            allGrades = allGrades.filter(grade => grade.studentId !== this.currentUser.id);
            allGrades.push(gradesSummary);
            localStorage.setItem('student_grades', JSON.stringify(allGrades));
            
            console.log('📊 Student grades updated');
            
        } catch (error) {
            console.error('❌ Error updating student grades:', error);
        }
    }

    calculateTimeSpent() {
        if (!this.currentQuiz.timePerQuestion || this.currentQuiz.timePerQuestion === 0) {
            return 'Tidak ada batas waktu';
        }
        
        const totalTime = this.currentQuiz.timePerQuestion * this.currentQuiz.questions.length * 60;
        const timeSpent = totalTime - this.timeRemaining;
        const minutes = Math.floor(timeSpent / 60);
        const seconds = timeSpent % 60;
        
        return `${minutes}m ${seconds}s`;
    }

    // FIXED: Show Quiz Result dengan informasi nilai lengkap
    showQuizResult(score, totalQuestions, percentage) {
        try {
            const resultContainer = document.getElementById('quizResult');
            if (!resultContainer) return;
            
            const grade = this.getGradeText(percentage);
            const gradeClass = this.getGradeClass(percentage);
            let message = '';
            let icon = '';
            
            if (percentage >= 85) {
                message = 'Excellent! Kerja bagus!';
                icon = '🎉';
            } else if (percentage >= 70) {
                message = 'Good job! Hasil yang memuaskan!';
                icon = '👍';
            } else if (percentage >= 60) {
                message = 'Cukup baik! Tetap semangat!';
                icon = '💪';
            } else if (percentage >= 50) {
                message = 'Perlu improvement! Belajar lagi ya!';
                icon = '📚';
            } else {
                message = 'Jangan menyerah! Coba lagi!';
                icon = '🔥';
            }
            
            resultContainer.innerHTML = `
                <div class="text-center">
                    <div class="display-1 mb-3">${icon}</div>
                    <h4>Hasil Kuis: ${this.currentQuiz.title}</h4>
                    
                    <div class="row justify-content-center mb-4">
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-body">
                                    <div class="display-4 fw-bold ${gradeClass.replace('bg-', 'text-')}">
                                        ${percentage}%
                                    </div>
                                    <div class="fs-5">Nilai: <strong>${score}/${totalQuestions}</strong></div>
                                    <div class="mt-2">
                                        <span class="badge ${gradeClass} fs-6">Grade: ${grade}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <p class="text-${gradeClass.replace('bg-', '')} fw-semibold fs-5">${message}</p>
                    
                    ${this.currentQuiz.timePerQuestion > 0 ? `
                        <div class="alert alert-info mt-3">
                            <i class="bi bi-clock"></i> Waktu pengerjaan: ${this.calculateTimeSpent()}
                        </div>
                    ` : ''}
                    
                    <div class="mt-4">
                        <div class="progress" style="height: 25px;">
                            <div class="progress-bar ${gradeClass}" 
                                 role="progressbar" 
                                 style="width: ${percentage}%"
                                 aria-valuenow="${percentage}" 
                                 aria-valuemin="0" 
                                 aria-valuemax="100">
                                <span class="fw-bold">${percentage}%</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mt-4">
                        <button class="btn btn-outline-primary me-2" onclick="studentManager.closeModal('quizResultModal')">
                            <i class="bi bi-check-circle"></i> Oke
                        </button>
                        <button class="btn btn-primary me-2" onclick="studentManager.viewDetailedResult('${this.currentQuiz.id}')">
                            <i class="bi bi-graph-up"></i> Lihat Detail
                        </button>
                        <button class="btn btn-success" onclick="studentManager.loadQuizzes()">
                            <i class="bi bi-list-ul"></i> Lihat Semua Kuis
                        </button>
                    </div>
                </div>
            `;
            
            const resultModal = new bootstrap.Modal(document.getElementById('quizResultModal'));
            resultModal.show();
        } catch (error) {
            console.error('❌ Error showing quiz result:', error);
            this.showToast('Gagal menampilkan hasil kuis', 'danger');
        }
    }

    viewDetailedResult(quizId) {
        try {
            const result = this.getQuizResult(quizId);
            const quizzes = this.getAllQuizzes(true);
            const quiz = quizzes.find(q => q.id === quizId);
            
            if (!result || !quiz) {
                this.showToast('Detail hasil tidak ditemukan', 'warning');
                return;
            }
            
            this.closeModal('quizResultModal');
            
            // Build detailed result view
            let detailedHTML = `
                <div class="detailed-result">
                    <h4 class="mb-4">Detail Hasil: ${quiz.title}</h4>
                    
                    <div class="row mb-4">
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-body text-center">
                                    <h5>Nilai Akhir</h5>
                                    <div class="display-4 fw-bold ${result.gradeClass.replace('bg-', 'text-')}">
                                        ${result.percentage}%
                                    </div>
                                    <p>${result.score}/${result.totalQuestions} soal</p>
                                    <span class="badge ${result.gradeClass} fs-6">Grade: ${result.grade}</span>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-body">
                                    <h5>Informasi Kuis</h5>
                                    <p><strong>Mata Pelajaran:</strong> ${quiz.subject}</p>
                                    <p><strong>Waktu Selesai:</strong> ${this.formatDateTimeDisplay(result.completedAt)}</p>
                                    ${result.timeSpent ? `<p><strong>Waktu Pengerjaan:</strong> ${result.timeSpent}</p>` : ''}
                                    <p><strong>Status:</strong> <span class="badge bg-success">Selesai</span></p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card">
                        <div class="card-header">
                            <h5 class="mb-0">
                                <i class="bi bi-list-check"></i> Ringkasan Jawaban
                                <span class="badge ${result.percentage >= 60 ? 'bg-success' : 'bg-warning'} float-end">
                                    ${result.score} Benar / ${result.totalQuestions - result.score} Salah
                                </span>
                            </h5>
                        </div>
                        <div class="card-body">
            `;
            
            // Tampilkan setiap soal dengan analisis
            if (result.questions && result.answers) {
                result.questions.forEach((question, index) => {
                    const userAnswer = result.answers[index];
                    const isCorrect = this.checkAnswerCorrectness(question, userAnswer);
                    
                    detailedHTML += `
                        <div class="question-review mb-4 p-3 border rounded ${isCorrect ? 'border-success bg-success bg-opacity-10' : 'border-danger bg-danger bg-opacity-10'}">
                            <div class="d-flex justify-content-between align-items-start mb-2">
                                <h6>Soal ${index + 1}</h6>
                                <span class="badge ${isCorrect ? 'bg-success' : 'bg-danger'}">
                                    ${isCorrect ? '✓ Benar' : '✗ Salah'}
                                </span>
                            </div>
                            <p class="fw-bold">${question.text || question.question}</p>
                            
                            <div class="mt-2">
                                <small class="text-muted"><strong>Jawaban Anda:</strong> ${this.formatUserAnswer(question, userAnswer)}</small><br>
                                <small class="text-success"><strong>Jawaban Benar:</strong> ${this.formatCorrectAnswer(question)}</small>
                            </div>
                        </div>
                    `;
                });
            } else {
                detailedHTML += `<p class="text-muted">Detail jawaban tidak tersedia.</p>`;
            }
            
            detailedHTML += `
                        </div>
                    </div>
                    
                    <div class="mt-3 text-center">
                        <button class="btn btn-secondary" onclick="studentManager.loadQuizResults()">
                            <i class="bi bi-arrow-left"></i> Kembali ke Hasil
                        </button>
                    </div>
                </div>
            `;
            
            // Tampilkan di modal
            const modalBody = document.getElementById('studentResultDetailBody');
            if (modalBody) {
                modalBody.innerHTML = detailedHTML;
                const modal = new bootstrap.Modal(document.getElementById('studentResultDetailModal'));
                modal.show();
            }
            
        } catch (error) {
            console.error('❌ Error viewing detailed result:', error);
            this.showToast('Gagal memuat detail hasil', 'danger');
        }
    }

    viewQuizResult(quizId) {
        try {
            const result = this.getQuizResult(quizId);
            if (result) {
                this.showQuizResult(result.score, result.totalQuestions, result.percentage);
            } else {
                this.showToast('Hasil kuis tidak ditemukan', 'warning');
            }
        } catch (error) {
            console.error('❌ Error viewing quiz result:', error);
            this.showToast('Gagal memuat hasil kuis', 'danger');
        }
    }

    // NEW: Method untuk mengecek kebenaran jawaban
    checkAnswerCorrectness(question, userAnswer) {
        switch(question.type) {
            case 'single':
                return userAnswer === question.correctAnswer;
            case 'multiple':
                if (Array.isArray(userAnswer) && Array.isArray(question.correctAnswer)) {
                    const userSorted = [...userAnswer].sort();
                    const correctSorted = [...question.correctAnswer].sort();
                    return JSON.stringify(userSorted) === JSON.stringify(correctSorted);
                }
                return false;
            case 'truefalse':
                return userAnswer === question.correctAnswer;
            case 'explanation':
                return userAnswer && userAnswer.selectedOption === question.correctAnswer;
            default:
                return false;
        }
    }

    // NEW: Method untuk format jawaban user
    formatUserAnswer(question, userAnswer) {
        if (userAnswer === null || userAnswer === undefined) return 'Tidak dijawab';
        
        switch(question.type) {
            case 'single':
                return question.options[userAnswer] || 'Tidak valid';
            case 'multiple':
                if (Array.isArray(userAnswer)) {
                    return userAnswer.map(idx => question.options[idx]).join(', ') || 'Tidak valid';
                }
                return 'Tidak valid';
            case 'truefalse':
                return userAnswer === 0 ? 'Benar' : 'Salah';
            case 'explanation':
                return userAnswer.selectedOption !== undefined ? 
                    question.options[userAnswer.selectedOption] : 'Tidak dijawab';
            default:
                return 'Tidak diketahui';
        }
    }

    // NEW: Method untuk format jawaban benar
    formatCorrectAnswer(question) {
        switch(question.type) {
            case 'single':
                return question.options[question.correctAnswer] || 'Tidak valid';
            case 'multiple':
                if (Array.isArray(question.correctAnswer)) {
                    return question.correctAnswer.map(idx => question.options[idx]).join(', ') || 'Tidak valid';
                }
                return 'Tidak valid';
            case 'truefalse':
                return question.correctAnswer === 0 ? 'Benar' : 'Salah';
            case 'explanation':
                return question.options[question.correctAnswer] || 'Tidak valid';
            default:
                return 'Tidak diketahui';
        }
    }

    // Budget Simulator
    initializeBudgetSimulator() {
        try {
            if (typeof budgetSimulator !== 'undefined') {
                budgetSimulator.initialize();
            } else {
                console.log('❌ Budget simulator not loaded');
                this.showToast('Simulator budget belum tersedia', 'info');
            }
        } catch (error) {
            console.error('❌ Error initializing budget simulator:', error);
        }
    }

    // Utility Methods
    closeModal(modalId) {
        try {
            const modalElement = document.getElementById(modalId);
            if (modalElement) {
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) {
                    modal.hide();
                }
            }
        } catch (error) {
            console.error('❌ Error closing modal:', error);
        }
    }

    formatDateTimeDisplay(dateTimeString) {
        if (!dateTimeString) return '-';
        try {
            const date = new Date(dateTimeString);
            return date.toLocaleString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return '-';
        }
    }

    formatDate(dateString) {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        } catch (error) {
            return '-';
        }
    }

    showToast(message, type = 'info') {
        try {
            // Use existing toast system if available
            if (window.showToast) {
                window.showToast(message, type);
            } else {
                // Simple alert fallback
                alert(message);
            }
        } catch (error) {
            console.error('❌ Error showing toast:', error);
            alert(message);
        }
    }
}

// Initialize student manager when DOM is loaded - FIXED VERSION
let studentManager;

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM Content Loaded - Initializing Student Dashboard...');
    
    // Cek jika sudah diinisialisasi untuk mencegah multiple initialization
    if (window.studentManagerInitialized) {
        console.log('⚠️ Student manager already initialized, skipping...');
        return;
    }
    
    try {
        studentManager = new StudentManager();
        window.studentManagerInitialized = true;
        console.log('✅ Student Dashboard initialized successfully');
        
        // Initialize siswa materi manager if not already initialized
        setTimeout(() => {
            if (!window.siswaMateriManager && typeof SiswaMateriManager !== 'undefined') {
                try {
                    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
                    if (currentUser.role === 'siswa') {
                        window.siswaMateriManager = new SiswaMateriManager();
                        console.log('✅ Siswa Materi Manager initialized');
                    }
                } catch (error) {
                    console.error('❌ Error initializing siswa materi manager:', error);
                }
            }
        }, 1500);
        
    } catch (error) {
        console.error('❌ Failed to initialize Student Dashboard:', error);
    }
});

// Handle page visibility changes
document.addEventListener('visibilitychange', function() {
    if (!document.hidden && studentManager) {
        console.log('📄 Page became visible, refreshing stats...');
        studentManager.updateStats();
    }
});

// Prevent form submission yang tidak diinginkan
document.addEventListener('submit', function(e) {
    const tagName = e.target.tagName.toLowerCase();
    if (tagName === 'form' && !e.target.hasAttribute('data-allow-submit')) {
        e.preventDefault();
        console.log('🛑 Form submission prevented');
    }
});

// Handle beforeunload untuk cleanup
window.addEventListener('beforeunload', function() {
    if (studentManager && studentManager.quizTimer) {
        clearInterval(studentManager.quizTimer);
    }
});