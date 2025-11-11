// Data Synchronization Helper - FIXED VERSION
class DataSync {
    static syncMaterials() {
        try {
            const materials1 = JSON.parse(localStorage.getItem('school_materials') || '[]');
            const materials2 = JSON.parse(localStorage.getItem('materials') || '[]');
            
            console.log('🔄 Syncing materials...');
            console.log('📚 school_materials:', materials1.length);
            console.log('📚 materials:', materials2.length);
            
            // Always prioritize school_materials
            if (materials1.length > 0) {
                localStorage.setItem('school_materials', JSON.stringify(materials1));
                localStorage.setItem('materials', JSON.stringify(materials1));
                console.log('✅ Materials synced to school_materials');
            } else if (materials2.length > 0) {
                localStorage.setItem('school_materials', JSON.stringify(materials2));
                localStorage.setItem('materials', JSON.stringify(materials2));
                console.log('✅ Materials synced from materials to school_materials');
            }
        } catch (error) {
            console.error('❌ Error syncing materials:', error);
        }
    }
    
    static syncQuizzes() {
        try {
            const quizzes1 = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
            const quizzes2 = JSON.parse(localStorage.getItem('quizzes') || '[]');
            
            console.log('🔄 Syncing quizzes...');
            console.log('📝 school_quizzes:', quizzes1.length);
            console.log('📝 quizzes:', quizzes2.length);
            
            // Always prioritize school_quizzes
            if (quizzes1.length > 0) {
                localStorage.setItem('school_quizzes', JSON.stringify(quizzes1));
                localStorage.setItem('quizzes', JSON.stringify(quizzes1));
                console.log('✅ Quizzes synced to school_quizzes');
            } else if (quizzes2.length > 0) {
                localStorage.setItem('school_quizzes', JSON.stringify(quizzes2));
                localStorage.setItem('quizzes', JSON.stringify(quizzes2));
                console.log('✅ Quizzes synced from quizzes to school_quizzes');
            }
        } catch (error) {
            console.error('❌ Error syncing quizzes:', error);
        }
    }
    
    static checkDataConsistency() {
        console.log('🔍 Checking data consistency...');
        
        const materials1 = JSON.parse(localStorage.getItem('school_materials') || '[]');
        const materials2 = JSON.parse(localStorage.getItem('materials') || '[]');
        const quizzes1 = JSON.parse(localStorage.getItem('school_quizzes') || '[]');
        const quizzes2 = JSON.parse(localStorage.getItem('quizzes') || '[]');
        
        console.log('📚 Materials - school_materials:', materials1.length);
        console.log('📚 Materials - materials:', materials2.length);
        console.log('📝 Quizzes - school_quizzes:', quizzes1.length);
        console.log('📝 Quizzes - quizzes:', quizzes2.length);
        
        const consistency = {
            materialsMatch: materials1.length === materials2.length,
            quizzesMatch: quizzes1.length === quizzes2.length,
            materialsPrimary: materials1.length >= materials2.length,
            quizzesPrimary: quizzes1.length >= quizzes2.length
        };
        
        console.log('📊 Data consistency:', consistency);
        return consistency;
    }
    
    static forceSync() {
        console.log('🔄 Forcing data sync...');
        this.syncMaterials();
        this.syncQuizzes();
        return this.checkDataConsistency();
    }
    
    static clearAllData() {
        if (confirm('Apakah Anda yakin ingin menghapus semua data? Tindakan ini tidak dapat dibatalkan!')) {
            localStorage.removeItem('school_materials');
            localStorage.removeItem('materials');
            localStorage.removeItem('school_quizzes');
            localStorage.removeItem('quizzes');
            localStorage.removeItem('quiz_results');
            console.log('🗑️ All data cleared');
            alert('Semua data berhasil dihapus!');
        }
    }
}

// Jalankan saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing Data Sync...');
    setTimeout(() => {
        DataSync.syncMaterials();
        DataSync.syncQuizzes();
        DataSync.checkDataConsistency();
    }, 1000);
});

// Global function untuk manual sync
function manualSync() {
    const result = DataSync.forceSync();
    alert(`Data sync completed!\nMaterials: ${result.materialsMatch ? 'OK' : 'INCONSISTENT'}\nQuizzes: ${result.quizzesMatch ? 'OK' : 'INCONSISTENT'}`);
}