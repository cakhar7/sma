// Teacher Dashboard Functionality - FINAL FIXED VERSION

class TeacherManager {
    constructor() {
        console.log('🔄 Initializing Teacher Manager...');
        
        // Check authentication first
        this.currentUser = this.checkAuthentication();
        if (!this.currentUser) return;
        
        this.initializeDashboard();
        this.loadData();
        this.initEventListeners();
    }

    checkAuthentication() {
        const currentUser = StorageManager.get('currentUser');
        
        if (!currentUser || currentUser.role !== 'guru') {
            console.log('❌ Unauthorized access, redirecting to login...');
            setTimeout(() => {
                window.location.replace('login.html');
            }, 100);
            return null;
        }
        
        console.log('✅ Teacher authenticated:', currentUser.name);
        return currentUser;
    }

    initializeDashboard() {
        console.log('🔄 Initializing teacher dashboard...');
        
        // Set user info
        this.setUserInfo();
        
        // Load dropdown data
        this.loadDropdownData();
        
        // Initialize first tab
        setTimeout(() => {
            this.initializeFirstTab();
        }, 200);
    }

    setUserInfo() {
        const teacherNameElement = document.getElementById('teacherName');
        const teacherSubjectElement = document.getElementById('teacherSubject');
        
        if (teacherNameElement) {
            teacherNameElement.textContent = this.currentUser.name;
        }
        if (teacherSubjectElement) {
            teacherSubjectElement.textContent = this.currentUser.subject || 'Mata Pelajaran';
        }
    }

    loadDropdownData() {
        this.loadSubjectOptions();
    }

    loadSubjectOptions() {
        const subjects = StorageManager.get('subjects') || [];
        const materialSubjectSelect = document.getElementById('materialSubject');
        
        if (materialSubjectSelect) {
            materialSubjectSelect.innerHTML = '<option value="">Pilih Mata Pelajaran</option>' +
                subjects.map(sub => `<option value="${sub}">${sub}</option>`).join('');
            
            // Auto-select teacher's subject if available
            if (this.currentUser.subject) {
                materialSubjectSelect.value = this.currentUser.subject;
            }
        }
    }

    initializeFirstTab() {
        // Load dashboard data
        this.loadDashboard();
    }

    initEventListeners() {
        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }

        // Save buttons
        this.initSaveButtons();
        
