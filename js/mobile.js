// Enhanced Mobile Sidebar Functionality - FINAL VERSION
console.log('🔄 Mobile JS Loading...');

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM Ready - Initializing mobile menu');
    
    // 1. Dapatkan elemen penting
    // Gunakan .navbar-toggler sebagai pemicu utama (Tombol Hamburger di Navbar)
    const sidebarToggle = document.querySelector('.navbar-toggler'); 
    const sidebar = document.querySelector('.sidebar');
    let sidebarOverlay = document.getElementById('sidebarOverlay');

    // 2. Buat Overlay jika tidak ada di HTML
    if (!sidebarOverlay && sidebar && sidebar.parentNode) {
        console.log('⚠️ Overlay not found, creating one...');
        sidebarOverlay = document.createElement('div');
        sidebarOverlay.id = 'sidebarOverlay';
        sidebarOverlay.className = 'sidebar-overlay';
        
        // Sisipkan setelah sidebar di DOM
        sidebar.parentNode.insertBefore(sidebarOverlay, sidebar.nextSibling);
        console.log('✅ Overlay created and inserted');
    }

    // 3. Tambahkan event listener untuk Toggle Sidebar
    if (sidebarToggle && sidebar && sidebarOverlay) {
        console.log('🎯 Adding sidebar toggle event listener to .navbar-toggler');
        
        const toggleSidebar = (e) => {
             // Pastikan tombol hamburger tidak mengaktifkan fungsi default Bootstrap (jika ada)
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            
            sidebar.classList.toggle('show');
            sidebarOverlay.classList.toggle('show');
            
            console.log('📱 Sidebar state:', sidebar.classList.contains('show') ? 'OPEN' : 'CLOSED');
        };

        // Event listener pada tombol hamburger
        sidebarToggle.addEventListener('click', toggleSidebar);
        
        // 4. Tutup sidebar saat klik Overlay
        sidebarOverlay.addEventListener('click', toggleSidebar);

        // 5. Tutup sidebar saat klik Link (mobile only)
        const sidebarLinks = document.querySelectorAll('.sidebar .nav-link');
        sidebarLinks.forEach(link => {
            link.addEventListener('click', function() {
                // Tutup hanya jika di layar kecil
                if (window.innerWidth < 992) {
                    console.log('📱 Closing sidebar after link click');
                    toggleSidebar();
                }
            });
        });

        // 6. Tutup sidebar saat Resize ke Desktop
        window.addEventListener('resize', function() {
            if (window.innerWidth >= 992) {
                // Hapus kelas .show untuk menghindari konflik tampilan desktop
                sidebar.classList.remove('show');
                sidebarOverlay.classList.remove('show');
            }
        });
        
    } else {
        console.error('❌ FATAL: Sidebar, Toggler, or Overlay element not found.');
    }
    
    console.log('✅ Mobile menu initialization complete');
});