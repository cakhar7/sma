// Backup and Restore Manager for School Management System
class BackupManager {
    constructor() {
        this.version = '1.0';
        this.init();
    }

    init() {
        console.log('💾 Backup Manager initialized');
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Export buttons
        const exportMateriBtn = document.getElementById('exportMateriBtn');
        const exportQuizBtn = document.getElementById('exportQuizBtn');
        const exportAllBtn = document.getElementById('exportAllBtn');
        
        // Import buttons
        const importMateriBtn = document.getElementById('importMateriBtn');
        const importQuizBtn = document.getElementById('importQuizBtn');
        const importAllBtn = document.getElementById('importAllBtn');

        if (exportMateriBtn) exportMateriBtn.addEventListener('click', () => this.exportMateri());
        if (exportQuizBtn) exportQuizBtn.addEventListener('click', () => this.exportQuizzes());
        if (exportAllBtn) exportAllBtn.addEventListener('click', () => this.exportAll());
        
        if (importMateriBtn) importMateriBtn.addEventListener('click', () => this.showImportModal('materi'));
        if (importQuizBtn) importQuizBtn.addEventListener('click', () => this.showImportModal('quiz'));
        if (importAllBtn) importAllBtn.addEventListener('click', () => this.showImportModal('all'));
    }

    // 🔄 EXPORT FUNCTIONS

    // Export semua data
    exportAll() {
        try {
            const backupData = this.getAllData();
            this.downloadJSON(backupData, `backup_sekolah_${this.getTimestamp()}.json`);
            this.showToast('✅ Semua data berhasil di-export!', 'success');
        } catch (error) {
            console.error('❌ Export error:', error);
            this.showToast('❌ Gagal mengexport data', 'error');
        }
    }

    // Export materi saja
    exportMateri() {
        try {
            const materiData = this.getMateriData();
            if (materiData.materials.length === 0) {
                this.showToast('❌ Tidak ada data materi untuk di-export', 'warning');
                return;
            }
            this.downloadJSON(materiData, `backup_materi_${this.getTimestamp()}.json`);
            this.showToast(`✅ ${materiData.materials.length} materi berhasil di-export!`, 'success');
        } catch (error) {
            console.error('❌ Export materi error:', error);
            this.showToast('❌ Gagal mengexport materi', 'error');
        }
    }

    // Export kuis saja
    exportQuizzes() {
        try {
            const quizData = this.getQuizData();
            if (quizData.quizzes.length === 0) {
                this.showToast('❌ Tidak ada data kuis untuk di-export', 'warning');
                return;
            }
            this.downloadJSON(quizData, `backup_kuis_${this.getTimestamp()}.json`);
            this.showToast(`✅ ${quizData.quizzes.length} kuis berhasil di-export!`, 'success');
        } catch (error) {
            console.error('❌ Export kuis error:', error);
            this.showToast('❌ Gagal mengexport kuis', 'error');
        }
    }

    // 🔄 IMPORT FUNCTIONS

