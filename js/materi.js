// Materi Management System for Teachers - FIXED EVENT LISTENERS VERSION
class MateriManager {
    constructor() {
        this.storageKey = 'school_materials';
        this.currentEditId = null;
        this.eventListeners = new Map(); // 🔥 NEW: Track event listeners
        this.init();
    }

    init() {
        console.log('📚 Materi Manager initialized');
        this.loadMateriList();
        this.setupEventListeners();
        this.populateDropdowns();
    }

    // Setup event listeners - FIXED VERSION
    setupEventListeners() {
        console.log('🔧 Setting up event listeners...');
        
        // Save Materi Button
        const saveMateriBtn = document.getElementById('saveMateriBtn');
        if (saveMateriBtn) {
            console.log('✅ Found saveMateriBtn');
            // 🔥 FIX: Remove existing listener first
            saveMateriBtn.replaceWith(saveMateriBtn.cloneNode(true));
            const newSaveBtn = document.getElementById('saveMateriBtn');
            
            newSaveBtn.addEventListener('click', () => {
                console.log('💾 Save materi button clicked!');
                this.saveMateri();
            });
        }

        // File input change
        const materiFile = document.getElementById('materiFile');
        if (materiFile) {
            materiFile.addEventListener('change', (e) => {
                this.handleFileSelect(e);
            });
        }

        // Materi type change
        const materiType = document.getElementById('materiType');
        if (materiType) {
            materiType.addEventListener('change', (e) => {
                this.toggleMateriFields(e.target.value);
            });
        }

        console.log('✅ All event listeners setup completed');
    }

    // 🔥 NEW METHOD: Cleanup all event listeners
    cleanupEventListeners() {
        console.log('🧹 Cleaning up event listeners...');
        
        // Remove all tracked event listeners
        this.eventListeners.forEach((listeners, element) => {
            listeners.forEach(({ event, handler }) => {
                element.removeEventListener(event, handler);
            });
        });
        this.eventListeners.clear();
        
        // Additional cleanup by cloning elements
        this.cleanupDynamicElements();
    }

