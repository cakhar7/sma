// Teacher Quiz Management - FINAL VERSION WITH WORKING STUDENT RESULTS
class TeacherQuizManager {
    constructor() {
        console.log('🔄 Initializing Teacher Quiz Manager...');
        
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        if (!this.currentUser || this.currentUser.role !== 'guru') {
            console.log('❌ Unauthorized access for quiz manager');
            return;
        }
        
        this.addCustomStyles();
        this.initEventListeners();
        this.loadSubjects();
        this.loadQuizzes();
    }

    addCustomStyles() {
        if (!document.getElementById('quiz-custom-styles')) {
            const style = document.createElement('style');
            style.id = 'quiz-custom-styles';
            style.textContent = `
                .bg-purple {
                    background-color: #6f42c1 !important;
                }
                .bg-orange {
                    background-color: #fd7e14 !important;
                }
                .explanation-container {
                    border-left: 4px solid #6f42c1;
                    padding-left: 1rem;
                    margin-top: 1rem;
                    background-color: #f8f9fa;
                    border-radius: 0 0.375rem 0.375rem 0;
                }
                .correct-explanation-keywords {
                    border-left: 3px solid #6f42c1;
                }
                .explanation-example {
                    border-left: 3px solid #17a2b8;
                }
                .timer-badge {
                    font-size: 0.9rem;
                    padding: 0.5rem 1rem;
                }
                .option-count-badge {
                    font-size: 0.8rem;
                    margin-left: 0.5rem;
                }
                .time-setting {
                    border-left: 4px solid #0d6efd;
                    padding-left: 1rem;
                    background-color: #f8f9fa;
                    border-radius: 0.375rem;
                    padding: 1rem;
                }
                .schedule-setting {
                    border-left: 4px solid #198754;
                    padding-left: 1rem;
                    background-color: #f8f9fa;
                    border-radius: 0.375rem;
                    padding: 1rem;
                }
                .quiz-status-badge {
                    font-size: 0.75rem;
                }
                .results-stats-card {
                    transition: transform 0.2s;
                }
                .results-stats-card:hover {
                    transform: translateY(-2px);
                }
                .avatar-sm {
                    width: 32px;
                    height: 32px;
                    font-size: 0.8rem;
                    font-weight: bold;
                }
            `;
            document.head.appendChild(style);
        }
    }