    showImportModal(type) {
        // Create import modal dynamically
        const modalHtml = `
            <div class="modal fade" id="importModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Import Data ${type === 'materi' ? 'Materi' : type === 'quiz' ? 'Kuis' : 'Semua'}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label for="importFile" class="form-label">Pilih File Backup (.json)</label>
                                <input class="form-control" type="file" id="importFile" accept=".json">
                                <div class="form-text">
                                    Pilih file backup yang sebelumnya sudah di-export
                                </div>
                            </div>
                            <div class="form-check mb-3">
                                <input class="form-check-input" type="checkbox" id="replaceExisting">
                                <label class="form-check-label" for="replaceExisting">
                                    Ganti data yang sudah ada
                                </label>
                            </div>
                            <div id="importPreview" class="mt-3" style="display: none;">
                                <h6>Preview Data:</h6>
                                <div id="previewContent" class="border rounded p-2 bg-light small"></div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                            <button type="button" class="btn btn-success" id="confirmImportBtn" disabled>Import Data</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal
        const existingModal = document.getElementById('importModal');
        if (existingModal) existingModal.remove();

        // Add new modal
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        const modal = new bootstrap.Modal(document.getElementById('importModal'));
        const importFile = document.getElementById('importFile');
        const previewDiv = document.getElementById('importPreview');
        const previewContent = document.getElementById('previewContent');
        const confirmBtn = document.getElementById('confirmImportBtn');

        let importData = null;

        // File change handler
        importFile.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    importData = JSON.parse(event.target.result);
                    
                    // Validate file structure
                    if (!this.validateImportFile(importData, type)) {
                        this.showPreviewError('Format file tidak valid!');
                        confirmBtn.disabled = true;
                        return;
                    }

                    // Show preview
                    this.showImportPreview(importData, type, previewContent);
                    previewDiv.style.display = 'block';
                    confirmBtn.disabled = false;

                } catch (error) {
                    this.showPreviewError('File tidak valid atau korup!');
                    confirmBtn.disabled = true;
                }
            };
            reader.readAsText(file);
        });

        // Confirm import
        confirmBtn.addEventListener('click', () => {
            if (importData) {
                this.processImport(importData, type, document.getElementById('replaceExisting').checked);
                modal.hide();
            }
        });

        modal.show();
    }

    processImport(importData, type, replaceExisting) {
        try {
            let importedCount = 0;
            let skippedCount = 0;

            if (type === 'materi' || type === 'all') {
                const result = this.importMateriData(importData.materials || importData, replaceExisting);
                importedCount += result.imported;
                skippedCount += result.skipped;
            }

            if (type === 'quiz' || type === 'all') {
                const result = this.importQuizData(importData.quizzes || importData, replaceExisting);
                importedCount += result.imported;
                skippedCount += result.skipped;
            }

            // Refresh UI
            if (window.materiManager) window.materiManager.loadMateriList();
            if (window.teacherQuizManager) window.teacherQuizManager.loadQuizzes();
            if (window.teacherManager) window.teacherManager.updateStats();

            // Show result
            let message = `✅ ${importedCount} data berhasil diimport`;
            if (skippedCount > 0) {
                message += `, ${skippedCount} data duplikat dilewati`;
            }
            this.showToast(message, 'success');

        } catch (error) {
            console.error('❌ Import error:', error);
            this.showToast('❌ Gagal mengimport data', 'error');
        }
    }

    // 📊 DATA GETTERS

    getAllData() {
        return {
            version: this.version,
            timestamp: new Date().toISOString(),
            type: 'full_backup',
            materials: this.getMateriData().materials,
            quizzes: this.getQuizData().quizzes,
            students: JSON.parse(localStorage.getItem('students') || '[]'),
            users: JSON.parse(localStorage.getItem('users') || '[]'),
            quizResults: JSON.parse(localStorage.getItem('quiz_results') || '[]'),
            metadata: {
                totalMaterials: this.getMateriData().materials.length,
                totalQuizzes: this.getQuizData().quizzes.length,
                totalStudents: JSON.parse(localStorage.getItem('students') || '[]').length,
                backupCreated: new Date().toISOString()
            }
        };
    }

    getMateriData() {
        const materials = JSON.parse(localStorage.getItem('school_materials') || '[]');
        return {
            version: this.version,
            timestamp: new Date().toISOString(),
            type: 'materials_only',
            materials: materials,
            metadata: {
                totalMaterials: materials.length,
                backupCreated: new Date().toISOString()
            }
        };
    }

    getQuizData() {
        const quizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        return {
            version: this.version,
            timestamp: new Date().toISOString(),
            type: 'quizzes_only',
            quizzes: quizzes,
            metadata: {
                totalQuizzes: quizzes.length,
                totalQuestions: quizzes.reduce((total, quiz) => total + (quiz.questions?.length || 0), 0),
                backupCreated: new Date().toISOString()
            }
        };
    }

    // 🔧 IMPORT PROCESSORS

    importMateriData(materiArray, replaceExisting = false) {
        const existingMaterials = JSON.parse(localStorage.getItem('school_materials') || '[]');
        let imported = 0;
        let skipped = 0;

        materiArray.forEach(newMateri => {
            // Validate materi data
            if (!newMateri.id || !newMateri.judul || !newMateri.mapel) {
                skipped++;
                return;
            }

            const existingIndex = existingMaterials.findIndex(m => m.id === newMateri.id);

            if (existingIndex !== -1) {
                if (replaceExisting) {
                    // Update existing
                    existingMaterials[existingIndex] = { 
                        ...existingMaterials[existingIndex], 
                        ...newMateri,
                        updatedAt: new Date().toISOString()
                    };
                    imported++;
                } else {
                    // Skip duplicate
                    skipped++;
                }
            } else {
                // Add new materi
                existingMaterials.push({
                    ...newMateri,
                    createdAt: newMateri.createdAt || new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                });
                imported++;
            }
        });

        localStorage.setItem('school_materials', JSON.stringify(existingMaterials));
        localStorage.setItem('materials', JSON.stringify(existingMaterials));

        return { imported, skipped };
    }

    importQuizData(quizArray, replaceExisting = false) {
        const existingQuizzes = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        let imported = 0;
        let skipped = 0;

        quizArray.forEach(newQuiz => {
            // Validate quiz data
            if (!newQuiz.id || !newQuiz.title || !newQuiz.questions) {
                skipped++;
                return;
            }

            const existingIndex = existingQuizzes.findIndex(q => q.id === newQuiz.id);

            if (existingIndex !== -1) {
                if (replaceExisting) {
                    // Update existing
                    existingQuizzes[existingIndex] = { 
                        ...existingQuizzes[existingIndex], 
                        ...newQuiz,
                        updatedAt: new Date().toISOString()
                    };
                    imported++;
                } else {
                    // Skip duplicate
                    skipped++;
                }
            } else {
                // Add new quiz
                existingQuizzes.push({
                    ...newQuiz,
                    createdAt: newQuiz.createdAt || new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                });
                imported++;
            }
        });

        localStorage.setItem('school_quizzes', JSON.stringify(existingQuizzes));
        localStorage.setItem('quizzes', JSON.stringify(existingQuizzes));

        return { imported, skipped };
    }

    // ✅ VALIDATION FUNCTIONS

    validateImportFile(data, expectedType) {
        if (!data || typeof data !== 'object') return false;

        // Check version
        if (!data.version) return false;

        // Check type based on expected import
        if (expectedType === 'materi') {
            return Array.isArray(data.materials) || Array.isArray(data);
        } else if (expectedType === 'quiz') {
            return Array.isArray(data.quizzes) || Array.isArray(data);
        } else if (expectedType === 'all') {
            return (Array.isArray(data.materials) || Array.isArray(data.quizzes));
        }

        return false;
    }

    showImportPreview(data, type, previewElement) {
        let previewHTML = '';

        if (type === 'materi' || type === 'all') {
            const materials = data.materials || data;
            previewHTML += `<strong>Materi (${materials.length}):</strong><br>`;
            materials.slice(0, 5).forEach((m, i) => {
                previewHTML += `${i + 1}. ${m.judul} - ${m.mapel}<br>`;
            });
            if (materials.length > 5) {
                previewHTML += `... dan ${materials.length - 5} materi lainnya<br>`;
            }
        }

        if (type === 'quiz' || type === 'all') {
            const quizzes = data.quizzes || data;
            previewHTML += `<strong>Kuis (${quizzes.length}):</strong><br>`;
            quizzes.slice(0, 5).forEach((q, i) => {
                previewHTML += `${i + 1}. ${q.title} - ${q.questions?.length || 0} soal<br>`;
            });
            if (quizzes.length > 5) {
                previewHTML += `... dan ${quizzes.length - 5} kuis lainnya<br>`;
            }
        }

        previewElement.innerHTML = previewHTML;
    }

    showPreviewError(message) {
        const previewElement = document.getElementById('previewContent');
        if (previewElement) {
            previewElement.innerHTML = `<div class="text-danger">${message}</div>`;
            document.getElementById('importPreview').style.display = 'block';
        }
    }

    // 📥 DOWNLOAD UTILITY

    downloadJSON(data, filename) {
        const dataStr = JSON.stringify(data, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    getTimestamp() {
        return new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');
    }

    showToast(message, type = 'info') {
        if (window.Utils && window.Utils.showToast) {
            Utils.showToast(message, type);
        } else if (window.showToast) {
            window.showToast(message, type);
        } else {
            alert(message);
        }
    }
}

// Initialize Backup Manager
let backupManager;

document.addEventListener('DOMContentLoaded', function() {
    backupManager = new BackupManager();
    console.log('💾 Backup Manager initialized');
});

// Global functions for quick access
function exportAllData() {
    if (backupManager) backupManager.exportAll();
}

function importAllData() {
    if (backupManager) backupManager.showImportModal('all');
}

function quickBackup() {
    if (backupManager) {
        backupManager.exportAll();
        console.log('🚀 Quick backup completed!');
    }
}