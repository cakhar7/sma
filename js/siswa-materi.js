// Materi System for Students - SYNC FIXED VERSION
class SiswaMateriManager {
    constructor() {
        this.storageKey = 'school_materials';
        this.currentSiswa = null;
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        console.log('📚 Siswa Materi Manager initialized');
        this.loadCurrentSiswa();
        this.loadMateriSiswa();
        this.setupEventListeners();
    }

    // Setup event listeners
    setupEventListeners() {
        // Refresh button
        document.getElementById('refreshMateriBtn')?.addEventListener('click', () => {
            this.loadMateriSiswa();
        });
    }

    // Load current siswa data
    loadCurrentSiswa() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        if (currentUser.role === 'siswa') {
            this.currentSiswa = currentUser;
            console.log('👨‍🎓 Current student:', this.currentSiswa);
            
            // Update student info in navbar
            document.getElementById('studentName').textContent = this.currentSiswa.name || 'Siswa';
            document.getElementById('studentClass').textContent = this.currentSiswa.kelas || 'Kelas';
        }
    }

    // Load materi untuk siswa
    loadMateriSiswa() {
        console.log('🔄 Loading materials for student...');
        const semuaMateri = this.getAllMaterials();
        const materiUntukSiswa = this.filterMateriUntukSiswa(semuaMateri);
        
        console.log(`📊 Found ${materiUntukSiswa.length} materials for student`);
        
        this.tampilkanMateriDiDashboard(materiUntukSiswa);
        this.tampilkanMateriDiHalamanMateri(materiUntukSiswa);
        this.updateMapelFilterButtons(materiUntukSiswa);
        this.updateStats(materiUntukSiswa);
    }

    // Filter materi yang sesuai dengan siswa - IMPROVED VERSION
    filterMateriUntukSiswa(semuaMateri) {
        if (!this.currentSiswa) {
            console.log('❌ No student data found');
            return [];
        }
        
        const kelasSiswa = this.currentSiswa.kelas || '';
        console.log(`🔍 Filtering materials for class: ${kelasSiswa}`);
        console.log(`📋 Total materials to filter: ${semuaMateri.length}`);
        
        const filtered = semuaMateri.filter(materi => {
            const kelasMateri = materi.kelas || '';
            
            // Debug info for each material
            const isMatch = 
                kelasMateri.includes(kelasSiswa) || 
                kelasSiswa.includes(kelasMateri) ||
                kelasMateri === 'Semua' || 
                kelasMateri === '' ||
                !kelasMateri ||
                kelasMateri === 'ALL' ||
                kelasMateri.toLowerCase().includes(kelasSiswa.toLowerCase()) ||
                kelasSiswa.toLowerCase().includes(kelasMateri.toLowerCase());
            
            if (isMatch) {
                console.log(`✅ MATCH: "${materi.judul}" - Student: ${kelasSiswa}, Material: ${kelasMateri}`);
            }
            
            return isMatch;
        });
        
        console.log(`🎯 Filtered result: ${filtered.length} materials`);
        return filtered;
    }

    // Tampilkan materi di dashboard siswa
    tampilkanMateriDiDashboard(materiList) {
        const container = document.getElementById('recentMaterials');
        
        if (!container) {
            console.log('❌ recentMaterials container not found');
            return;
        }

        if (materiList.length === 0) {
            container.innerHTML = `
                <div class="text-center text-muted py-3">
                    <i class="bi bi-file-earmark-x"></i>
                    <p class="mt-2">Belum ada materi</p>
                    <small>Materi akan muncul setelah guru mengupload untuk kelas ${this.currentSiswa?.kelas || 'Anda'}</small>
                </div>
            `;
        } else {
            const recentMaterials = materiList
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 5); // Tampilkan 5 materi terbaru
            
            console.log(`📝 Displaying ${recentMaterials.length} recent materials on dashboard`);
            
            container.innerHTML = recentMaterials.map(materi => `
                <div class="card mb-2">
                    <div class="card-body py-2">
                        <div class="d-flex justify-content-between align-items-center">
                            <div style="flex: 1;">
                                <h6 class="mb-1 text-truncate">${materi.judul}</h6>
                                <small class="text-muted">
                                    <i class="bi bi-journal-bookmark"></i> ${materi.mapel} • 
                                    <i class="bi bi-calendar"></i> ${new Date(materi.createdAt).toLocaleDateString('id-ID')}
                                </small>
                            </div>
                            <div class="btn-group ms-2">
                                <button class="btn btn-sm btn-outline-primary view-materi-siswa" data-id="${materi.id}" title="Lihat Materi">
                                    <i class="bi bi-eye"></i>
                                </button>
                                <button class="btn btn-sm btn-outline-info detail-materi-siswa" data-id="${materi.id}" title="Detail">
                                    <i class="bi bi-info-circle"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');

            // Attach event listeners
            this.attachDashboardEventListeners();
        }
    }

    // Tampilkan materi di halaman materi siswa
    tampilkanMateriDiHalamanMateri(materiList) {
        const container = document.getElementById('materiSiswaList');
        if (!container) {
            console.log('❌ materiSiswaList container not found');
            return;
        }

        let filteredMateri = materiList;
        if (this.currentFilter !== 'all') {
            filteredMateri = materiList.filter(materi => materi.mapel === this.currentFilter);
        }

        console.log(`📚 Displaying ${filteredMateri.length} materials in materials page`);

        if (filteredMateri.length === 0) {
            container.innerHTML = `
                <div class="col-12">
                    <div class="text-center text-muted py-5">
                        <i class="bi bi-file-earmark-x display-4"></i>
                        <p class="mt-3">
                            ${this.currentFilter === 'all' 
                                ? `Belum ada materi untuk kelas ${this.currentSiswa?.kelas || 'Anda'}` 
                                : `Belum ada materi untuk ${this.currentFilter}`}
                        </p>
                        <small>Silakan hubungi guru jika Anda merasa ini adalah kesalahan</small>
                    </div>
                </div>
            `;
            return;
        }

        // Group by mata pelajaran
        const groupedByMapel = this.groupByMapel(filteredMateri);

        container.innerHTML = Object.keys(groupedByMapel).map(mapel => `
            <div class="col-12 mb-4">
                <div class="card">
                    <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                        <h5 class="mb-0">
                            <i class="bi bi-journal-bookmark"></i> ${mapel}
                            <span class="badge bg-light text-dark ms-2">${groupedByMapel[mapel].length} materi</span>
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-3">
                            ${groupedByMapel[mapel].map(materi => `
                                <div class="col-md-6 col-lg-4">
                                    <div class="card materi-card h-100">
                                        <div class="card-body d-flex flex-column">
                                            <div class="d-flex justify-content-between align-items-start mb-2">
                                                <h6 class="card-title">${materi.judul}</h6>
                                                <span class="badge ${materi.type === 'link' ? 'bg-info' : 'bg-warning'}">
                                                    ${materi.type === 'link' ? 'LINK' : 'FILE'}
                                                </span>
                                            </div>
                                            
                                            <p class="card-text small text-muted flex-grow-1">
                                                <i class="bi bi-building"></i> ${materi.kelas} 
                                                <br>
                                                <i class="bi bi-calendar"></i> ${new Date(materi.createdAt).toLocaleDateString('id-ID')}
                                            </p>
                                            
                                            ${materi.deskripsi ? `
                                                <p class="card-text small">${materi.deskripsi}</p>
                                            ` : ''}
                                            
                                            <div class="mt-auto">
                                                <div class="btn-group w-100">
                                                    <button class="btn btn-sm btn-primary view-materi-siswa" data-id="${materi.id}">
                                                        <i class="bi bi-${materi.type === 'link' ? 'link-45deg' : 'download'}"></i>
                                                        ${materi.type === 'link' ? 'Buka' : 'Download'}
                                                    </button>
                                                    <button class="btn btn-sm btn-outline-info detail-materi-siswa" data-id="${materi.id}">
                                                        <i class="bi bi-info-circle"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        // Attach event listeners
        this.attachMateriEventListeners();
    }

    // Update mapel filter buttons
    updateMapelFilterButtons(materiList) {
        const container = document.getElementById('mapelFilterButtons');
        if (!container) return;

        const uniqueMapel = [...new Set(materiList.map(m => m.mapel))];
        
        let buttons = `
            <button class="btn btn-outline-primary btn-sm ${this.currentFilter === 'all' ? 'active' : ''}" 
                    onclick="siswaMateriManager.filterByMapel('all')">
                Semua
            </button>
        `;
        
        buttons += uniqueMapel.map(mapel => `
            <button class="btn btn-outline-primary btn-sm ${this.currentFilter === mapel ? 'active' : ''}" 
                    onclick="siswaMateriManager.filterByMapel('${mapel}')">
                ${mapel}
            </button>
        `).join('');
        
        container.innerHTML = buttons;
    }

    // Filter by mata pelajaran
    filterByMapel(mapel) {
        this.currentFilter = mapel;
        
        // Update active state of buttons
        document.querySelectorAll('#mapelFilterButtons .btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        event.target.classList.add('active');
        
        // Reload materi list dengan filter
        const semuaMateri = this.getAllMaterials();
        const materiUntukSiswa = this.filterMateriUntukSiswa(semuaMateri);
        this.tampilkanMateriDiHalamanMateri(materiUntukSiswa);
    }

    // Group materi by mata pelajaran
    groupByMapel(materiList) {
        return materiList.reduce((groups, materi) => {
            const mapel = materi.mapel || 'Umum';
            if (!groups[mapel]) {
                groups[mapel] = [];
            }
            groups[mapel].push(materi);
            return groups;
        }, {});
    }

    // Attach event listeners untuk dashboard
    attachDashboardEventListeners() {
        this.attachMateriEventListeners();
    }

    // Attach event listeners untuk aksi materi
    attachMateriEventListeners() {
        // View buttons
        document.querySelectorAll('.view-materi-siswa').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const materiId = e.target.closest('button').dataset.id;
                this.bukaMateri(materiId);
            });
        });

        // Detail buttons
        document.querySelectorAll('.detail-materi-siswa').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const materiId = e.target.closest('button').dataset.id;
                this.tampilkanDetailMateri(materiId);
            });
        });
    }

    // Buka materi untuk siswa
    bukaMateri(materiId) {
        const semuaMateri = this.getAllMaterials();
        const materi = semuaMateri.find(m => m.id === materiId);
        
        if (!materi) {
            alert('Materi tidak ditemukan!');
            return;
        }

        console.log('🔓 Opening material:', materi.judul);

        if (materi.type === 'link') {
            // Buka link di tab baru
            window.open(materi.content, '_blank');
            this.catatAktivitas('view', materi.id);
        } else if (materi.type === 'file') {
            // Download file
            this.downloadFile(materi);
        }
    }

    // Tampilkan detail materi
    tampilkanDetailMateri(materiId) {
        const semuaMateri = this.getAllMaterials();
        const materi = semuaMateri.find(m => m.id === materiId);
        
        if (!materi) return;

        console.log('📖 Showing material details:', materi.judul);

        // Update modal content
        document.getElementById('materialDetailTitle').textContent = materi.judul;
        document.getElementById('detailMapel').textContent = materi.mapel;
        document.getElementById('detailKelas').textContent = materi.kelas;
        document.getElementById('detailType').textContent = materi.type === 'link' ? 'Link URL' : 'File';
        document.getElementById('detailTanggal').textContent = new Date(materi.createdAt).toLocaleDateString('id-ID');
        document.getElementById('detailDeskripsi').textContent = materi.deskripsi || 'Tidak ada deskripsi';

        // Set action buttons
        const actionContainer = document.getElementById('materialAction');
        if (materi.type === 'link') {
            actionContainer.innerHTML = `
                <a href="${materi.content}" target="_blank" class="btn btn-primary w-100">
                    <i class="bi bi-link-45deg"></i> Buka Link Materi
                </a>
            `;
        } else {
            actionContainer.innerHTML = `
                <button class="btn btn-success w-100" onclick="siswaMateriManager.downloadFileById('${materi.id}')">
                    <i class="bi bi-download"></i> Download File
                </button>
                <small class="text-muted d-block mt-2">
                    <i class="bi bi-info-circle"></i> File: ${materi.fileName} (${this.formatFileSize(materi.fileSize)})
                </small>
            `;
        }

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('materialDetailModal'));
        modal.show();
    }

    // Download file by ID
    downloadFileById(materiId) {
        const semuaMateri = this.getAllMaterials();
        const materi = semuaMateri.find(m => m.id === materiId);
        if (materi) {
            this.downloadFile(materi);
        }
    }

    // Download file materi
    downloadFile(materi) {
        if (!materi.content || !materi.fileName) {
            alert('File tidak tersedia untuk diunduh!');
            return;
        }

        try {
            const link = document.createElement('a');
            link.href = materi.content;
            link.download = materi.fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Catat aktivitas download
            this.catatAktivitas('download', materi.id);
            
            console.log('📥 File downloaded:', materi.fileName);
        } catch (error) {
            console.error('Error downloading file:', error);
            alert('Gagal mengunduh file!');
        }
    }

    // Format file size
    formatFileSize(bytes) {
        if (!bytes || bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Catat aktivitas siswa
    catatAktivitas(tipe, materiId) {
        const aktivitas = {
            siswaId: this.currentSiswa?.id,
            siswaNama: this.currentSiswa?.name,
            materiId: materiId,
            tipe: tipe, // 'view' atau 'download'
            waktu: new Date().toISOString()
        };
        
        // Simpan ke localStorage
        const riwayat = JSON.parse(localStorage.getItem('siswa_aktivitas') || '[]');
        riwayat.push(aktivitas);
        localStorage.setItem('siswa_aktivitas', JSON.stringify(riwayat));
        
        console.log('📝 Aktivitas dicatat:', aktivitas);
    }

    // Update stats
    updateStats(materiList) {
        document.getElementById('totalMaterials').textContent = materiList.length;
        
        // Update student manager stats jika ada
        if (window.studentManager) {
            window.studentManager.updateStats();
        }
    }

    // Ambil semua materi dari storage - FIXED VERSION
    getAllMaterials() {
        // Prioritize school_materials untuk kompatibilitas
        const materials = JSON.parse(localStorage.getItem('school_materials') || '[]');
        console.log('📚 Total materials in storage:', materials.length);
        return materials;
    }

    // Get stats untuk dashboard siswa
    getStats() {
        const semuaMateri = this.getAllMaterials();
        const materiSaya = this.filterMateriUntukSiswa(semuaMateri);
        
        return {
            totalMaterials: materiSaya.length,
            recentMaterials: materiSaya.filter(m => {
                const satuMinggu = new Date();
                satuMinggu.setDate(satuMinggu.getDate() - 7);
                return new Date(m.createdAt) > satuMinggu;
            }).length
        };
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Cek jika user adalah siswa
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser.role === 'siswa') {
        window.siswaMateriManager = new SiswaMateriManager();
        console.log('✅ Siswa Materi Manager loaded');
    }
});