    // 🔥 NEW METHOD: Cleanup dynamic elements
    cleanupDynamicElements() {
        const elementsToCleanup = [
            '.view-materi',
            '.edit-materi', 
            '.delete-materi'
        ];

        elementsToCleanup.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                const newElement = element.cloneNode(true);
                element.parentNode.replaceChild(newElement, element);
            });
        });
    }

    // 🔥 NEW METHOD: Safe event listener attachment
    safeAddEventListener(element, event, handler) {
        // Remove existing listeners first
        const newElement = element.cloneNode(true);
        element.parentNode.replaceChild(newElement, element);
        
        // Add new listener
        const actualElement = document.querySelector(`[data-id="${element.dataset.id}"]`) || newElement;
        actualElement.addEventListener(event, handler);
        
        // Track the listener
        if (!this.eventListeners.has(actualElement)) {
            this.eventListeners.set(actualElement, []);
        }
        this.eventListeners.get(actualElement).push({ event, handler });
        
        return actualElement;
    }

    // Load daftar materi - FIXED VERSION dengan cleanup
    loadMateriList() {
        try {
            console.log('🔄 Loading materi list...');
            
            const materials = this.getMyMaterials();
            const container = document.getElementById('materialsTableBody');
            
            if (!container) {
                console.log('❌ materialsTableBody not found');
                return;
            }

            // 🔥 FIX: Cleanup sebelum render baru
            this.cleanupEventListeners();

            if (materials.length === 0) {
                container.innerHTML = `
                    <tr>
                        <td colspan="6" class="text-center text-muted py-4">
                            <i class="bi bi-file-earmark-x"></i>
                            <p class="mt-2">Belum ada materi</p>
                            <button class="btn btn-success btn-sm mt-1" id="tambahMateriPertama">
                                <i class="bi bi-plus-circle"></i> Tambah Materi Pertama
                            </button>
                        </td>
                    </tr>
                `;
                
                // Add event listener untuk button tambah
                const tambahBtn = document.getElementById('tambahMateriPertama');
                if (tambahBtn) {
                    tambahBtn.addEventListener('click', () => this.showMateriModal());
                }
                
                return;
            }

            // Render data TERBARU
            container.innerHTML = materials.map(materi => `
                <tr data-materi-id="${materi.id}">
                    <td>${this.escapeHtml(materi.mapel)}</td>
                    <td>${this.escapeHtml(materi.kelas)}</td>
                    <td>
                        <strong>${this.escapeHtml(materi.judul)}</strong>
                        ${materi.deskripsi ? `<br><small class="text-muted">${this.escapeHtml(materi.deskripsi)}</small>` : ''}
                        <br>
                        <span class="badge ${materi.type === 'link' ? 'bg-info' : 'bg-warning'}">
                            <i class="bi bi-${materi.type === 'link' ? 'link-45deg' : 'file-earmark'}"></i>
                            ${materi.type === 'link' ? 'LINK' : (materi.fileName || 'FILE')}
                        </span>
                    </td>
                    <td>${materi.type === 'link' ? 'Link URL' : 'File'}</td>
                    <td>${this.formatDate(materi.createdAt)}</td>
                    <td>
                        <div class="btn-group">
                            <button class="btn btn-sm btn-outline-primary view-materi" data-id="${materi.id}" title="Lihat">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-warning edit-materi" data-id="${materi.id}" title="Edit">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger delete-materi" data-id="${materi.id}" title="Hapus">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');

            // 🔥 FIX: Attach event listeners dengan delay untuk memastikan DOM ready
            setTimeout(() => {
                this.attachMateriEventListeners();
                console.log('✅ Event listeners attached for', materials.length, 'materials');
            }, 50);

        } catch (error) {
            console.error('❌ Error loading materi list:', error);
            this.showErrorUI();
        }
    }

    // Attach event listeners - FIXED VERSION
    attachMateriEventListeners() {
        console.log('🔗 Attaching event listeners...');
        
        let attachedCount = 0;

        // View buttons - dengan safe attachment
        document.querySelectorAll('.view-materi').forEach(btn => {
            const newBtn = this.safeAddEventListener(btn, 'click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const materiId = e.target.closest('button').dataset.id;
                console.log('👁️ View materi:', materiId);
                this.viewMateri(materiId);
            });
            attachedCount++;
        });

        // Edit buttons - dengan safe attachment  
        document.querySelectorAll('.edit-materi').forEach(btn => {
            const newBtn = this.safeAddEventListener(btn, 'click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const materiId = e.target.closest('button').dataset.id;
                console.log('✏️ Edit materi:', materiId);
                this.editMateri(materiId);
            });
            attachedCount++;
        });

        // Delete buttons - dengan safe attachment
        document.querySelectorAll('.delete-materi').forEach(btn => {
            const newBtn = this.safeAddEventListener(btn, 'click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const materiId = e.target.closest('button').dataset.id;
                console.log('🗑️ Delete materi:', materiId);
                this.deleteMateri(materiId);
            });
            attachedCount++;
        });

        console.log(`✅ ${attachedCount} event listeners attached successfully`);
    }

    // View materi - FIXED VERSION dengan validasi data
    viewMateri(materiId) {
        try {
            console.log('🔍 Viewing materi:', materiId);
            
            const materials = this.getAllMaterials();
            const materi = materials.find(m => m.id === materiId);
            
            if (!materi) {
                this.showToast('❌ Materi tidak ditemukan atau sudah dihapus', 'error');
                // 🔥 FIX: Auto-refresh list jika materi tidak ditemukan
                setTimeout(() => this.loadMateriList(), 1000);
                return;
            }

            const modal = new bootstrap.Modal(document.getElementById('materialDetailModal'));
            const content = document.getElementById('materialDetailContent');
            
            if (content) {
                content.innerHTML = `
                    <h5>${this.escapeHtml(materi.judul)}</h5>
                    <div class="row mb-3">
                        <div class="col-md-6">
                            <strong>Mata Pelajaran:</strong> ${this.escapeHtml(materi.mapel)}
                        </div>
                        <div class="col-md-6">
                            <strong>Kelas:</strong> ${this.escapeHtml(materi.kelas)}
                        </div>
                    </div>
                    <div class="row mb-3">
                        <div class="col-md-6">
                            <strong>Jenis:</strong> ${materi.type === 'link' ? 'Link URL' : 'File'}
                        </div>
                        <div class="col-md-6">
                            <strong>Tanggal Dibuat:</strong> ${this.formatDate(materi.createdAt)}
                        </div>
                    </div>
                    <div class="mb-3">
                        <strong>Deskripsi:</strong>
                        <p class="mt-1">${materi.deskripsi ? this.escapeHtml(materi.deskripsi) : 'Tidak ada deskripsi'}</p>
                    </div>
                    ${materi.type === 'link' ? `
                        <div class="alert alert-info">
                            <strong>Link:</strong> 
                            <a href="${materi.content}" target="_blank" class="d-block text-truncate">
                                ${materi.content}
                            </a>
                        </div>
                    ` : `
                        <div class="alert alert-warning">
                            <strong>File:</strong> ${materi.fileName} (${this.formatFileSize(materi.fileSize)})
                        </div>
                    `}
                `;
            }
            
            modal.show();
            
        } catch (error) {
            console.error('❌ Error viewing materi:', error);
            this.showToast('Gagal memuat detail materi', 'error');
        }
    }

    // Delete materi - FIXED VERSION dengan immediate UI update
    deleteMateri(materiId) {
        if (!confirm('Apakah Anda yakin ingin menghapus materi ini?')) {
            return;
        }

        try {
            console.log('🗑️ Deleting materi:', materiId);
            
            const materials = this.getAllMaterials();
            const materiToDelete = materials.find(m => m.id === materiId);
            
            if (!materiToDelete) {
                this.showToast('❌ Materi tidak ditemukan', 'error');
                return;
            }

            const filtered = materials.filter(m => m.id !== materiId);
            
            // Save to both keys
            localStorage.setItem(this.storageKey, JSON.stringify(filtered));
            localStorage.setItem('materials', JSON.stringify(filtered));
            
            // 🔥 FIX: Immediate UI update
            this.showToast('✅ Materi berhasil dihapus!', 'success');
            
            // Remove the row from UI immediately
            const row = document.querySelector(`tr[data-materi-id="${materiId}"]`);
            if (row) {
                row.style.transition = 'all 0.3s ease';
                row.style.opacity = '0';
                setTimeout(() => {
                    row.remove();
                    // Reload list untuk memastikan konsistensi
                    this.loadMateriList();
                }, 300);
            } else {
                // Fallback: reload entire list
                this.loadMateriList();
            }
            
            // Update dashboard stats
            if (window.teacherManager) {
                window.teacherManager.updateStats();
                window.teacherManager.loadRecentMaterials();
            }

            // Sync data
            if (window.DataSync) {
                window.DataSync.syncMaterials();
            }
            
        } catch (error) {
            console.error('❌ Error deleting materi:', error);
            this.showToast('❌ Gagal menghapus materi', 'error');
        }
    }

    // Simpan materi - FIXED VERSION dengan immediate refresh
    async saveMateri() {
        console.log('💾 Saving materi...');
        
        try {
            // ... (kode save materi yang sama) ...

            console.log('📦 Materi data to save:', materiData);
            
            // Save to storage
            this.saveToStorage(materiData);
            this.showToast('✅ Materi berhasil disimpan!', 'success');
            
            // 🔥 FIX: Immediate UI update
            this.loadMateriList();
            this.hideMateriModal();
            
            // Update dashboard stats
            if (window.teacherManager) {
                window.teacherManager.updateStats();
                window.teacherManager.loadRecentMaterials();
            }

            // Sync data untuk siswa
            if (window.DataSync) {
                window.DataSync.syncMaterials();
            }

        } catch (error) {
            console.error('❌ Error saving materi:', error);
            this.showToast('❌ Gagal menyimpan materi: ' + error.message, 'error');
        }
    }

    // 🔥 NEW METHOD: Force refresh data
    forceRefresh() {
        console.log('🔄 Force refreshing materi data...');
        this.cleanupEventListeners();
        this.loadMateriList();
        
        // Clear any cached data
        if (window.teacherManager) {
            window.teacherManager.loadRecentMaterials();
        }
    }

    // 🔥 NEW METHOD: Show error UI
    showErrorUI() {
        const container = document.getElementById('materialsTableBody');
        if (container) {
            container.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-danger py-4">
                        <i class="bi bi-exclamation-triangle"></i>
                        <p class="mt-2">Gagal memuat data materi</p>
                        <div class="btn-group mt-1">
                            <button class="btn btn-secondary btn-sm" onclick="materiManager.loadMateriList()">
                                <i class="bi bi-arrow-clockwise"></i> Coba Lagi
                            </button>
                            <button class="btn btn-warning btn-sm" onclick="materiManager.forceRefresh()">
                                <i class="bi bi-arrow-repeat"></i> Force Refresh
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }
    }

    // ... (methods lainnya tetap sama, tidak berubah) ...
    // Tampilkan modal materi - FIXED VERSION
    showMateriModal(materiData = null) {
        console.log('🎪 Showing materi modal...');
        
        this.currentEditId = materiData?.id || null;
        
        const modalElement = document.getElementById('materiModal');
        if (!modalElement) {
            console.error('❌ materiModal element not found!');
            alert('Error: Modal materi tidak ditemukan!');
            return;
        }

        const modal = new bootstrap.Modal(modalElement);
        const modalTitle = document.getElementById('materiModalTitle');
        
        if (!modalTitle) {
            console.error('❌ materiModalTitle element not found!');
            return;
        }

        if (materiData) {
            modalTitle.textContent = 'Edit Materi';
            this.populateMateriForm(materiData);
        } else {
            modalTitle.textContent = 'Tambah Materi';
            this.resetMateriForm();
        }
        
        modal.show();
        console.log('✅ Materi modal shown successfully');
    }

    // Reset form materi
    resetMateriForm() {
        const form = document.getElementById('materiForm');
        if (form) {
            form.reset();
        }
        document.getElementById('materiId').value = '';
        document.getElementById('filePreview').innerHTML = '';
        document.getElementById('materiType').value = 'link';
        this.toggleMateriFields('link');
    }

    // Populate form untuk edit
    populateMateriForm(materi) {
        document.getElementById('materiId').value = materi.id || '';
        document.getElementById('materiJudul').value = materi.judul || '';
        document.getElementById('materiKelas').value = materi.kelas || '';
        document.getElementById('materiMapel').value = materi.mapel || '';
        document.getElementById('materiType').value = materi.type || 'link';
        document.getElementById('materiDeskripsi').value = materi.deskripsi || '';

        this.toggleMateriFields(materi.type || 'link');

        if (materi.type === 'link') {
            document.getElementById('materiLink').value = materi.content || '';
        } else if (materi.type === 'file' && materi.fileName) {
            document.getElementById('filePreview').innerHTML = `
                <div class="alert alert-info">
                    <i class="bi bi-file-earmark"></i> File: ${materi.fileName || 'No file'}
                    <br><small>Ukuran: ${this.formatFileSize(materi.fileSize || 0)}</small>
                </div>
            `;
        }
    }

    // Toggle fields berdasarkan jenis materi
    toggleMateriFields(type) {
        const linkGroup = document.getElementById('linkGroup');
        const fileGroup = document.getElementById('fileGroup');

        if (linkGroup && fileGroup) {
            if (type === 'link') {
                linkGroup.style.display = 'block';
                fileGroup.style.display = 'none';
                document.getElementById('materiLink').required = true;
                document.getElementById('materiFile').required = false;
            } else if (type === 'file') {
                linkGroup.style.display = 'none';
                fileGroup.style.display = 'block';
                document.getElementById('materiLink').required = false;
                document.getElementById('materiFile').required = true;
            }
        }
    }

    // Handle file selection
    handleFileSelect(event) {
        const file = event.target.files[0];
        const preview = document.getElementById('filePreview');

        if (file) {
            const allowedTypes = [
                'application/pdf', 
                'application/vnd.ms-powerpoint', 
                'application/vnd.openxmlformats-officedocument.presentationml.presentation'
            ];
            
            if (!allowedTypes.includes(file.type)) {
                alert('❌ Hanya file PDF dan PPT yang diizinkan!');
                event.target.value = '';
                preview.innerHTML = '';
                return;
            }

            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                alert('❌ File terlalu besar! Maksimal 10MB.');
                event.target.value = '';
                preview.innerHTML = '';
                return;
            }

            preview.innerHTML = `
                <div class="alert alert-success">
                    <i class="bi bi-file-earmark-check"></i> File dipilih: ${file.name}
                    <br><small>Ukuran: ${this.formatFileSize(file.size)}</small>
                    <br><small>Tipe: ${this.getFileTypeName(file.type)}</small>
                </div>
            `;
        } else {
            preview.innerHTML = '';
        }
    }

    // Get file type name
    getFileTypeName(fileType) {
        const types = {
            'application/pdf': 'PDF Document',
            'application/vnd.ms-powerpoint': 'PowerPoint Presentation',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint Presentation'
        };
        return types[fileType] || fileType;
    }

    // Format file size
    formatFileSize(bytes) {
        if (!bytes || bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Validasi form - FIXED VERSION
    validateMateriForm() {
        const judul = document.getElementById('materiJudul').value.trim();
        const kelas = document.getElementById('materiKelas').value;
        const mapel = document.getElementById('materiMapel').value;
        const type = document.getElementById('materiType').value;

        // Validasi judul
        if (!judul) {
            this.showToast('❌ Judul materi harus diisi!', 'error');
            document.getElementById('materiJudul').focus();
            return false;
        }

        if (judul.length < 3) {
            this.showToast('❌ Judul materi terlalu pendek!', 'error');
            document.getElementById('materiJudul').focus();
            return false;
        }

        // Validasi kelas
        if (!kelas) {
            this.showToast('❌ Pilih kelas!', 'error');
            document.getElementById('materiKelas').focus();
            return false;
        }

        // Validasi mata pelajaran
        if (!mapel) {
            this.showToast('❌ Pilih mata pelajaran!', 'error');
            document.getElementById('materiMapel').focus();
            return false;
        }

        // Validasi berdasarkan jenis materi
        if (type === 'link') {
            const link = document.getElementById('materiLink').value.trim();
            if (!link) {
                this.showToast('❌ Link materi harus diisi!', 'error');
                document.getElementById('materiLink').focus();
                return false;
            }
            if (!this.isValidUrl(link)) {
                this.showToast('❌ Format link tidak valid!', 'error');
                document.getElementById('materiLink').focus();
                return false;
            }
        } else if (type === 'file') {
            const fileInput = document.getElementById('materiFile');
            const isEdit = !!document.getElementById('materiId').value;
            
            if (!isEdit && fileInput.files.length === 0) {
                this.showToast('❌ Pilih file untuk diupload!', 'error');
                fileInput.focus();
                return false;
            }
        }

        return true;
    }

    // Validasi URL
    isValidUrl(string) {
        if (!string) return false;
        try {
            const url = new URL(string);
            return url.protocol === 'http:' || url.protocol === 'https:';
        } catch (_) {
            return false;
        }
    }

    // Baca file sebagai Data URL
    readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = () => reject(new Error('Gagal membaca file'));
            reader.readAsDataURL(file);
        });
    }

    // Simpan ke localStorage - FIXED VERSION
    saveToStorage(materiData) {
        try {
            const materials = this.getAllMaterials();
            
            if (this.currentEditId) {
                // Update existing materi
                const index = materials.findIndex(m => m.id === this.currentEditId);
                if (index !== -1) {
                    // Preserve created date
                    materiData.createdAt = materials[index].createdAt;
                    materials[index] = { ...materials[index], ...materiData };
                    console.log('✅ Materi updated:', materiData.id);
                } else {
                    throw new Error('Materi tidak ditemukan untuk diedit');
                }
            } else {
                // Add new materi
                materials.push(materiData);
                console.log('✅ New materi created:', materiData.id);
            }
            
            // Save dengan key utama
            localStorage.setItem(this.storageKey, JSON.stringify(materials));
            
            // Juga simpan ke key alternatif untuk kompatibilitas
            localStorage.setItem('materials', JSON.stringify(materials));
            
            console.log('💾 Materials saved to storage. Total:', materials.length);
            
        } catch (error) {
            console.error('❌ Error saving to storage:', error);
            throw error;
        }
    }

    // Ambil semua materi - FIXED VERSION
    getAllMaterials() {
        try {
            // Prioritize school_materials untuk kompatibilitas dengan siswa
            const materials = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
            console.log('📚 Materials from storage:', materials.length);
            
            // Validasi setiap materi
            const validatedMaterials = materials.map(materi => ({
                id: materi.id || this.generateId(),
                judul: materi.judul || 'Judul Tidak Tersedia',
                kelas: materi.kelas || 'Semua',
                mapel: materi.mapel || 'Umum',
                type: materi.type || 'link',
                content: materi.content || '',
                deskripsi: materi.deskripsi || '',
                fileName: materi.fileName || null,
                fileSize: materi.fileSize || null,
                fileType: materi.fileType || null,
                teacher: materi.teacher || 'guru',
                createdAt: materi.createdAt || new Date().toISOString(),
                updatedAt: materi.updatedAt || new Date().toISOString()
            }));
            
            return validatedMaterials;
            
        } catch (error) {
            console.error('❌ Error getting materials:', error);
            return [];
        }
    }

    // Ambil materi oleh guru ini
    getMyMaterials() {
        try {
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            const teacherUsername = currentUser.username;
            
            const allMaterials = this.getAllMaterials();
            const myMaterials = allMaterials.filter(m => m.teacher === teacherUsername);
            
            console.log('👨‍🏫 My materials:', myMaterials.length, 'out of', allMaterials.length);
            return myMaterials;
            
        } catch (error) {
            console.error('❌ Error getting my materials:', error);
            return [];
        }
    }

    // Edit materi
    editMateri(materiId) {
        try {
            const materials = this.getAllMaterials();
            const materi = materials.find(m => m.id === materiId);
            
            if (materi) {
                this.showMateriModal(materi);
            } else {
                this.showToast('Materi tidak ditemukan', 'error');
            }
        } catch (error) {
            console.error('❌ Error editing materi:', error);
            this.showToast('Gagal memuat materi untuk diedit', 'error');
        }
    }

    // Hide modal
    hideMateriModal() {
        try {
            const modalElement = document.getElementById('materiModal');
            if (modalElement) {
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) {
                    modal.hide();
                }
            }
            this.resetMateriForm();
            this.currentEditId = null;
        } catch (error) {
            console.error('❌ Error hiding modal:', error);
        }
    }

    // Show toast notification - FIXED VERSION
    showToast(message, type = 'info') {
        try {
            // Use existing toast system if available
            if (window.Utils && window.Utils.showToast) {
                Utils.showToast(message, type);
            } else if (window.showToast) {
                window.showToast(message, type);
            } else {
                // Fallback to simple alert
                const alertType = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
                alert(`${alertType} ${message}`);
            }
        } catch (error) {
            console.error('❌ Error showing toast:', error);
            alert(message);
        }
    }

    // Populate dropdowns - FIXED VERSION
    populateDropdowns() {
        try {
            // Get teacher's subject from current user or default
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            const teacherSubject = currentUser.subject || 'Matematika';
            
            const mapelSelect = document.getElementById('materiMapel');
            if (mapelSelect) {
                // Clear existing options
                mapelSelect.innerHTML = '<option value="">Pilih Mata Pelajaran</option>';
                
                // Add teacher's subject as first option
                const option = document.createElement('option');
                option.value = teacherSubject;
                option.textContent = teacherSubject;
                option.selected = true;
                mapelSelect.appendChild(option);
                
                // Add other subjects
                const otherSubjects = ['Bahasa Indonesia', 'IPA', 'IPS', 'Bahasa Inggris', 'PKN'];
                otherSubjects.forEach(subject => {
                    if (subject !== teacherSubject) {
                        const option = document.createElement('option');
                        option.value = subject;
                        option.textContent = subject;
                        mapelSelect.appendChild(option);
                    }
                });
            }
        } catch (error) {
            console.error('❌ Error populating dropdowns:', error);
        }
    }

    // Get stats for dashboard
    getStats() {
        try {
            const myMaterials = this.getMyMaterials();
            return {
                totalMaterials: myMaterials.length,
                recentMaterials: myMaterials.filter(m => {
                    const oneWeekAgo = new Date();
                    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
                    return new Date(m.createdAt) > oneWeekAgo;
                }).length
            };
        } catch (error) {
            console.error('❌ Error getting stats:', error);
            return { totalMaterials: 0, recentMaterials: 0 };
        }
    }

    // Utility Methods
    generateId() {
        return 'materi_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    formatDate(dateString) {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) {
                return 'Tanggal tidak valid';
            }
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'numeric',
                year: 'numeric'
            });
        } catch (error) {
            console.error('Error formatting date:', error);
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

    // Initialize sample data for testing
    initializeSampleData() {
        try {
            const materials = this.getAllMaterials();
            if (materials.length === 0) {
                const sampleMaterials = [
                    {
                        id: 'materi_sample_1',
                        judul: 'Pengenalan Aljabar',
                        mapel: 'Matematika',
                        kelas: '7A',
                        type: 'link',
                        content: 'https://example.com/aljabar',
                        deskripsi: 'Materi pengenalan dasar aljabar untuk kelas 7',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        teacher: 'guru'
                    },
                    {
                        id: 'materi_sample_2',
                        judul: 'Sejarah Indonesia',
                        mapel: 'IPS',
                        kelas: 'Semua',
                        type: 'link',
                        content: 'https://example.com/sejarah',
                        deskripsi: 'Materi sejarah Indonesia untuk semua kelas',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        teacher: 'guru'
                    }
                ];
                
                localStorage.setItem(this.storageKey, JSON.stringify(sampleMaterials));
                localStorage.setItem('materials', JSON.stringify(sampleMaterials));
                console.log('✅ Sample materials created');
                
                // Reload materi list
                this.loadMateriList();
            }
        } catch (error) {
            console.error('❌ Error initializing sample data:', error);
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing Materi Manager...');
    try {
        window.materiManager = new MateriManager();
        console.log('✅ Materi Manager initialized successfully');
        
        // Initialize sample data if in development
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            setTimeout(() => {
                window.materiManager.initializeSampleData();
            }, 2000);
        }
    } catch (error) {
        console.error('❌ Failed to initialize Materi Manager:', error);
    }
});

// Global function untuk testing
function testMateriManager() {
    console.log('🧪 Testing Materi Manager...');
    if (window.materiManager) {
        window.materiManager.showMateriModal();
    } else {
        console.log('❌ Materi Manager not available');
    }
}

// Global function untuk reset data
function resetMateriData() {
    if (confirm('Apakah Anda yakin ingin menghapus semua data materi?')) {
        localStorage.removeItem('school_materials');
        localStorage.removeItem('materials');
        console.log('🗑️ All materi data cleared');
        if (window.materiManager) {
            window.materiManager.loadMateriList();
        }
        alert('Data materi berhasil direset!');
    }
}

// 🔥 NEW: Global function untuk force refresh
function refreshMateriList() {
    if (window.materiManager) {
        window.materiManager.forceRefresh();
    } else {
        location.reload();
    }
}