        // Tab events
        this.initTabEvents();
    }

    initSaveButtons() {
        // Material form
        const saveMaterialBtn = document.getElementById('saveMaterialBtn');
        if (saveMaterialBtn) {
            saveMaterialBtn.addEventListener('click', () => this.saveMaterial());
        }
    }

    initTabEvents() {
        const tabTriggers = document.querySelectorAll('[data-bs-toggle="tab"]');
        tabTriggers.forEach(trigger => {
            trigger.addEventListener('shown.bs.tab', (event) => {
                const target = event.target.getAttribute('href');
                this.handleTabChange(target);
            });
        });
    }

    logout() {
        StorageManager.remove('currentUser');
        window.location.href = 'login.html';
    }

    handleTabChange(tabId) {
        console.log('🔄 Switching to tab:', tabId);
        
        switch(tabId) {
            case '#dashboard':
                this.loadDashboard();
                break;
            case '#materials':
                this.loadMaterials();
                break;
            case '#quizzes':
                // Delegate to TeacherQuizManager
                if (window.teacherQuizManager) {
                    window.teacherQuizManager.loadQuizzes();
                }
                break;
            case '#students':
                this.loadStudents();
                break;
        }
    }

    loadData() {
        this.updateStats();
    }

    updateStats() {
        const materials = StorageManager.get('materials') || [];
        const quizzes = StorageManager.get('quizzes') || [];
        const students = StorageManager.get('students') || [];
        const quizResults = StorageManager.get('quizResults') || [];

        const myMaterials = materials.filter(m => m.teacher === this.currentUser.username);
        const myQuizzes = quizzes.filter(q => q.teacher === this.currentUser.username);
        const myQuizResults = quizResults.filter(r => {
            const quiz = quizzes.find(q => q.id === r.quizId);
            return quiz && quiz.teacher === this.currentUser.username;
        });

        this.updateElementText('totalMaterials', myMaterials.length);
        this.updateElementText('totalQuizzes', myQuizzes.length);
        this.updateElementText('totalStudents', students.length);
        this.updateElementText('completedQuizzes', myQuizResults.length);
    }

    updateElementText(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value;
        }
    }

    // Dashboard Tab
    loadDashboard() {
        console.log('📊 Loading teacher dashboard data...');
        this.updateStats();
        this.loadRecentMaterials();
        this.loadRecentQuizzes();
    }

    loadRecentMaterials() {
        const materials = StorageManager.get('materials') || [];
        const myMaterials = materials
            .filter(m => m.teacher === this.currentUser.username)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 3);

        const container = document.getElementById('recentMaterials');
        
        if (container) {
            if (myMaterials.length === 0) {
                container.innerHTML = '<div class="text-center text-muted">Belum ada materi</div>';
                return;
            }

            container.innerHTML = myMaterials.map(material => `
                <div class="card mb-2">
                    <div class="card-body py-2">
                        <h6 class="card-title mb-1">${material.title}</h6>
                        <p class="card-text small text-muted mb-0">
                            ${material.subject} • ${Utils.formatDate(material.createdAt)}
                        </p>
                    </div>
                </div>
            `).join('');
        }
    }

    loadRecentQuizzes() {
        const quizzes = StorageManager.get('quizzes') || [];
        const myQuizzes = quizzes
            .filter(q => q.teacher === this.currentUser.username)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 3);

        const container = document.getElementById('recentQuizzes');
        
        if (container) {
            if (myQuizzes.length === 0) {
                container.innerHTML = '<div class="text-center text-muted">Belum ada kuis</div>';
                return;
            }

            container.innerHTML = myQuizzes.map(quiz => `
                <div class="card mb-2">
                    <div class="card-body py-2">
                        <h6 class="card-title mb-1">${quiz.title}</h6>
                        <p class="card-text small text-muted mb-0">
                            ${quiz.questions?.length || 0} soal • ${Utils.formatDate(quiz.createdAt)}
                        </p>
                    </div>
                </div>
            `).join('');
        }
    }

    // Materials Management
    loadMaterials() {
        console.log('🔄 Loading materials data...');
        
        const materials = StorageManager.get('materials') || [];
        const myMaterials = materials.filter(m => m.teacher === this.currentUser.username);
        const tbody = document.getElementById('materialsTableBody');
        
        if (!tbody) {
            console.log('❌ Materials table body not found');
            return;
        }
        
        if (myMaterials.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Belum ada materi</td></tr>';
            return;
        }
        
        tbody.innerHTML = myMaterials.map(material => `
            <tr>
                <td>${material.subject || '-'}</td>
                <td>${material.topic || '-'}</td>
                <td>${material.title || '-'}</td>
                <td>${Utils.formatDate(material.createdAt)}</td>
                <td>
                    <button class="btn btn-sm btn-info me-1" onclick="teacherManager.viewMaterial('${material.id}')">
                        <i class="bi bi-eye"></i> Lihat
                    </button>
                    <button class="btn btn-sm btn-warning me-1" onclick="teacherManager.editMaterial('${material.id}')">
                        <i class="bi bi-pencil"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="teacherManager.deleteMaterial('${material.id}')">
                        <i class="bi bi-trash"></i> Hapus
                    </button>
                </td>
            </tr>
        `).join('');
        
        console.log('✅ Materials data loaded:', myMaterials.length);
    }

    saveMaterial() {
        const form = document.getElementById('materialForm');
        const formData = new FormData(form);
        
        const materialId = document.getElementById('materialId').value;
        const isEdit = !!materialId;
        
        const materialData = {
            subject: formData.get('materialSubject') || '',
            topic: formData.get('topic') || '',
            title: formData.get('materialTitle') || '',
            content: formData.get('materialContent') || '',
            type: formData.get('materialType') || 'text',
            attachment: formData.get('attachment') || '',
            teacher: this.currentUser.username,
            createdAt: isEdit ? undefined : new Date().toISOString()
        };

        // Validation
        if (!materialData.subject || !materialData.topic || !materialData.title || !materialData.content) {
            Utils.showToast('Harap lengkapi semua field yang wajib!', 'warning');
            return;
        }

        let materials = StorageManager.get('materials') || [];
        
        if (isEdit) {
            // Edit existing material
            const index = materials.findIndex(m => m.id === materialId);
            if (index !== -1) {
                materials[index] = { ...materials[index], ...materialData };
                Utils.showToast('Materi berhasil diperbarui!', 'success');
            }
        } else {
            // Add new material
            const newMaterial = {
                id: Utils.generateId(),
                ...materialData
            };
            materials.push(newMaterial);
            Utils.showToast('Materi berhasil ditambahkan!', 'success');
        }
        
        StorageManager.set('materials', materials);
        this.loadMaterials();
        this.updateStats();
        
        // Close modal
        this.closeModal('materialModal');
    }

    viewMaterial(id) {
        const materials = StorageManager.get('materials') || [];
        const material = materials.find(m => m.id === id);
        
        if (material) {
            const modal = new bootstrap.Modal(document.getElementById('materialViewModal'));
            document.getElementById('materialViewTitle').textContent = material.title;
            document.getElementById('materialViewContent').innerHTML = `
                <div class="mb-3">
                    <strong>Mata Pelajaran:</strong> ${material.subject}
                </div>
                <div class="mb-3">
                    <strong>Topik:</strong> ${material.topic}
                </div>
                <div class="mb-3">
                    <strong>Jenis:</strong> ${material.type}
                </div>
                <div class="border rounded p-3 bg-light">
                    ${material.content}
                </div>
                ${material.attachment ? `
                <div class="mt-3">
                    <strong>Lampiran:</strong> ${material.attachment}
                </div>
                ` : ''}
            `;
            modal.show();
        }
    }

    editMaterial(id) {
        const materials = StorageManager.get('materials') || [];
        const material = materials.find(m => m.id === id);
        
        if (material) {
            document.getElementById('materialId').value = material.id;
            document.getElementById('materialSubject').value = material.subject || '';
            document.getElementById('topic').value = material.topic || '';
            document.getElementById('materialTitle').value = material.title || '';
            document.getElementById('materialContent').value = material.content || '';
            document.getElementById('materialType').value = material.type || 'text';
            document.getElementById('attachment').value = material.attachment || '';
            
            document.getElementById('materialModalTitle').textContent = 'Edit Materi';
            
            this.showModal('materialModal');
        }
    }

    deleteMaterial(id) {
        if (!confirm('Apakah Anda yakin ingin menghapus materi ini?')) {
            return;
        }
        
        let materials = StorageManager.get('materials') || [];
        materials = materials.filter(m => m.id !== id);
        StorageManager.set('materials', materials);
        
        Utils.showToast('Materi berhasil dihapus!', 'success');
        this.loadMaterials();
        this.updateStats();
    }

    // Students View
    loadStudents() {
        const students = StorageManager.get('students') || [];
        const tbody = document.getElementById('studentsTableBody');
        
        if (tbody) {
            if (students.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">Tidak ada data siswa</td></tr>';
                return;
            }
            
            tbody.innerHTML = students.map(student => `
                <tr>
                    <td>${student.nisn || '-'}</td>
                    <td>${student.name || '-'}</td>
                    <td>${student.kelas || '-'}</td>
                    <td>
                        <button class="btn btn-sm btn-info" onclick="teacherManager.viewStudent('${student.id}')">
                            <i class="bi bi-eye"></i> Lihat Detail
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    viewStudent(id) {
        const students = StorageManager.get('students') || [];
        const student = students.find(s => s.id === id);
        
        if (student) {
            const modal = new bootstrap.Modal(document.getElementById('studentViewModal'));
            document.getElementById('studentViewTitle').textContent = student.name;
            document.getElementById('studentViewContent').innerHTML = `
                <div class="mb-3">
                    <strong>NISN:</strong> ${student.nisn || '-'}
                </div>
                <div class="mb-3">
                    <strong>Kelas:</strong> ${student.kelas || '-'}
                </div>
                <div class="mb-3">
                    <strong>Username:</strong> ${student.username || '-'}
                </div>
                ${student.email ? `
                <div class="mb-3">
                    <strong>Email:</strong> ${student.email}
                </div>
                ` : ''}
                ${student.phone ? `
                <div class="mb-3">
                    <strong>Telepon:</strong> ${student.phone}
                </div>
                ` : ''}
            `;
            modal.show();
        }
    }

    // Utility Methods
    showModal(modalId) {
        const modalElement = document.getElementById(modalId);
        if (modalElement) {
            const modal = new bootstrap.Modal(modalElement);
            modal.show();
        }
    }

    closeModal(modalId) {
        const modalElement = document.getElementById(modalId);
        if (modalElement) {
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
            }
        }
    }

    // Delegate quiz methods to TeacherQuizManager
    loadQuizzes() {
        if (window.teacherQuizManager) {
            window.teacherQuizManager.loadQuizzes();
        }
    }
}

// Initialize teacher manager when DOM is loaded
let teacherManager;

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing Teacher Dashboard...');
    try {
        teacherManager = new TeacherManager();
        console.log('✅ Teacher Dashboard initialized successfully');
    } catch (error) {
        console.error('❌ Failed to initialize Teacher Dashboard:', error);
        Utils.showToast('Gagal memuat dashboard guru', 'danger');
    }
});