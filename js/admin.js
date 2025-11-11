// Admin Dashboard Functionality - FINAL VERSION WITH FULL MONITORING

class AdminManager {
    constructor() {
        console.log('🔄 Initializing Admin Manager...');
        
        // Check authentication first
        this.currentUser = this.checkAuthentication();
        if (!this.currentUser) return;
        
        this.initializeDashboard();
        this.loadData();
        this.initEventListeners();
    }

    checkAuthentication() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        
        if (!currentUser || currentUser.role !== 'admin') {
            console.log('❌ Unauthorized access, redirecting to login...');
            setTimeout(() => {
                window.location.replace('login.html');
            }, 100);
            return null;
        }
        
        console.log('✅ Admin authenticated:', currentUser.name);
        return currentUser;
    }

    initializeDashboard() {
        console.log('🔄 Initializing admin dashboard...');
        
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
        const adminNameElement = document.getElementById('adminName');
        if (adminNameElement) {
            adminNameElement.textContent = this.currentUser.name;
        }
    }

    loadDropdownData() {
        this.loadClassOptions();
        this.loadSubjectOptions();
    }

    loadClassOptions() {
        const classes = JSON.parse(localStorage.getItem('classes') || '[]');
        const kelasSelect = document.getElementById('kelas');
        
        if (kelasSelect) {
            kelasSelect.innerHTML = '<option value="">Pilih Kelas</option>' +
                classes.map(cls => `<option value="${cls}">${cls}</option>`).join('');
        }
    }

    loadSubjectOptions() {
        const subjects = JSON.parse(localStorage.getItem('subjects') || '[]');
        const subjectSelect = document.getElementById('subject');
        
        if (subjectSelect) {
            subjectSelect.innerHTML = '<option value="">Pilih Mata Pelajaran</option>' +
                subjects.map(sub => `<option value="${sub}">${sub}</option>`).join('');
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
        
        // Modal events
        this.initModalEvents();
    }

    logout() {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }

    initSaveButtons() {
        // Student form
        const saveStudentBtn = document.getElementById('saveStudentBtn');
        if (saveStudentBtn) {
            saveStudentBtn.addEventListener('click', () => this.saveStudent());
        }

        // Teacher form
        const saveTeacherBtn = document.getElementById('saveTeacherBtn');
        if (saveTeacherBtn) {
            saveTeacherBtn.addEventListener('click', () => this.saveTeacher());
        }

        // Class form
        const saveClassBtn = document.getElementById('saveClassBtn');
        if (saveClassBtn) {
            saveClassBtn.addEventListener('click', () => this.saveClass());
        }

        // Subject form
        const saveSubjectBtn = document.getElementById('saveSubjectBtn');
        if (saveSubjectBtn) {
            saveSubjectBtn.addEventListener('click', () => this.saveSubject());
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

    initModalEvents() {
        // Reset forms when modal is hidden
        const modals = ['studentModal', 'teacherModal', 'classModal', 'subjectModal'];
        modals.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.addEventListener('hidden.bs.modal', () => {
                    this.resetForm(modalId);
                });
            }
        });
    }

    resetForm(modalId) {
        const form = document.querySelector(`#${modalId} form`);
        if (form) {
            form.reset();
            // Clear hidden ID fields
            const idField = form.querySelector('input[type="hidden"]');
            if (idField) idField.value = '';
            
            // Reset modal title
            const title = document.querySelector(`#${modalId} .modal-title`);
            if (title && modalId === 'studentModal') {
                title.textContent = 'Tambah Siswa';
            }
            if (title && modalId === 'teacherModal') {
                title.textContent = 'Tambah Guru';
            }
        }
    }

    handleTabChange(tabId) {
        console.log('🔄 Switching to tab:', tabId);
        
        switch(tabId) {
            case '#dashboard':
                this.loadDashboard();
                break;
            case '#students':
                this.loadStudents();
                break;
            case '#teachers':
                this.loadTeachers();
                break;
            case '#classes':
                this.loadClasses();
                break;
            case '#subjects':
                this.loadSubjects();
                break;
            case '#materials':
                this.loadMaterialsOverview();
                break;
            case '#quizzes':
                this.loadQuizzesOverview();
                break;
            case '#reports':
                this.loadReports();
                break;
        }
    }

    loadData() {
        this.updateStats();
    }

    updateStats() {
        const students = JSON.parse(localStorage.getItem('students') || '[]');
        const teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
        const classes = JSON.parse(localStorage.getItem('classes') || '[]');
        const subjects = JSON.parse(localStorage.getItem('subjects') || '[]');
        const materials = JSON.parse(localStorage.getItem('school_materials') || '[]');
        const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        const quizResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');

        this.updateElementText('totalStudents', students.length);
        this.updateElementText('totalTeachers', teachers.length);
        this.updateElementText('totalClasses', classes.length);
        this.updateElementText('totalSubjects', subjects.length);
        this.updateElementText('totalMaterials', materials.length);
        this.updateElementText('totalQuizzes', quizzes.length);
        this.updateElementText('totalAttempts', quizResults.length);
        this.updateElementText('averageScore', this.calculateAverageScore(quizResults) + '%');
    }

    updateElementText(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value;
        }
    }

    // Dashboard Tab
    loadDashboard() {
        console.log('📊 Loading dashboard data...');
        this.updateStats();
    }

    // Students Management
    loadStudents() {
        console.log('🔄 Loading students data...');
        
        const students = JSON.parse(localStorage.getItem('students') || '[]');
        const tbody = document.getElementById('studentsTableBody');
        
        if (!tbody) {
            console.log('❌ Students table body not found');
            return;
        }
        
        if (students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Tidak ada data siswa</td></tr>';
            return;
        }
        
        tbody.innerHTML = students.map(student => `
            <tr>
                <td>${student.nisn || '-'}</td>
                <td>${student.name || '-'}</td>
                <td>${student.kelas || '-'}</td>
                <td>${student.username || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-warning me-1" onclick="adminManager.editStudent('${student.id}')">
                        <i class="bi bi-pencil"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="adminManager.deleteStudent('${student.id}')">
                        <i class="bi bi-trash"></i> Hapus
                    </button>
                </td>
            </tr>
        `).join('');
        
        console.log('✅ Students data loaded:', students.length);
    }

    saveStudent() {
        const studentId = document.getElementById('studentId').value;
        const isEdit = !!studentId;
        
        const studentData = {
            nisn: document.getElementById('nisn').value,
            name: document.getElementById('name').value,
            kelas: document.getElementById('kelas').value,
            username: document.getElementById('username').value
        };

        // Validation
        if (!studentData.nisn || !studentData.name || !studentData.kelas || !studentData.username) {
            this.showToast('Harap lengkapi semua field yang wajib!', 'warning');
            return;
        }

        let students = JSON.parse(localStorage.getItem('students') || '[]');
        
        if (isEdit) {
            // Edit existing student
            const index = students.findIndex(s => s.id === studentId);
            if (index !== -1) {
                students[index] = { ...students[index], ...studentData };
                this.showToast('Data siswa berhasil diperbarui!', 'success');
            }
        } else {
            // Add new student
            const newStudent = {
                id: this.generateId(),
                ...studentData
            };
            students.push(newStudent);
            
            // Also add to users
            this.addStudentToUsers(newStudent);
            
            this.showToast('Siswa berhasil ditambahkan!', 'success');
        }
        
        localStorage.setItem('students', JSON.stringify(students));
        this.loadStudents();
        this.updateStats();
        
        // Close modal
        this.closeModal('studentModal');
    }

    addStudentToUsers(student) {
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        users[student.username] = {
            username: student.username,
            password: 'siswa123', // Default password
            role: 'siswa',
            name: student.name,
            nisn: student.nisn,
            kelas: student.kelas
        };
        localStorage.setItem('users', JSON.stringify(users));
    }

    editStudent(id) {
        const students = JSON.parse(localStorage.getItem('students') || '[]');
        const student = students.find(s => s.id === id);
        
        if (student) {
            document.getElementById('studentId').value = student.id;
            document.getElementById('nisn').value = student.nisn || '';
            document.getElementById('name').value = student.name || '';
            document.getElementById('kelas').value = student.kelas || '';
            document.getElementById('username').value = student.username || '';
            
            document.getElementById('studentModalTitle').textContent = 'Edit Siswa';
            
            this.showModal('studentModal');
        }
    }

    deleteStudent(id) {
        if (!confirm('Apakah Anda yakin ingin menghapus siswa ini?')) {
            return;
        }
        
        let students = JSON.parse(localStorage.getItem('students') || '[]');
        const studentIndex = students.findIndex(s => s.id === id);
        
        if (studentIndex !== -1) {
            const student = students[studentIndex];
            
            // Remove from users
            this.removeStudentFromUsers(student.username);
            
            // Remove from students
            students.splice(studentIndex, 1);
            localStorage.setItem('students', JSON.stringify(students));
            
            this.showToast('Siswa berhasil dihapus!', 'success');
            this.loadStudents();
            this.updateStats();
        }
    }

    removeStudentFromUsers(username) {
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        delete users[username];
        localStorage.setItem('users', JSON.stringify(users));
    }

    // Teachers Management
    loadTeachers() {
        const teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
        const tbody = document.getElementById('teachersTableBody');
        
        if (tbody) {
            if (teachers.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Tidak ada data guru</td></tr>';
                return;
            }
            
            tbody.innerHTML = teachers.map(teacher => `
                <tr>
                    <td>${teacher.nip || '-'}</td>
                    <td>${teacher.name || '-'}</td>
                    <td>${teacher.subject || '-'}</td>
                    <td>${teacher.username || '-'}</td>
                    <td>
                        <button class="btn btn-sm btn-warning me-1" onclick="adminManager.editTeacher('${teacher.id}')">
                            <i class="bi bi-pencil"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="adminManager.deleteTeacher('${teacher.id}')">
                            <i class="bi bi-trash"></i> Hapus
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    saveTeacher() {
        const teacherId = document.getElementById('teacherId').value;
        const isEdit = !!teacherId;
        
        const teacherData = {
            nip: document.getElementById('nip').value,
            name: document.getElementById('teacherName').value,
            subject: document.getElementById('subject').value,
            username: document.getElementById('teacherUsername').value
        };

        // Validation
        if (!teacherData.nip || !teacherData.name || !teacherData.subject || !teacherData.username) {
            this.showToast('Harap lengkapi semua field yang wajib!', 'warning');
            return;
        }

        let teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
        
        if (isEdit) {
            // Edit existing teacher
            const index = teachers.findIndex(t => t.id === teacherId);
            if (index !== -1) {
                teachers[index] = { ...teachers[index], ...teacherData };
                this.showToast('Data guru berhasil diperbarui!', 'success');
            }
        } else {
            // Add new teacher
            const newTeacher = {
                id: this.generateId(),
                ...teacherData
            };
            teachers.push(newTeacher);
            
            // Also add to users
            this.addTeacherToUsers(newTeacher);
            
            this.showToast('Guru berhasil ditambahkan!', 'success');
        }
        
        localStorage.setItem('teachers', JSON.stringify(teachers));
        this.loadTeachers();
        this.updateStats();
        
        // Close modal
        this.closeModal('teacherModal');
    }

    addTeacherToUsers(teacher) {
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        users[teacher.username] = {
            username: teacher.username,
            password: 'guru123', // Default password
            role: 'guru',
            name: teacher.name,
            subject: teacher.subject
        };
        localStorage.setItem('users', JSON.stringify(users));
    }

    editTeacher(id) {
        const teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
        const teacher = teachers.find(t => t.id === id);
        
        if (teacher) {
            document.getElementById('teacherId').value = teacher.id;
            document.getElementById('nip').value = teacher.nip || '';
            document.getElementById('teacherName').value = teacher.name || '';
            document.getElementById('subject').value = teacher.subject || '';
            document.getElementById('teacherUsername').value = teacher.username || '';
            
            document.getElementById('teacherModalTitle').textContent = 'Edit Guru';
            
            this.showModal('teacherModal');
        }
    }

    deleteTeacher(id) {
        if (!confirm('Apakah Anda yakin ingin menghapus guru ini?')) {
            return;
        }
        
        let teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
        const teacherIndex = teachers.findIndex(t => t.id === id);
        
        if (teacherIndex !== -1) {
            const teacher = teachers[teacherIndex];
            
            // Remove from users
            this.removeTeacherFromUsers(teacher.username);
            
            // Remove from teachers
            teachers.splice(teacherIndex, 1);
            localStorage.setItem('teachers', JSON.stringify(teachers));
            
            this.showToast('Guru berhasil dihapus!', 'success');
            this.loadTeachers();
            this.updateStats();
        }
    }

    removeTeacherFromUsers(username) {
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        delete users[username];
        localStorage.setItem('users', JSON.stringify(users));
    }

    // Classes Management
    loadClasses() {
        const classes = JSON.parse(localStorage.getItem('classes') || '[]');
        const container = document.getElementById('classesList');
        
        if (container) {
            if (classes.length === 0) {
                container.innerHTML = '<div class="col-12 text-center text-muted">Tidak ada data kelas</div>';
                return;
            }
            
            container.innerHTML = classes.map(className => `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${className}</h5>
                            <div class="mt-auto">
                                <button class="btn btn-sm btn-danger w-100" onclick="adminManager.deleteClass('${className}')">
                                    <i class="bi bi-trash"></i> Hapus Kelas
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    saveClass() {
        const className = document.getElementById('className').value.trim();
        
        if (!className) {
            this.showToast('Nama kelas tidak boleh kosong!', 'warning');
            return;
        }
        
        const classes = JSON.parse(localStorage.getItem('classes') || '[]');
        
        if (classes.includes(className)) {
            this.showToast('Kelas sudah ada!', 'warning');
            return;
        }
        
        classes.push(className);
        localStorage.setItem('classes', JSON.stringify(classes));
        
        this.showToast('Kelas berhasil ditambahkan!', 'success');
        this.loadClasses();
        this.updateStats();
        
        // Close modal
        this.closeModal('classModal');
    }

    deleteClass(className) {
        if (!confirm(`Apakah Anda yakin ingin menghapus kelas ${className}?`)) {
            return;
        }
        
        let classes = JSON.parse(localStorage.getItem('classes') || '[]');
        classes = classes.filter(c => c !== className);
        localStorage.setItem('classes', JSON.stringify(classes));
        
        this.showToast('Kelas berhasil dihapus!', 'success');
        this.loadClasses();
        this.updateStats();
    }

    // Subjects Management
    loadSubjects() {
        const subjects = JSON.parse(localStorage.getItem('subjects') || '[]');
        const container = document.getElementById('subjectsList');
        
        if (container) {
            if (subjects.length === 0) {
                container.innerHTML = '<div class="col-12 text-center text-muted">Tidak ada data mata pelajaran</div>';
                return;
            }
            
            container.innerHTML = subjects.map(subject => `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${subject}</h5>
                            <div class="mt-auto">
                                <button class="btn btn-sm btn-danger w-100" onclick="adminManager.deleteSubject('${subject}')">
                                    <i class="bi bi-trash"></i> Hapus Mapel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    saveSubject() {
        const subjectName = document.getElementById('subjectName').value.trim();
        
        if (!subjectName) {
            this.showToast('Nama mata pelajaran tidak boleh kosong!', 'warning');
            return;
        }
        
        const subjects = JSON.parse(localStorage.getItem('subjects') || '[]');
        
        if (subjects.includes(subjectName)) {
            this.showToast('Mata pelajaran sudah ada!', 'warning');
            return;
        }
        
        subjects.push(subjectName);
        localStorage.setItem('subjects', JSON.stringify(subjects));
        
        this.showToast('Mata pelajaran berhasil ditambahkan!', 'success');
        this.loadSubjects();
        this.updateStats();
        
        // Close modal
        this.closeModal('subjectModal');
    }

    deleteSubject(subjectName) {
        if (!confirm(`Apakah Anda yakin ingin menghapus mata pelajaran ${subjectName}?`)) {
            return;
        }
        
        let subjects = JSON.parse(localStorage.getItem('subjects') || '[]');
        subjects = subjects.filter(s => s !== subjectName);
        localStorage.setItem('subjects', JSON.stringify(subjects));
        
        this.showToast('Mata pelajaran berhasil dihapus!', 'success');
        this.loadSubjects();
        this.updateStats();
    }

    // ==================== FITUR BARU: MONITORING LENGKAP ====================

    // 1. Monitoring Materi dari Guru
    loadMaterialsOverview() {
        const materials = JSON.parse(localStorage.getItem('school_materials') || '[]');
        const container = document.getElementById('materialsOverview');
        
        if (container) {
            // Update count
            document.getElementById('materialsCount').textContent = materials.length;
            
            if (materials.length === 0) {
                container.innerHTML = `
                    <div class="text-center text-muted py-4">
                        <i class="bi bi-file-earmark-text display-4 d-block mb-2"></i>
                        Belum ada materi yang diunggah
                    </div>
                `;
                return;
            }
            
            // Urutkan berdasarkan tanggal terbaru
            const sortedMaterials = materials.sort((a, b) => 
                new Date(b.createdAt) - new Date(a.createdAt)
            );
            
            container.innerHTML = sortedMaterials.map(material => `
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <div class="flex-grow-1">
                                <h6 class="card-title mb-1">${this.escapeHtml(material.title)}</h6>
                                <p class="card-text small text-muted mb-1">
                                    <span class="badge bg-primary">${this.escapeHtml(material.subject)}</span>
                                    <span class="badge bg-secondary">${this.escapeHtml(material.topic)}</span>
                                    <span class="badge bg-info">${this.escapeHtml(material.class)}</span>
                                </p>
                                <p class="card-text small text-muted mb-0">
                                    <i class="bi bi-person"></i> Oleh: ${this.getTeacherName(material.teacher)}
                                    <i class="bi bi-clock ms-2"></i> ${this.formatDate(material.createdAt)}
                                </p>
                            </div>
                            <div class="btn-group btn-group-sm">
                                <button class="btn btn-outline-info" onclick="adminManager.viewMaterial('${material.id}')">
                                    <i class="bi bi-eye"></i>
                                </button>
                                <button class="btn btn-outline-danger" onclick="adminManager.deleteMaterial('${material.id}')">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    // 2. Monitoring Kuis dari Guru
    loadQuizzesOverview() {
        const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        const container = document.getElementById('quizzesOverview');
        
        if (container) {
            // Update count
            document.getElementById('quizzesCount').textContent = quizzes.length;
            
            if (quizzes.length === 0) {
                container.innerHTML = `
                    <div class="text-center text-muted py-4">
                        <i class="bi bi-question-circle display-4 d-block mb-2"></i>
                        Belum ada kuis yang dibuat
                    </div>
                `;
                return;
            }
            
            // Urutkan berdasarkan tanggal terbaru
            const sortedQuizzes = quizzes.sort((a, b) => 
                new Date(b.createdAt) - new Date(a.createdAt)
            );
            
            container.innerHTML = sortedQuizzes.map(quiz => `
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <div class="flex-grow-1">
                                <h6 class="card-title mb-1">${this.escapeHtml(quiz.title)}</h6>
                                <p class="card-text small text-muted mb-1">
                                    <span class="badge bg-primary">${this.escapeHtml(quiz.subject)}</span>
                                    <span class="badge bg-success">${quiz.questions?.length || 0} soal</span>
                                    ${this.getQuizTypeBadges(quiz.questions)}
                                </p>
                                <p class="card-text small text-muted mb-0">
                                    <i class="bi bi-person"></i> Oleh: ${this.getTeacherName(quiz.teacher)}
                                    <i class="bi bi-clock ms-2"></i> ${this.formatDate(quiz.createdAt)}
                                </p>
                                ${quiz.description ? `
                                    <p class="card-text small mt-1">${this.escapeHtml(quiz.description)}</p>
                                ` : ''}
                            </div>
                            <div class="btn-group btn-group-sm">
                                <button class="btn btn-outline-info" onclick="adminManager.viewQuiz('${quiz.id}')">
                                    <i class="bi bi-eye"></i>
                                </button>
                                <button class="btn btn-outline-danger" onclick="adminManager.deleteQuiz('${quiz.id}')">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    // 3. Monitoring Hasil Kuis Siswa
    loadReports() {
        const quizResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
        const students = JSON.parse(localStorage.getItem('students') || '[]');
        const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        
        const container = document.getElementById('reportsContent');
        
        if (container) {
            if (quizResults.length === 0) {
                container.innerHTML = `
                    <div class="text-center text-muted py-4">
                        <i class="bi bi-graph-up display-4 d-block mb-2"></i>
                        Belum ada hasil kuis yang tercatat
                    </div>
                `;
                return;
            }
            
            // Urutkan berdasarkan tanggal terbaru
            const sortedResults = quizResults.sort((a, b) => 
                new Date(b.completedAt) - new Date(a.completedAt)
            );
            
            container.innerHTML = `
                <div class="row mb-4">
                    <div class="col-md-3">
                        <div class="card bg-primary text-white">
                            <div class="card-body text-center">
                                <h4>${quizResults.length}</h4>
                                <p>Total Attempt</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="card bg-success text-white">
                            <div class="card-body text-center">
                                <h4>${this.calculateAverageScore(quizResults)}%</h4>
                                <p>Rata-rata Nilai</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="card bg-info text-white">
                            <div class="card-body text-center">
                                <h4>${this.getUniqueStudents(quizResults).length}</h4>
                                <p>Siswa Aktif</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="card bg-warning text-white">
                            <div class="card-body text-center">
                                <h4>${this.getUniqueQuizzes(quizResults).length}</h4>
                                <p>Kuis Dikerjakan</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="card">
                    <div class="card-header">
                        <h5 class="card-title mb-0">Detail Hasil Kuis</h5>
                    </div>
                    <div class="card-body">
                        <div class="table-responsive">
                            <table class="table table-striped">
                                <thead>
                                    <tr>
                                        <th>Siswa</th>
                                        <th>Kelas</th>
                                        <th>Kuis</th>
                                        <th>Mata Pelajaran</th>
                                        <th>Nilai</th>
                                        <th>Status</th>
                                        <th>Tanggal</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${sortedResults.map(result => `
                                        <tr>
                                            <td>${this.getStudentName(result.studentId)}</td>
                                            <td>${this.getStudentClass(result.studentId)}</td>
                                            <td>${this.getQuizTitle(result.quizId)}</td>
                                            <td>${this.getQuizSubject(result.quizId)}</td>
                                            <td>
                                                <strong class="${result.score >= 70 ? 'text-success' : 'text-danger'}">
                                                    ${result.score}%
                                                </strong>
                                            </td>
                                            <td>
                                                <span class="badge ${result.score >= 70 ? 'bg-success' : 'bg-danger'}">
                                                    ${result.score >= 70 ? 'Lulus' : 'Tidak Lulus'}
                                                </span>
                                            </td>
                                            <td>${this.formatDate(result.completedAt)}</td>
                                            <td>
                                                <button class="btn btn-sm btn-outline-info" 
                                                        onclick="adminManager.viewQuizResult('${result.id}')">
                                                    <i class="bi bi-eye"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    // ==================== METHOD VIEW DETAIL ====================

    viewMaterial(materialId) {
        const materials = JSON.parse(localStorage.getItem('school_materials') || '[]');
        const material = materials.find(m => m.id === materialId);
        
        if (!material) {
            this.showToast('Materi tidak ditemukan', 'warning');
            return;
        }

        const modalContent = `
            <div class="modal-header">
                <h5 class="modal-title">Detail Materi</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <h6>${this.escapeHtml(material.title)}</h6>
                <div class="row mb-3">
                    <div class="col-md-6">
                        <strong>Mata Pelajaran:</strong> ${this.escapeHtml(material.subject)}
                    </div>
                    <div class="col-md-6">
                        <strong>Topik:</strong> ${this.escapeHtml(material.topic)}
                    </div>
                </div>
                <div class="row mb-3">
                    <div class="col-md-6">
                        <strong>Kelas:</strong> ${this.escapeHtml(material.class)}
                    </div>
                    <div class="col-md-6">
                        <strong>Guru:</strong> ${this.getTeacherName(material.teacher)}
                    </div>
                </div>
                <div class="mb-3">
                    <strong>Konten:</strong>
                    <div class="border p-3 mt-2 bg-light">
                        ${material.content || 'Tidak ada konten'}
                    </div>
                </div>
                ${material.attachment ? `
                    <div class="mb-3">
                        <strong>Lampiran:</strong>
                        <div class="mt-1">
                            <a href="${material.attachment}" target="_blank" class="btn btn-sm btn-outline-primary">
                                <i class="bi bi-download"></i> Download File
                            </a>
                        </div>
                    </div>
                ` : ''}
                <div class="text-muted small">
                    <i class="bi bi-clock"></i> Dibuat: ${this.formatDate(material.createdAt)}
                    ${material.updatedAt ? `<br><i class="bi bi-arrow-clockwise"></i> Diupdate: ${this.formatDate(material.updatedAt)}` : ''}
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
            </div>
        `;

        this.showCustomModal(modalContent);
    }

    viewQuiz(quizId) {
        const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        const quiz = quizzes.find(q => q.id === quizId);
        
        if (!quiz) {
            this.showToast('Kuis tidak ditemukan', 'warning');
            return;
        }

        const modalContent = `
            <div class="modal-header">
                <h5 class="modal-title">Detail Kuis</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <h6>${this.escapeHtml(quiz.title)}</h6>
                <div class="row mb-3">
                    <div class="col-md-6">
                        <strong>Mata Pelajaran:</strong> ${this.escapeHtml(quiz.subject)}
                    </div>
                    <div class="col-md-6">
                        <strong>Jumlah Soal:</strong> ${quiz.questions?.length || 0}
                    </div>
                </div>
                ${quiz.description ? `
                    <div class="mb-3">
                        <strong>Deskripsi:</strong>
                        <p>${this.escapeHtml(quiz.description)}</p>
                    </div>
                ` : ''}
                <div class="mb-3">
                    <strong>Dibuat oleh:</strong> ${this.getTeacherName(quiz.teacher)}
                </div>
                
                <hr>
                <h6>Daftar Soal:</h6>
                <div class="questions-list" style="max-height: 400px; overflow-y: auto;">
                    ${quiz.questions?.map((q, index) => `
                        <div class="card mb-2">
                            <div class="card-body py-2">
                                <div class="d-flex justify-content-between align-items-start">
                                    <h6 class="mb-1">Soal ${index + 1}</h6>
                                    <span class="badge ${this.getQuestionTypeBadgeClass(q.type)}">
                                        ${this.getQuestionTypeLabel(q.type)}
                                    </span>
                                </div>
                                <p class="mb-1 small">${this.escapeHtml(q.text)}</p>
                                ${q.options ? `
                                    <div class="mt-1">
                                        <strong class="small">Pilihan:</strong>
                                        <ul class="small mb-1">
                                            ${q.options.map((opt, optIndex) => `
                                                <li class="${this.isCorrectAnswer(q, optIndex) ? 'text-success fw-bold' : ''}">
                                                    ${this.escapeHtml(opt)}
                                                    ${this.isCorrectAnswer(q, optIndex) ? ' ✓' : ''}
                                                </li>
                                            `).join('')}
                                        </ul>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    `).join('') || '<p class="text-muted">Tidak ada soal</p>'}
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
            </div>
        `;

        this.showCustomModal(modalContent);
    }

    viewQuizResult(resultId) {
        const results = JSON.parse(localStorage.getItem('quiz_results') || '[]');
        const result = results.find(r => r.id === resultId);
        
        if (!result) {
            this.showToast('Hasil kuis tidak ditemukan', 'warning');
            return;
        }

        const modalContent = `
            <div class="modal-header">
                <h5 class="modal-title">Detail Hasil Kuis</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <strong>Siswa:</strong> ${this.getStudentName(result.studentId)}
                    </div>
                    <div class="col-md-6">
                        <strong>Kelas:</strong> ${this.getStudentClass(result.studentId)}
                    </div>
                </div>
                <div class="row mb-3">
                    <div class="col-md-6">
                        <strong>Kuis:</strong> ${this.getQuizTitle(result.quizId)}
                    </div>
                    <div class="col-md-6">
                        <strong>Mata Pelajaran:</strong> ${this.getQuizSubject(result.quizId)}
                    </div>
                </div>
                <div class="row mb-3">
                    <div class="col-md-6">
                        <strong>Nilai:</strong> 
                        <span class="badge ${result.score >= 70 ? 'bg-success' : 'bg-danger'} fs-6">
                            ${result.score}%
                        </span>
                    </div>
                    <div class="col-md-6">
                        <strong>Status:</strong> 
                        <span class="${result.score >= 70 ? 'text-success' : 'text-danger'} fw-bold">
                            ${result.score >= 70 ? 'LULUS' : 'TIDAK LULUS'}
                        </span>
                    </div>
                </div>
                <div class="row mb-3">
                    <div class="col-md-6">
                        <strong>Benar:</strong> ${result.correctAnswers || 0}
                    </div>
                    <div class="col-md-6">
                        <strong>Salah:</strong> ${result.wrongAnswers || 0}
                    </div>
                </div>
                <div class="mb-3">
                    <strong>Waktu Pengerjaan:</strong> ${result.timeSpent || 'Tidak tercatat'}
                </div>
                <div class="text-muted small">
                    <i class="bi bi-clock"></i> Selesai: ${this.formatDate(result.completedAt)}
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
            </div>
        `;

        this.showCustomModal(modalContent);
    }

    // ==================== METHOD UTILITY BARU ====================

    getQuizTypeBadges(questions) {
        if (!questions || questions.length === 0) return '';
        
        const typeCount = {
            single: 0,
            multiple: 0,
            truefalse: 0
        };
        
        questions.forEach(q => {
            if (typeCount.hasOwnProperty(q.type)) {
                typeCount[q.type]++;
            }
        });
        
        const badges = [];
        if (typeCount.single > 0) badges.push(`<span class="badge bg-success ms-1">${typeCount.single} PG</span>`);
        if (typeCount.multiple > 0) badges.push(`<span class="badge bg-warning ms-1">${typeCount.multiple} PGK</span>`);
        if (typeCount.truefalse > 0) badges.push(`<span class="badge bg-info ms-1">${typeCount.truefalse} B/S</span>`);
        
        return badges.join('');
    }

    getQuestionTypeBadgeClass(type) {
        switch(type) {
            case 'single': return 'bg-success';
            case 'multiple': return 'bg-warning';
            case 'truefalse': return 'bg-info';
            default: return 'bg-secondary';
        }
    }

    getQuestionTypeLabel(type) {
        switch(type) {
            case 'single': return 'Pilihan Ganda';
            case 'multiple': return 'Pilihan Ganda Kompleks';
            case 'truefalse': return 'Benar/Salah';
            default: return type;
        }
    }

    isCorrectAnswer(question, optionIndex) {
        if (question.type === 'multiple') {
            return question.correctAnswer && question.correctAnswer.includes(optionIndex);
        } else {
            return question.correctAnswer === optionIndex;
        }
    }

    calculateAverageScore(results) {
        if (results.length === 0) return 0;
        const total = results.reduce((sum, result) => sum + result.score, 0);
        return Math.round(total / results.length);
    }

    getUniqueStudents(results) {
        const studentIds = results.map(result => result.studentId);
        return [...new Set(studentIds)];
    }

    getUniqueQuizzes(results) {
        const quizIds = results.map(result => result.quizId);
        return [...new Set(quizIds)];
    }

    getStudentName(studentId) {
        const students = JSON.parse(localStorage.getItem('students') || '[]');
        const student = students.find(s => s.id === studentId);
        return student ? student.name : 'Unknown Student';
    }

    getStudentClass(studentId) {
        const students = JSON.parse(localStorage.getItem('students') || '[]');
        const student = students.find(s => s.id === studentId);
        return student ? student.kelas : '-';
    }

    getQuizTitle(quizId) {
        const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        const quiz = quizzes.find(q => q.id === quizId);
        return quiz ? quiz.title : 'Unknown Quiz';
    }

    getQuizSubject(quizId) {
        const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        const quiz = quizzes.find(q => q.id === quizId);
        return quiz ? quiz.subject : '-';
    }

    getTeacherName(username) {
        const teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
        const teacher = teachers.find(t => t.username === username);
        return teacher ? teacher.name : username;
    }

    showCustomModal(content) {
        // Create modal element
        const modalDiv = document.createElement('div');
        modalDiv.className = 'modal fade';
        modalDiv.innerHTML = `
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    ${content}
                </div>
            </div>
        `;
        
        document.body.appendChild(modalDiv);
        const modal = new bootstrap.Modal(modalDiv);
        modal.show();
        
        // Remove modal from DOM after hidden
        modalDiv.addEventListener('hidden.bs.modal', () => {
            document.body.removeChild(modalDiv);
        });
    }

    // ==================== METHOD DELETE ====================

    deleteMaterial(materialId) {
        if (!confirm('Apakah Anda yakin ingin menghapus materi ini?')) {
            return;
        }

        let materials = JSON.parse(localStorage.getItem('school_materials') || '[]');
        materials = materials.filter(m => m.id !== materialId);
        
        localStorage.setItem('school_materials', JSON.stringify(materials));
        localStorage.setItem('materials', JSON.stringify(materials));
        
        this.showToast('Materi berhasil dihapus!', 'success');
        this.loadMaterialsOverview();
        this.updateStats();
    }

    deleteQuiz(quizId) {
        if (!confirm('Apakah Anda yakin ingin menghapus kuis ini?')) {
            return;
        }

        let quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        quizzes = quizzes.filter(q => q.id !== quizId);
        
        localStorage.setItem('school_quizzes', JSON.stringify(quizzes));
        localStorage.setItem('quizzes', JSON.stringify(quizzes));
        
        this.showToast('Kuis berhasil dihapus!', 'success');
        this.loadQuizzesOverview();
        this.updateStats();
    }

    // ==================== UTILITY METHODS ====================

    generateId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    formatDate(dateString) {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return '-';
        }
    }

    escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .toString()
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    showToast(message, type = 'info') {
        // Simple alert replacement
        alert(`${type === 'success' ? '✅' : type === 'warning' ? '⚠️' : type === 'danger' ? '❌' : 'ℹ️'} ${message}`);
    }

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
}

// Initialize admin manager when DOM is loaded
let adminManager;

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing Enhanced Admin Dashboard...');
    try {
        adminManager = new AdminManager();
        console.log('✅ Enhanced Admin Dashboard initialized successfully');
    } catch (error) {
        console.error('❌ Failed to initialize Admin Dashboard:', error);
        alert('❌ Gagal memuat dashboard admin');
    }
});