    initEventListeners() {
        console.log('🔧 Initializing quiz event listeners...');
        
        const saveQuizBtn = document.getElementById('saveQuizBtn');
        if (saveQuizBtn) {
            saveQuizBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleQuizSubmit();
            });
        }

        const addQuestionBtn = document.getElementById('addQuestionBtn');
        if (addQuestionBtn) {
            addQuestionBtn.addEventListener('click', () => this.addQuestion());
        }

        // Event listener untuk waktu per soal
        const timePerQuestion = document.getElementById('timePerQuestion');
        if (timePerQuestion) {
            timePerQuestion.addEventListener('change', (e) => {
                this.updateTotalTime();
            });
        }

        // Event listener untuk jadwal kuis
        const quizScheduleEnabled = document.getElementById('quizScheduleEnabled');
        if (quizScheduleEnabled) {
            quizScheduleEnabled.addEventListener('change', (e) => {
                this.toggleScheduleFields(e.target.checked);
            });
        }

        // Event listener untuk perubahan waktu
        const quizStartTime = document.getElementById('quizStartTime');
        const quizEndTime = document.getElementById('quizEndTime');
        if (quizStartTime && quizEndTime) {
            quizStartTime.addEventListener('change', (e) => {
                this.updateScheduleInfo();
            });
            quizEndTime.addEventListener('change', (e) => {
                this.updateScheduleInfo();
            });
        }

        console.log('✅ Quiz event listeners initialized');
    }

    toggleScheduleFields(enabled) {
        const scheduleFields = document.getElementById('scheduleFields');
        const scheduleInfo = document.getElementById('scheduleInfo');
        const startTime = document.getElementById('quizStartTime');
        const endTime = document.getElementById('quizEndTime');
        
        if (scheduleFields && scheduleInfo && startTime && endTime) {
            if (enabled) {
                scheduleFields.style.display = 'block';
                startTime.disabled = false;
                endTime.disabled = false;
                
                // Set default waktu: mulai 1 menit dari sekarang, berakhir 1 jam kemudian
                const now = new Date();
                const oneMinuteLater = new Date(now.getTime() + 60 * 1000);
                const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
                
                startTime.value = this.formatDateTimeForInput(oneMinuteLater);
                endTime.value = this.formatDateTimeForInput(oneHourLater);
                
                this.updateScheduleInfo();
            } else {
                scheduleFields.style.display = 'none';
                startTime.disabled = true;
                endTime.disabled = true;
                startTime.value = '';
                endTime.value = '';
                
                // Update info
                scheduleInfo.innerHTML = `
                    <small>
                        <i class="bi bi-clock"></i> 
                        <strong>Status saat ini:</strong> Kuis akan selalu tersedia untuk dikerjakan kapan saja.
                    </small>
                `;
                scheduleInfo.className = 'alert alert-warning mt-2';
            }
        }
    }

    updateScheduleInfo() {
        const scheduleInfo = document.getElementById('scheduleInfo');
        const startTime = document.getElementById('quizStartTime');
        const endTime = document.getElementById('quizEndTime');
        
        if (scheduleInfo && startTime && endTime && startTime.value && endTime.value) {
            const start = new Date(startTime.value);
            const end = new Date(endTime.value);
            const now = new Date();
            
            let status = 'info';
            let message = '';
            
            if (end <= start) {
                status = 'danger';
                message = '<strong>Peringatan:</strong> Waktu berakhir harus setelah waktu mulai.';
            } else if (end <= now) {
                status = 'danger';
                message = '<strong>Peringatan:</strong> Waktu berakhir harus di masa depan.';
            } else if (start <= now) {
                status = 'warning';
                message = `<strong>Status:</strong> Kuis akan segera/sedang berlangsung.
                          <br>Mulai: ${this.formatDateTimeDisplay(startTime.value)}
                          <br>Berakhir: ${this.formatDateTimeDisplay(endTime.value)}`;
            } else {
                status = 'success';
                message = `<strong>Status:</strong> Kuis akan tersedia sesuai jadwal.
                          <br>Mulai: ${this.formatDateTimeDisplay(startTime.value)}
                          <br>Berakhir: ${this.formatDateTimeDisplay(endTime.value)}`;
            }
            
            scheduleInfo.innerHTML = `<small><i class="bi bi-clock"></i> ${message}</small>`;
            scheduleInfo.className = `alert alert-${status} mt-2`;
        }
    }

    formatDateTimeForInput(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}`;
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

    loadSubjects() {
        try {
            const quizSubjectSelect = document.getElementById('quizSubject');
            
            if (quizSubjectSelect) {
                quizSubjectSelect.innerHTML = '<option value="">Pilih Mata Pelajaran</option>';
                
                const teacherSubject = this.currentUser.subject || 'Matematika';
                
                const option = document.createElement('option');
                option.value = teacherSubject;
                option.textContent = teacherSubject;
                option.selected = true;
                quizSubjectSelect.appendChild(option);
                
                const otherSubjects = ['Bahasa Indonesia', 'IPA', 'IPS', 'Bahasa Inggris', 'PKN'];
                otherSubjects.forEach(subject => {
                    if (subject !== teacherSubject) {
                        const option = document.createElement('option');
                        option.value = subject;
                        option.textContent = subject;
                        quizSubjectSelect.appendChild(option);
                    }
                });
            }
        } catch (error) {
            console.error('❌ Error loading subjects:', error);
        }
    }

    showCreateQuizModal() {
        console.log('📝 Showing create quiz modal');
        this.resetQuizForm();
        const modal = new bootstrap.Modal(document.getElementById('createQuizModal'));
        modal.show();
    }

    hideCreateQuizModal() {
        const modal = bootstrap.Modal.getInstance(document.getElementById('createQuizModal'));
        if (modal) {
            modal.hide();
        }
    }

    resetQuizForm() {
        console.log('🔄 Resetting quiz form');
        const form = document.getElementById('quizForm');
        if (form) {
            form.reset();
        }
        
        const questionsContainer = document.getElementById('questionsContainer');
        if (questionsContainer) {
            questionsContainer.innerHTML = '';
        }
        
        const quizIdInput = document.getElementById('quizId');
        if (quizIdInput) {
            quizIdInput.value = '';
        }
        
        const modalTitle = document.getElementById('quizModalTitle');
        if (modalTitle) {
            modalTitle.textContent = 'Buat Kuis Baru';
        }
        
        // Reset timer settings
        const timePerQuestion = document.getElementById('timePerQuestion');
        if (timePerQuestion) {
            timePerQuestion.value = '0';
        }
        
        // Reset schedule settings
        const quizScheduleEnabled = document.getElementById('quizScheduleEnabled');
        if (quizScheduleEnabled) {
            quizScheduleEnabled.checked = false;
            this.toggleScheduleFields(false);
        }
        
        this.updateTotalTime();
        this.addQuestion();
    }

    addQuestion() {
        console.log('➕ Adding question');
        const questionsContainer = document.getElementById('questionsContainer');
        if (!questionsContainer) {
            console.error('❌ Questions container not found');
            return;
        }

        const questionCount = questionsContainer.children.length;
        const questionHtml = this.createQuestionHtml(questionCount);
        
        questionsContainer.insertAdjacentHTML('beforeend', questionHtml);
        this.updateTotalTime();
    }

    createQuestionHtml(index) {
        return `
            <div class="card question-card mb-3" data-index="${index}">
                <div class="card-header bg-light d-flex justify-content-between align-items-center">
                    <h6 class="mb-0">Soal ${index + 1}</h6>
                    <button type="button" class="btn btn-sm btn-danger" onclick="teacherQuizManager.removeQuestion(this)">
                        <i class="bi bi-trash"></i> Hapus
                    </button>
                </div>
                <div class="card-body">
                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label class="form-label">Tipe Soal *</label>
                            <select class="form-select question-type" name="questionType" onchange="teacherQuizManager.handleQuestionTypeChange(this, ${index})" required>
                                <option value="single">Pilihan Ganda</option>
                                <option value="multiple">Pilihan Ganda Kompleks</option>
                                <option value="truefalse">Benar/Salah</option>
                                <option value="explanation">Pilihan Ganda + Alasan</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Jumlah Pilihan Jawaban</label>
                            <select class="form-select option-count" name="optionCount" onchange="teacherQuizManager.handleOptionCountChange(this, ${index})">
                                <option value="4">4 Pilihan (A, B, C, D)</option>
                                <option value="5">5 Pilihan (A, B, C, D, E)</option>
                                <option value="6">6 Pilihan (A, B, C, D, E, F)</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label">Pertanyaan *</label>
                        <textarea class="form-control question-text" name="questionText" rows="3" 
                                  placeholder="Tulis pertanyaan di sini..." required></textarea>
                    </div>
                    
                    <div class="options-container" id="optionsContainer_${index}">
                        ${this.createOptions(index, 4)}
                    </div>
                    
                    <div class="correct-answers-container" id="correctAnswersContainer_${index}">
                        ${this.createSingleChoiceAnswers(index, 4)}
                    </div>

                    <div class="explanation-container" id="explanationContainer_${index}" style="display: none;">
                        ${this.createExplanationOptions(index)}
                    </div>
                </div>
            </div>
        `;
    }

    createOptions(index, optionCount) {
        const options = [];
        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        
        for (let i = 0; i < optionCount; i++) {
            options.push(`
                <div class="input-group mb-2">
                    <span class="input-group-text">${letters[i]}</span>
                    <input type="text" class="form-control option-input" 
                           placeholder="Teks pilihan ${letters[i]}" required>
                </div>
            `);
        }
        
        return `
            <div class="mb-3">
                <label class="form-label">Pilihan Jawaban * <span class="badge bg-secondary option-count-badge">${optionCount} pilihan</span></label>
                <div class="options-list">
                    ${options.join('')}
                </div>
            </div>
        `;
    }

    createMultipleChoiceOptions(index, optionCount) {
        const options = [];
        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        
        for (let i = 0; i < optionCount; i++) {
            options.push(`
                <div class="input-group mb-2">
                    <div class="input-group-text">
                        <input class="form-check-input mt-0 multiple-checkbox" type="checkbox" value="${i}">
                    </div>
                    <span class="input-group-text">${letters[i]}</span>
                    <input type="text" class="form-control option-input" 
                           placeholder="Teks pilihan ${letters[i]}" required>
                </div>
            `);
        }
        
        return `
            <div class="mb-3">
                <label class="form-label">Pilihan Jawaban * (Pilih satu atau lebih jawaban benar) <span class="badge bg-secondary option-count-badge">${optionCount} pilihan</span></label>
                <div class="options-list">
                    ${options.join('')}
                </div>
                <small class="text-muted">Centang semua jawaban yang benar</small>
            </div>
        `;
    }

    createTrueFalseOptions(index) {
        return `
            <div class="mb-3">
                <label class="form-label">Pilihan Jawaban</label>
                <div class="options-list">
                    <div class="input-group mb-2">
                        <span class="input-group-text">A</span>
                        <input type="text" class="form-control option-input" value="Benar" readonly>
                    </div>
                    <div class="input-group mb-2">
                        <span class="input-group-text">B</span>
                        <input type="text" class="form-control option-input" value="Salah" readonly>
                    </div>
                </div>
                <small class="text-muted">Pilihan Benar/Salah sudah ditetapkan</small>
            </div>
        `;
    }

    createExplanationOptions(index) {
        return `
            <div class="mb-3">
                <label class="form-label">Kunci Jawaban Alasan *</label>
                <div class="alert alert-info">
                    <small>
                        <i class="bi bi-info-circle"></i> 
                        Siswa akan diminta menulis alasan singkat. Masukkan kata kunci yang harus muncul dalam jawaban siswa.
                    </small>
                </div>
                <div class="mb-3">
                    <label class="form-label">Kata Kunci Alasan yang Benar</label>
                    <textarea class="form-control correct-explanation-keywords" 
                              placeholder="Contoh: aman, resmi, terverifikasi, transaksi tercatat&#10;Pisahkan dengan koma untuk multiple keywords"
                              rows="3" required></textarea>
                    <small class="text-muted">
                        Siswa akan mendapat nilai penuh jika jawaban mengandung kata kunci ini. Pisahkan dengan koma untuk multiple keywords.
                    </small>
                </div>
                
                <div class="mb-3">
                    <label class="form-label">Contoh Jawaban Alasan yang Benar</label>
                    <textarea class="form-control explanation-example" 
                              placeholder="Contoh: Karena e-wallet resmi lebih aman dan transaksinya tercatat"
                              rows="2"></textarea>
                    <small class="text-muted">Opsional: Contoh jawaban untuk referensi</small>
                </div>
            </div>
        `;
    }

    createSingleChoiceAnswers(index, optionCount) {
        const answers = [];
        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        
        for (let i = 0; i < optionCount; i++) {
            answers.push(`
                <div class="form-check">
                    <input class="form-check-input" type="radio" 
                           name="correctAnswer_${index}" value="${i}" ${i === 0 ? 'required' : ''}>
                    <label class="form-check-label">${letters[i]}</label>
                </div>
            `);
        }
        
        return `
            <div class="mb-3">
                <label class="form-label">Jawaban yang Benar *</label>
                <div class="correct-answers">
                    ${answers.join('')}
                </div>
            </div>
        `;
    }

    createMultipleChoiceAnswers(index) {
        return `
            <div class="mb-3">
                <label class="form-label">Jawaban yang Benar *</label>
                <div class="correct-answers">
                    <small class="text-muted">Gunakan checkbox di samping setiap pilihan untuk menandai jawaban benar</small>
                </div>
            </div>
        `;
    }

    createTrueFalseAnswers(index) {
        return `
            <div class="mb-3">
                <label class="form-label">Jawaban yang Benar *</label>
                <div class="correct-answers">
                    <div class="form-check">
                        <input class="form-check-input" type="radio" 
                               name="correctAnswer_${index}" value="0" required>
                        <label class="form-check-label">Benar</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" 
                               name="correctAnswer_${index}" value="1">
                        <label class="form-check-label">Salah</label>
                    </div>
                </div>
            </div>
        `;
    }

    handleQuestionTypeChange(selectElement, index) {
        const questionType = selectElement.value;
        const optionsContainer = document.getElementById(`optionsContainer_${index}`);
        const answersContainer = document.getElementById(`correctAnswersContainer_${index}`);
        const explanationContainer = document.getElementById(`explanationContainer_${index}`);
        const optionCountSelect = selectElement.closest('.card-body').querySelector('.option-count');
        const optionCount = optionCountSelect ? parseInt(optionCountSelect.value) : 4;
        
        if (!optionsContainer || !answersContainer || !explanationContainer) return;

        explanationContainer.style.display = 'none';

        switch(questionType) {
            case 'single':
                optionsContainer.innerHTML = this.createOptions(index, optionCount);
                answersContainer.innerHTML = this.createSingleChoiceAnswers(index, optionCount);
                break;
            case 'multiple':
                optionsContainer.innerHTML = this.createMultipleChoiceOptions(index, optionCount);
                answersContainer.innerHTML = this.createMultipleChoiceAnswers(index);
                break;
            case 'truefalse':
                optionsContainer.innerHTML = this.createTrueFalseOptions(index);
                answersContainer.innerHTML = this.createTrueFalseAnswers(index);
                break;
            case 'explanation':
                optionsContainer.innerHTML = this.createOptions(index, optionCount);
                answersContainer.innerHTML = this.createSingleChoiceAnswers(index, optionCount);
                explanationContainer.style.display = 'block';
                explanationContainer.innerHTML = this.createExplanationOptions(index);
                break;
        }
    }

    handleOptionCountChange(selectElement, index) {
        const optionCount = parseInt(selectElement.value);
        const questionTypeSelect = selectElement.closest('.card-body').querySelector('.question-type');
        const questionType = questionTypeSelect ? questionTypeSelect.value : 'single';
        
        this.handleQuestionTypeChange(questionTypeSelect, index);
    }

    removeQuestion(button) {
        const questionCard = button.closest('.question-card');
        if (questionCard) {
            questionCard.remove();
            this.renumberQuestions();
            this.updateTotalTime();
        }
    }

    renumberQuestions() {
        const questionElements = document.querySelectorAll('.question-card');
        questionElements.forEach((element, index) => {
            const header = element.querySelector('.card-header h6');
            if (header) {
                header.textContent = `Soal ${index + 1}`;
            }
            const radios = element.querySelectorAll('input[type="radio"]');
            radios.forEach(radio => {
                if (radio.name.startsWith('correctAnswer_')) {
                    radio.name = `correctAnswer_${index}`;
                }
            });
        });
    }

    updateTotalTime() {
        const timePerQuestion = document.getElementById('timePerQuestion');
        const totalTimeElement = document.getElementById('totalTime');
        const questionsContainer = document.getElementById('questionsContainer');
        
        if (!timePerQuestion || !totalTimeElement || !questionsContainer) return;
        
        const timePerQuestionValue = parseInt(timePerQuestion.value) || 0;
        const questionCount = questionsContainer.children.length;
        const totalTime = timePerQuestionValue * questionCount;
        
        if (totalTime > 0) {
            const hours = Math.floor(totalTime / 60);
            const minutes = totalTime % 60;
            
            let timeText = '';
            if (hours > 0) {
                timeText += `${hours} jam `;
            }
            if (minutes > 0) {
                timeText += `${minutes} menit`;
            }
            
            totalTimeElement.textContent = timeText || '0 menit';
            totalTimeElement.className = 'badge bg-success timer-badge';
        } else {
            totalTimeElement.textContent = 'Tidak ada batas waktu';
            totalTimeElement.className = 'badge bg-secondary timer-badge';
        }
    }

    handleQuizSubmit() {
        console.log('📤 Handling quiz submission...');
        
        try {
            const quizTitle = document.getElementById('quizTitle')?.value || '';
            const quizSubject = document.getElementById('quizSubject')?.value || '';
            const quizDescription = document.getElementById('quizDescription')?.value || '';
            const quizId = document.getElementById('quizId')?.value || '';
            const timePerQuestion = document.getElementById('timePerQuestion')?.value || '0';
            const quizScheduleEnabled = document.getElementById('quizScheduleEnabled')?.checked || false;
            const quizStartTime = document.getElementById('quizStartTime')?.value || '';
            const quizEndTime = document.getElementById('quizEndTime')?.value || '';
            
            const isEdit = !!quizId;

            const quizData = {
                id: isEdit ? quizId : this.generateId(),
                title: quizTitle.trim(),
                subject: quizSubject,
                description: quizDescription.trim(),
                timePerQuestion: parseInt(timePerQuestion) || 0,
                scheduleEnabled: quizScheduleEnabled,
                startTime: quizScheduleEnabled ? quizStartTime : null,
                endTime: quizScheduleEnabled ? quizEndTime : null,
                questions: this.getQuestionsData(),
                teacher: this.currentUser.username,
                createdAt: isEdit ? undefined : new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            console.log('📋 Quiz data to save:', quizData);

            if (!this.validateQuiz(quizData)) {
                return;
            }

            if (this.saveQuiz(quizData, isEdit)) {
                this.hideCreateQuizModal();
                this.loadQuizzes();
                this.showSuccessMessage(isEdit ? 'Kuis berhasil diperbarui!' : 'Kuis berhasil dibuat!');
                
                if (window.teacherManager) {
                    window.teacherManager.updateStats();
                    window.teacherManager.loadRecentQuizzes();
                }

                if (typeof DataSync !== 'undefined') {
                    DataSync.syncQuizzes();
                }
            }

        } catch (error) {
            console.error('❌ Error creating quiz:', error);
            this.showErrorMessage('Gagal membuat kuis. Silakan coba lagi.');
        }
    }

    validateQuiz(quizData) {
        if (!quizData.title || !quizData.title.trim()) {
            this.showErrorMessage('Judul kuis harus diisi');
            return false;
        }

        if (!quizData.subject) {
            this.showErrorMessage('Mata pelajaran harus dipilih');
            return false;
        }

        if (!quizData.questions || quizData.questions.length === 0) {
            this.showErrorMessage('Kuis harus memiliki minimal 1 soal');
            return false;
        }

        // Validasi jadwal
        if (quizData.scheduleEnabled) {
            if (!quizData.startTime || !quizData.endTime) {
                this.showErrorMessage('Waktu mulai dan berakhir harus diisi ketika jadwal diaktifkan');
                return false;
            }

            const startTime = new Date(quizData.startTime);
            const endTime = new Date(quizData.endTime);
            const now = new Date();

            if (endTime <= startTime) {
                this.showErrorMessage('Waktu berakhir harus setelah waktu mulai');
                return false;
            }

            if (endTime <= now) {
                this.showErrorMessage('Waktu berakhir harus di masa depan');
                return false;
            }
        }

        // Validasi soal
        for (let i = 0; i < quizData.questions.length; i++) {
            const question = quizData.questions[i];
            
            if (!question.text || !question.text.trim()) {
                this.showErrorMessage(`Soal ${i + 1}: Pertanyaan harus diisi`);
                return false;
            }

            if (question.type === 'multiple') {
                if (!question.correctAnswer || question.correctAnswer.length === 0) {
                    this.showErrorMessage(`Soal ${i + 1}: Pilih minimal 1 jawaban yang benar`);
                    return false;
                }
            } else if (question.type === 'explanation') {
                if (question.correctAnswer === undefined || question.correctAnswer === null) {
                    this.showErrorMessage(`Soal ${i + 1}: Pilih jawaban yang benar`);
                    return false;
                }
                if (!question.explanationKeywords || question.explanationKeywords.length === 0) {
                    this.showErrorMessage(`Soal ${i + 1}: Masukkan kata kunci alasan yang benar`);
                    return false;
                }
            } else {
                if (question.correctAnswer === undefined || question.correctAnswer === null) {
                    this.showErrorMessage(`Soal ${i + 1}: Pilih jawaban yang benar`);
                    return false;
                }
            }

            if (question.type !== 'truefalse') {
                if (!question.options || question.options.length < 2) {
                    this.showErrorMessage(`Soal ${i + 1}: Minimal harus ada 2 pilihan jawaban`);
                    return false;
                }

                const emptyOption = question.options.some(opt => !opt.trim());
                if (emptyOption) {
                    this.showErrorMessage(`Soal ${i + 1}: Semua pilihan jawaban harus diisi`);
                    return false;
                }
            }
        }

        return true;
    }

    getQuestionsData() {
        const questions = [];
        const questionElements = document.querySelectorAll('.question-card');
        
        console.log(`📝 Processing ${questionElements.length} questions`);
        
        questionElements.forEach((questionElement, index) => {
            try {
                const textElement = questionElement.querySelector('.question-text');
                const text = textElement ? textElement.value : '';
                
                if (!text.trim()) {
                    console.log(`⏭️ Skipping empty question ${index}`);
                    return;
                }

                const typeSelect = questionElement.querySelector('.question-type');
                const type = typeSelect ? typeSelect.value : 'single';

                const optionCountSelect = questionElement.querySelector('.option-count');
                const optionCount = optionCountSelect ? parseInt(optionCountSelect.value) : 4;

                const question = {
                    id: this.generateId(),
                    type: type,
                    text: text,
                    points: 1,
                    optionCount: optionCount,
                    options: this.getOptions(questionElement, type)
                };

                if (type === 'multiple') {
                    const checkboxes = questionElement.querySelectorAll('.multiple-checkbox:checked');
                    question.correctAnswer = Array.from(checkboxes).map(cb => parseInt(cb.value));
                } else {
                    const answerElement = questionElement.querySelector(`input[name="correctAnswer_${index}"]:checked`);
                    const answer = answerElement ? answerElement.value : null;
                    question.correctAnswer = answer !== null ? parseInt(answer) : null;
                }

                if (type === 'explanation') {
                    const keywordsElement = questionElement.querySelector('.correct-explanation-keywords');
                    const exampleElement = questionElement.querySelector('.explanation-example');
                    
                    question.explanationKeywords = keywordsElement ? 
                        keywordsElement.value.split(',').map(k => k.trim()).filter(k => k) : [];
                    question.explanationExample = exampleElement ? exampleElement.value : '';
                }

                console.log(`✅ Question ${index + 1} (${type}):`, question);
                questions.push(question);
                
            } catch (error) {
                console.error(`❌ Error processing question ${index}:`, error);
            }
        });

        console.log(`📊 Total valid questions: ${questions.length}`);
        return questions;
    }

    getOptions(questionElement, type) {
        const options = [];
        
        if (type === 'truefalse') {
            return ['Benar', 'Salah'];
        }
        
        const optionInputs = questionElement.querySelectorAll('.option-input');
        
        optionInputs.forEach(input => {
            if (input && input.value.trim()) {
                options.push(input.value.trim());
            }
        });

        while (options.length < 2) {
            options.push(`Pilihan ${options.length + 1}`);
        }

        return options;
    }

    saveQuiz(quizData, isEdit = false) {
        try {
            let quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
            
            console.log('💾 Current quizzes in storage:', quizzes.length);
            
            if (isEdit) {
                const index = quizzes.findIndex(q => q.id === quizData.id);
                if (index !== -1) {
                    quizData.createdAt = quizzes[index].createdAt;
                    quizzes[index] = quizData;
                    console.log('✅ Quiz updated:', quizData.id);
                } else {
                    console.log('❌ Quiz not found for editing:', quizData.id);
                    return false;
                }
            } else {
                quizzes.push(quizData);
                console.log('✅ New quiz created:', quizData.id);
            }
            
            localStorage.setItem('school_quizzes', JSON.stringify(quizzes));
            localStorage.setItem('quizzes', JSON.stringify(quizzes));
            
            const verifyQuizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
            console.log('🔍 Verify save - total quizzes:', verifyQuizzes.length);
            
            return true;
            
        } catch (error) {
            console.error('❌ Error saving quiz:', error);
            return false;
        }
    }

    loadQuizzes() {
        try {
            const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
            const myQuizzes = quizzes.filter(q => q.teacher === this.currentUser.username);
            const tbody = document.getElementById('quizzesTableBody');
            
            if (!tbody) {
                console.log('❌ quizzesTableBody not found');
                return;
            }
            
            console.log('📊 Loading quizzes:', myQuizzes.length);
            
            if (myQuizzes.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="6" class="text-center text-muted py-4">
                            <i class="bi bi-question-circle display-4 d-block mb-2"></i>
                            Belum ada kuis yang dibuat
                            <br>
                            <button class="btn btn-primary mt-2" onclick="teacherQuizManager.showCreateQuizModal()">
                                <i class="bi bi-plus-circle"></i> Buat Kuis Pertama
                            </button>
                        </td>
                    </tr>
                `;
                return;
            }
            
            tbody.innerHTML = myQuizzes.map(quiz => {
                const status = this.getQuizStatus(quiz);
                const resultsCount = this.getQuizResultsCount(quiz.id);
                
                return `
                <tr>
                    <td>${this.escapeHtml(quiz.subject || '-')}</td>
                    <td>
                        <div>
                            <strong>${this.escapeHtml(quiz.title || '-')}</strong>
                            ${quiz.description ? `<br><small class="text-muted">${this.escapeHtml(quiz.description)}</small>` : ''}
                        </div>
                    </td>
                    <td>
                        <span class="badge bg-primary">${quiz.questions?.length || 0} soal</span>
                        ${this.getQuestionTypeBadges(quiz.questions)}
                        ${quiz.timePerQuestion > 0 ? `<span class="badge bg-warning timer-badge ms-1" title="Waktu: ${quiz.timePerQuestion} menit/soal">⏱️ ${this.formatQuizTime(quiz)}</span>` : ''}
                        ${status.badge}
                    </td>
                    <td>
                        <span class="badge ${resultsCount > 0 ? 'bg-success' : 'bg-secondary'}">
                            <i class="bi bi-people"></i> ${resultsCount} siswa
                        </span>
                    </td>
                    <td>
                        <small class="text-muted">${this.formatDate(quiz.createdAt)}</small>
                        ${quiz.scheduleEnabled ? `
                            <br><small class="text-muted">
                                <i class="bi bi-clock"></i> 
                                ${this.formatDateTime(quiz.startTime)} - ${this.formatDateTime(quiz.endTime)}
                            </small>
                        ` : ''}
                    </td>
                    <td>
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-info" onclick="teacherQuizManager.viewQuiz('${quiz.id}')" title="Lihat">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="btn btn-outline-warning" onclick="teacherQuizManager.editQuiz('${quiz.id}')" title="Edit">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-outline-success" onclick="teacherQuizManager.viewQuizResults('${quiz.id}')" title="Lihat Hasil">
                                <i class="bi bi-graph-up"></i>
                            </button>
                            <button class="btn btn-outline-danger" onclick="teacherQuizManager.deleteQuiz('${quiz.id}')" title="Hapus">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `}).join('');
            
        } catch (error) {
            console.error('❌ Error loading quizzes:', error);
        }
    }

    getQuizResultsCount(quizId) {
        try {
            const quizResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
            return quizResults.filter(result => result.quizId === quizId).length;
        } catch (error) {
            console.error('❌ Error getting quiz results count:', error);
            return 0;
        }
    }

    getQuizStatus(quiz) {
        const now = new Date();
        
        if (quiz.scheduleEnabled && quiz.startTime && quiz.endTime) {
            const startTime = new Date(quiz.startTime);
            const endTime = new Date(quiz.endTime);
            
            if (now < startTime) {
                return {
                    status: 'upcoming',
                    badge: `<span class="badge bg-info quiz-status-badge ms-1">⏳ Akan Datang</span>`,
                    message: 'Kuis akan tersedia pada ' + this.formatDateTime(quiz.startTime)
                };
            } else if (now >= startTime && now <= endTime) {
                return {
                    status: 'active',
                    badge: `<span class="badge bg-success quiz-status-badge ms-1">✅ Aktif</span>`,
                    message: 'Kuis sedang berlangsung'
                };
            } else {
                return {
                    status: 'expired',
                    badge: `<span class="badge bg-danger quiz-status-badge ms-1">❌ Kadaluarsa</span>`,
                    message: 'Kuis telah berakhir'
                };
            }
        }
        
        return {
            status: 'always',
            badge: `<span class="badge bg-secondary quiz-status-badge ms-1">🔄 Tersedia</span>`,
            message: 'Kuis selalu tersedia'
        };
    }

    getQuestionTypeBadges(questions) {
        if (!questions || questions.length === 0) return '';
        
        const typeCount = {};
        questions.forEach(q => {
            typeCount[q.type] = (typeCount[q.type] || 0) + 1;
        });
        
        const badges = [];
        if (typeCount.single) badges.push(`<span class="badge bg-primary" title="Pilihan Ganda">${typeCount.single} PG</span>`);
        if (typeCount.multiple) badges.push(`<span class="badge bg-info" title="Pilihan Ganda Kompleks">${typeCount.multiple} PGK</span>`);
        if (typeCount.truefalse) badges.push(`<span class="badge bg-warning" title="Benar/Salah">${typeCount.truefalse} B/S</span>`);
        if (typeCount.explanation) badges.push(`<span class="badge bg-purple" title="Dengan Alasan">${typeCount.explanation} +Alasan</span>`);
        
        return badges.join(' ');
    }

    formatQuizTime(quiz) {
        if (!quiz.timePerQuestion || quiz.timePerQuestion === 0) return 'Tanpa batas';
        
        const totalTime = quiz.timePerQuestion * (quiz.questions?.length || 0);
        const hours = Math.floor(totalTime / 60);
        const minutes = totalTime % 60;
        
        if (hours > 0) {
            return `${hours}j ${minutes}m`;
        }
        return `${minutes}m`;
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

    formatDateTime(dateTimeString) {
        if (!dateTimeString) return '-';
        try {
            const date = new Date(dateTimeString);
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return '-';
        }
    }

    viewQuiz(quizId) {
        console.log('👀 Viewing quiz:', quizId);
        const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        const quiz = quizzes.find(q => q.id === quizId);
        
        if (!quiz) {
            this.showErrorMessage('Kuis tidak ditemukan');
            return;
        }
        
        this.showQuizPreview(quiz);
    }

    showQuizPreview(quiz) {
        const modal = new bootstrap.Modal(document.getElementById('quizPreviewModal'));
        const modalBody = document.getElementById('quizPreviewBody');
        
        if (!modalBody) return;
        
        const status = this.getQuizStatus(quiz);
        
        modalBody.innerHTML = `
            <div class="quiz-preview">
                <div class="alert alert-${status.status === 'active' ? 'success' : status.status === 'expired' ? 'danger' : status.status === 'upcoming' ? 'info' : 'secondary'}">
                    <i class="bi bi-info-circle"></i> ${status.message}
                </div>
                
                <div class="row mb-4">
                    <div class="col-md-6">
                        <h5>Informasi Kuis</h5>
                        <table class="table table-sm">
                            <tr>
                                <th width="120">Judul:</th>
                                <td>${this.escapeHtml(quiz.title)}</td>
                            </tr>
                            <tr>
                                <th>Mata Pelajaran:</th>
                                <td>${this.escapeHtml(quiz.subject)}</td>
                            </tr>
                            <tr>
                                <th>Jumlah Soal:</th>
                                <td>${quiz.questions?.length || 0} soal</td>
                            </tr>
                            <tr>
                                <th>Waktu:</th>
                                <td>${this.formatQuizTime(quiz)}</td>
                            </tr>
                            ${quiz.scheduleEnabled ? `
                            <tr>
                                <th>Jadwal:</th>
                                <td>
                                    Mulai: ${this.formatDateTimeDisplay(quiz.startTime)}<br>
                                    Berakhir: ${this.formatDateTimeDisplay(quiz.endTime)}
                                </td>
                            </tr>
                            ` : ''}
                        </table>
                    </div>
                    <div class="col-md-6">
                        <h5>Statistik Soal</h5>
                        ${this.getQuestionTypeStatistics(quiz.questions)}
                    </div>
                </div>
                
                <div class="questions-preview">
                    <h5>Pratinjau Soal</h5>
                    <div class="accordion" id="quizPreviewAccordion">
                        ${quiz.questions?.map((question, index) => `
                            <div class="accordion-item">
                                <h6 class="accordion-header">
                                    <button class="accordion-button collapsed" type="button" 
                                            data-bs-toggle="collapse" 
                                            data-bs-target="#previewQuestion${index}">
                                        Soal ${index + 1} - ${this.getQuestionTypeLabel(question.type)}
                                        <span class="badge ${this.getQuestionTypeBadgeClass(question.type)} ms-2">${question.points || 1} poin</span>
                                    </button>
                                </h6>
                                <div id="previewQuestion${index}" class="accordion-collapse collapse" data-bs-parent="#quizPreviewAccordion">
                                    <div class="accordion-body">
                                        <p><strong>Pertanyaan:</strong> ${this.escapeHtml(question.text)}</p>
                                        
                                        ${question.options ? `
                                            <div class="mb-3">
                                                <strong>Pilihan Jawaban:</strong>
                                                <div class="options-list mt-2">
                                                    ${question.options.map((option, optIndex) => `
                                                        <div class="form-check ${this.isCorrectAnswer(question, optIndex) ? 'text-success fw-bold' : ''}">
                                                            <input class="form-check-input" type="${question.type === 'multiple' ? 'checkbox' : 'radio'}" 
                                                                   ${this.isCorrectAnswer(question, optIndex) ? 'checked' : ''} disabled>
                                                            <label class="form-check-label">
                                                                ${String.fromCharCode(65 + optIndex)}. ${this.escapeHtml(option)}
                                                                ${this.isCorrectAnswer(question, optIndex) ? ' ✓' : ''}
                                                            </label>
                                                        </div>
                                                    `).join('')}
                                                </div>
                                            </div>
                                        ` : ''}
                                        
                                        ${question.type === 'explanation' ? `
                                            <div class="alert alert-info mt-3">
                                                <strong>Kunci Jawaban Alasan:</strong><br>
                                                <strong>Kata Kunci:</strong> ${question.explanationKeywords ? question.explanationKeywords.join(', ') : '-'}
                                                ${question.explanationExample ? `<br><strong>Contoh Jawaban:</strong> ${this.escapeHtml(question.explanationExample)}</strong>` : ''}
                                            </div>
                                        ` : ''}
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
        
        modal.show();
    }

    getQuestionTypeStatistics(questions) {
        if (!questions || questions.length === 0) return '<p class="text-muted">Tidak ada soal</p>';
        
        const typeCount = {
            single: 0,
            multiple: 0,
            truefalse: 0,
            explanation: 0
        };
        
        let totalPoints = 0;
        
        questions.forEach(q => {
            typeCount[q.type] = (typeCount[q.type] || 0) + 1;
            totalPoints += q.points || 1;
        });
        
        return `
            <div class="stats-container">
                <div class="d-flex justify-content-between mb-2">
                    <span>Total Poin:</span>
                    <strong>${totalPoints}</strong>
                </div>
                <div class="d-flex justify-content-between mb-2">
                    <span>Pilihan Ganda:</span>
                    <span class="badge bg-primary">${typeCount.single}</span>
                </div>
                <div class="d-flex justify-content-between mb-2">
                    <span>Pilihan Ganda Kompleks:</span>
                    <span class="badge bg-info">${typeCount.multiple}</span>
                </div>
                <div class="d-flex justify-content-between mb-2">
                    <span>Benar/Salah:</span>
                    <span class="badge bg-warning">${typeCount.truefalse}</span>
                </div>
                <div class="d-flex justify-content-between mb-2">
                    <span>Dengan Alasan:</span>
                    <span class="badge bg-purple">${typeCount.explanation}</span>
                </div>
            </div>
        `;
    }

    getQuestionTypeLabel(type) {
        switch(type) {
            case 'single': return 'Pilihan Ganda';
            case 'multiple': return 'Pilihan Ganda Kompleks';
            case 'truefalse': return 'Benar/Salah';
            case 'explanation': return 'Pilihan Ganda + Alasan';
            default: return type;
        }
    }

    getQuestionTypeBadgeClass(type) {
        switch(type) {
            case 'single': return 'bg-primary';
            case 'multiple': return 'bg-info';
            case 'truefalse': return 'bg-warning';
            case 'explanation': return 'bg-purple';
            default: return 'bg-secondary';
        }
    }

    isCorrectAnswer(question, optionIndex) {
        if (question.type === 'multiple') {
            return question.correctAnswer && question.correctAnswer.includes(optionIndex);
        } else {
            return question.correctAnswer === optionIndex;
        }
    }

    // ==================== FITUR HASIL SISWA ====================

    viewQuizResults(quizId) {
        console.log('🎯 viewQuizResults called with quizId:', quizId);
        
        try {
            // Cek apakah modal elements ada
            const modalElement = document.getElementById('quizResultsModal');
            const modalBody = document.getElementById('quizResultsBody');
            
            console.log('🔍 Modal element found:', !!modalElement);
            console.log('🔍 Modal body found:', !!modalBody);

            if (!modalElement || !modalBody) {
                console.error('❌ Modal elements not found!');
                this.showErrorMessage('Modal hasil tidak ditemukan. Pastikan HTML modal sudah ditambahkan.');
                return;
            }

            // Load data
            const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
            const quiz = quizzes.find(q => q.id === quizId);
            
            console.log('📋 Quiz found:', quiz);

            if (!quiz) {
                this.showErrorMessage('Kuis tidak ditemukan');
                return;
            }

            const quizResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
            const quizResultsFiltered = quizResults.filter(result => result.quizId === quizId);
            
            console.log('📊 Results found:', quizResultsFiltered.length);

            // Prepare content
            let content = '';
            
            if (quizResultsFiltered.length === 0) {
                content = `
                    <div class="text-center text-muted py-5">
                        <i class="bi bi-graph-up display-4"></i>
                        <p class="mt-3">Belum ada siswa yang mengerjakan kuis ini</p>
                        <small>Siswa akan muncul di sini setelah mengerjakan kuis</small>
                    </div>
                `;
            } else {
                // Hitung statistik
                const totalStudents = quizResultsFiltered.length;
                const averageScore = quizResultsFiltered.reduce((sum, result) => sum + result.percentage, 0) / totalStudents;
                const highestScore = Math.max(...quizResultsFiltered.map(result => result.percentage));
                const lowestScore = Math.min(...quizResultsFiltered.map(result => result.percentage));

                content = `
                    <div class="d-flex justify-content-between align-items-center mb-4">
                        <h5 class="mb-0">Hasil Kuis: ${this.escapeHtml(quiz.title)}</h5>
                        <span class="badge bg-primary fs-6">
                            <i class="bi bi-people"></i> ${totalStudents} Siswa
                        </span>
                    </div>
                    
                    <div class="row mb-4">
                        <div class="col-md-3">
                            <div class="card text-center border-primary">
                                <div class="card-body py-3">
                                    <h6 class="card-title text-muted">Rata-rata</h6>
                                    <div class="display-6 text-primary fw-bold">${averageScore.toFixed(1)}%</div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card text-center border-warning">
                                <div class="card-body py-3">
                                    <h6 class="card-title text-muted">Tertinggi</h6>
                                    <div class="display-6 text-warning fw-bold">${highestScore}%</div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card text-center border-danger">
                                <div class="card-body py-3">
                                    <h6 class="card-title text-muted">Terendah</h6>
                                    <div class="display-6 text-danger fw-bold">${lowestScore}%</div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card text-center border-success">
                                <div class="card-body py-3">
                                    <h6 class="card-title text-muted">Selesai</h6>
                                    <div class="display-6 text-success fw-bold">${totalStudents}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <h6 class="mb-3">Detail Hasil Siswa:</h6>
                    <div class="table-responsive">
                        <table class="table table-striped table-hover">
                            <thead class="table-light">
                                <tr>
                                    <th>Nama Siswa</th>
                                    <th>Nilai</th>
                                    <th>Persentase</th>
                                    <th>Status</th>
                                    <th>Waktu Selesai</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${quizResultsFiltered.map(result => `
                                    <tr>
                                        <td>
                                            <div class="d-flex align-items-center">
                                                <div class="avatar-sm bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2">
                                                    ${result.studentName.charAt(0).toUpperCase()}
                                                </div>
                                                ${this.escapeHtml(result.studentName)}
                                            </div>
                                        </td>
                                        <td><strong>${result.score}/${result.totalQuestions}</strong></td>
                                        <td>
                                            <span class="badge ${result.percentage >= 80 ? 'bg-success' : result.percentage >= 60 ? 'bg-warning' : 'bg-danger'}">
                                                ${result.percentage}%
                                            </span>
                                        </td>
                                        <td>
                                            ${result.percentage >= 80 ? 
                                                '<span class="badge bg-success"><i class="bi bi-star"></i> Sangat Baik</span>' : 
                                                result.percentage >= 60 ? 
                                                '<span class="badge bg-warning"><i class="bi bi-check-circle"></i> Cukup Baik</span>' : 
                                                '<span class="badge bg-danger"><i class="bi bi-exclamation-triangle"></i> Perlu Perbaikan</span>'
                                            }
                                        </td>
                                        <td>
                                            <small class="text-muted">${this.formatDateTimeDisplay(result.completedAt)}</small>
                                        </td>
                                        <td>
                                            <button class="btn btn-sm btn-outline-primary" 
                                                    onclick="teacherQuizManager.viewStudentResultDetail('${result.quizId}', '${result.studentId}')">
                                                <i class="bi bi-eye"></i> Detail
                                            </button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            }

            // Update modal content
            modalBody.innerHTML = content;
            console.log('✅ Modal content updated');

            // Show modal
            const modal = new bootstrap.Modal(modalElement);
            console.log('🎯 Bootstrap modal instance created');
            
            modal.show();
            console.log('✅ Modal show() called');

        } catch (error) {
            console.error('❌ Error in viewQuizResults:', error);
            this.showErrorMessage('Gagal memuat hasil kuis: ' + error.message);
        }
    }

    viewStudentResultDetail(quizId, studentId) {
        try {
            const quizResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
            const result = quizResults.find(r => r.quizId === quizId && r.studentId === studentId);
            const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
            const quiz = quizzes.find(q => q.id === quizId);
            
            if (!result || !quiz) {
                this.showErrorMessage('Detail hasil tidak ditemukan');
                return;
            }
            
            const modal = new bootstrap.Modal(document.getElementById('studentResultDetailModal'));
            const modalBody = document.getElementById('studentResultDetailBody');
            
            if (modalBody) {
                // Tentukan kategori nilai
                let category = '';
                let categoryClass = '';
                let recommendation = '';
                
                if (result.percentage >= 80) {
                    category = 'Sangat Baik';
                    categoryClass = 'success';
                    recommendation = 'Pertahankan prestasi yang excellent!';
                } else if (result.percentage >= 60) {
                    category = 'Cukup Baik';
                    categoryClass = 'warning';
                    recommendation = 'Tingkatkan lagi untuk mencapai hasil yang lebih baik.';
                } else {
                    category = 'Perlu Perbaikan';
                    categoryClass = 'danger';
                    recommendation = 'Perlu belajar lebih giat dan memahami materi dengan baik.';
                }
                
                modalBody.innerHTML = `
                    <div class="d-flex justify-content-between align-items-start mb-4">
                        <div>
                            <h5 class="mb-1">Detail Hasil: ${this.escapeHtml(result.studentName)}</h5>
                            <p class="text-muted mb-0">Kuis: ${this.escapeHtml(quiz.title)}</p>
                        </div>
                        <span class="badge bg-${categoryClass} fs-6">${category}</span>
                    </div>
                    
                    <div class="row mb-4">
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-body text-center">
                                    <h6 class="card-title text-muted">Nilai Akhir</h6>
                                    <div class="display-4 fw-bold text-${categoryClass}">${result.percentage}%</div>
                                    <p class="fs-5">${result.score}/${result.totalQuestions} soal</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card h-100">
                                <div class="card-body">
                                    <h6 class="card-title">Informasi Pengerjaan</h6>
                                    <p class="mb-2"><strong>Mata Pelajaran:</strong> ${this.escapeHtml(quiz.subject)}</p>
                                    <p class="mb-2"><strong>Waktu Selesai:</strong> ${this.formatDateTimeDisplay(result.completedAt)}</p>
                                    ${result.timeSpent ? `<p class="mb-0"><strong>Waktu Pengerjaan:</strong> ${result.timeSpent}</p>` : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card mb-4">
                        <div class="card-header">
                            <h6 class="mb-0">Analisis Hasil</h6>
                        </div>
                        <div class="card-body">
                            <div class="progress mb-3" style="height: 30px;">
                                <div class="progress-bar bg-${categoryClass} progress-bar-striped" 
                                     style="width: ${result.percentage}%">
                                    <span class="fw-bold fs-6">${result.percentage}%</span>
                                </div>
                            </div>
                            <div class="alert alert-${categoryClass}">
                                <div class="d-flex">
                                    <i class="bi bi-lightbulb me-2"></i>
                                    <div>
                                        <strong>Rekomendasi:</strong> ${recommendation}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
            
            modal.show();
            
        } catch (error) {
            console.error('❌ Error viewing student result detail:', error);
            this.showErrorMessage('Gagal memuat detail hasil');
        }
    }

    // ==================== AKHIR FITUR HASIL SISWA ====================

    editQuiz(quizId) {
        try {
            const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
            const quiz = quizzes.find(q => q.id === quizId);
            
            if (!quiz) {
                this.showErrorMessage('Kuis tidak ditemukan');
                return;
            }

            console.log('📝 Loading quiz for editing:', quiz);

            // Set form values
            document.getElementById('quizId').value = quiz.id;
            document.getElementById('quizSubject').value = quiz.subject;
            document.getElementById('quizTitle').value = quiz.title;
            document.getElementById('quizDescription').value = quiz.description || '';
            document.getElementById('timePerQuestion').value = quiz.timePerQuestion || '0';
            
            // Set schedule values
            const quizScheduleEnabled = document.getElementById('quizScheduleEnabled');
            const quizStartTime = document.getElementById('quizStartTime');
            const quizEndTime = document.getElementById('quizEndTime');
            
            if (quizScheduleEnabled && quizStartTime && quizEndTime) {
                quizScheduleEnabled.checked = quiz.scheduleEnabled || false;
                if (quiz.scheduleEnabled) {
                    quizStartTime.value = quiz.startTime || '';
                    quizEndTime.value = quiz.endTime || '';
                }
                this.toggleScheduleFields(quiz.scheduleEnabled || false);
            }
            
            this.updateTotalTime();

            // Clear existing questions
            const questionsContainer = document.getElementById('questionsContainer');
            if (questionsContainer) {
                questionsContainer.innerHTML = '';
            }

            // Load questions
            if (quiz.questions && quiz.questions.length > 0) {
                quiz.questions.forEach((question, index) => {
                    this.addQuestion();
                    // Load question data after a short delay to ensure DOM is ready
                    setTimeout(() => {
                        this.loadQuestionIntoForm(index, question);
                    }, 50);
                });
            } else {
                this.addQuestion();
            }

            // Update modal title
            const modalTitle = document.getElementById('quizModalTitle');
            if (modalTitle) {
                modalTitle.textContent = 'Edit Kuis';
            }
            
            // Show modal
            this.showCreateQuizModal();
            
        } catch (error) {
            console.error('❌ Error editing quiz:', error);
            this.showErrorMessage('Gagal memuat kuis untuk diedit');
        }
    }

    loadQuestionIntoForm(index, question) {
        const questionElements = document.querySelectorAll('.question-card');
        
        if (questionElements[index]) {
            const questionElement = questionElements[index];
            
            console.log(`📝 Loading question ${index + 1} into form:`, question);
            
            // Set question type
            const typeSelect = questionElement.querySelector('.question-type');
            if (typeSelect) {
                typeSelect.value = question.type || 'single';
            }
            
            // Set option count
            const optionCountSelect = questionElement.querySelector('.option-count');
            if (optionCountSelect && question.optionCount) {
                optionCountSelect.value = question.optionCount.toString();
            }
            
            // Trigger change to update UI
            setTimeout(() => {
                this.handleQuestionTypeChange(typeSelect, index);
                
                // Set values setelah UI ter-update
                setTimeout(() => {
                    // Set question text
                    const questionText = questionElement.querySelector('.question-text');
                    if (questionText) {
                        questionText.value = question.text || '';
                    }
                    
                    // Set options
                    if (question.type !== 'truefalse') {
                        const optionInputs = questionElement.querySelectorAll('.option-input');
                        optionInputs.forEach((input, optIndex) => {
                            if (question.options && question.options[optIndex]) {
                                input.value = question.options[optIndex];
                            }
                        });
                    }
                    
                    // Set correct answer
                    if (question.type === 'multiple') {
                        if (question.correctAnswer && Array.isArray(question.correctAnswer)) {
                            question.correctAnswer.forEach(correctIndex => {
                                const checkbox = questionElement.querySelector(`.multiple-checkbox[value="${correctIndex}"]`);
                                if (checkbox) {
                                    checkbox.checked = true;
                                }
                            });
                        }
                    } else {
                        const correctAnswer = questionElement.querySelector(`input[name="correctAnswer_${index}"][value="${question.correctAnswer}"]`);
                        if (correctAnswer) {
                            correctAnswer.checked = true;
                        }
                    }

                    // Set explanations
                    if (question.type === 'explanation') {
                        const keywordsElement = questionElement.querySelector('.correct-explanation-keywords');
                        const exampleElement = questionElement.querySelector('.explanation-example');
                        
                        if (keywordsElement && question.explanationKeywords) {
                            keywordsElement.value = question.explanationKeywords.join(', ');
                        }
                        if (exampleElement && question.explanationExample) {
                            exampleElement.value = question.explanationExample;
                        }
                    }
                }, 50);
            }, 50);
        }
    }

    deleteQuiz(quizId) {
        if (!confirm('Apakah Anda yakin ingin menghapus kuis ini? Tindakan ini tidak dapat dibatalkan.')) {
            return;
        }

        try {
            let quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
            quizzes = quizzes.filter(q => q.id !== quizId);
            
            localStorage.setItem('school_quizzes', JSON.stringify(quizzes));
            localStorage.setItem('quizzes', JSON.stringify(quizzes));
            
            this.loadQuizzes();
            this.showSuccessMessage('Kuis berhasil dihapus!');
            
            if (window.teacherManager) {
                window.teacherManager.updateStats();
                window.teacherManager.loadRecentQuizzes();
            }
            
            if (typeof DataSync !== 'undefined') {
                DataSync.syncQuizzes();
            }
            
        } catch (error) {
            console.error('❌ Error deleting quiz:', error);
            this.showErrorMessage('Gagal menghapus kuis');
        }
    }

    // Utility Methods
    generateId() {
        return 'quiz_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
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

    showSuccessMessage(message) {
        if (window.Utils && window.Utils.showToast) {
            Utils.showToast(message, 'success');
        } else {
            alert(`✅ ${message}`);
        }
    }

    showErrorMessage(message) {
        if (window.Utils && window.Utils.showToast) {
            Utils.showToast(message, 'danger');
        } else {
            alert(`❌ ${message}`);
        }
    }
}

// Initialize Teacher Quiz Manager
let teacherQuizManager;

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing Enhanced Teacher Quiz Manager...');
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser || currentUser.role !== 'guru') {
        console.log('❌ Not a teacher, skipping quiz manager initialization');
        return;
    }

    try {
        teacherQuizManager = new TeacherQuizManager();
        console.log('✅ Enhanced Teacher Quiz Manager initialized successfully');
        
    } catch (error) {
        console.error('❌ Failed to initialize Teacher Quiz Manager:', error);
    }
});