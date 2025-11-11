// Authentication Management - FIXED VERSION

document.addEventListener('DOMContentLoaded', function() {
    console.log('🔐 Auth module loaded');
    
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        console.log('✅ Login form found');
        
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
        
        // Add demo credentials filler
        addDemoCredentialsFiller();
    }
    
    // Check if user should be redirected
    checkAutoRedirect();
});

function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    console.log('🔐 Login attempt:', { username, password, role });
    
    const authResult = authenticateUser(username, password, role);
    
    if (authResult.success) {
        const user = authResult.user;
        
        // Store current user in storage
        StorageManager.set('currentUser', user);
        Utils.showToast('Login berhasil! Mengarahkan...', 'success');
        
        console.log('✅ Login successful, redirecting to:', `${role}-dashboard.html`);
        
        // Use replace instead of href to prevent history issues
        setTimeout(() => {
            window.location.replace(`${role}-dashboard.html`);
        }, 1000);
        
    } else {
        Utils.showToast(authResult.message, 'danger');
        console.log('❌ Login failed:', authResult.message);
    }
}

function authenticateUser(username, password, role) {
    console.log('🔐 Authenticating user...');
    
    const users = StorageManager.get('users');
    
    if (!users) {
        return { success: false, message: 'Database pengguna tidak ditemukan' };
    }
    
    if (!users[username]) {
        return { success: false, message: 'Username tidak ditemukan' };
    }
    
    const user = users[username];
    console.log('✅ Found user:', user);
    
    if (user.password !== password) {
        return { success: false, message: 'Password salah' };
    }
    
    if (user.role !== role) {
        return { success: false, message: 'Peran tidak sesuai' };
    }
    
    return { success: true, user: user };
}

function checkAutoRedirect() {
    const currentUser = StorageManager.get('currentUser');
    const currentPath = window.location.pathname;
    
    console.log('🔄 Auto-redirect check:', { currentUser, currentPath });
    
    // If user is already logged in and on login page, redirect immediately
    if (currentUser && currentPath.includes('login.html')) {
        console.log('🔄 User already logged in, redirecting to dashboard...');
        window.location.replace(`${currentUser.role}-dashboard.html`);
        return;
    }
    
    // If no user but on dashboard, redirect to login
    if (!currentUser && currentPath.includes('dashboard.html')) {
        console.log('🔄 No user logged in, redirecting to login...');
        window.location.replace('login.html');
        return;
    }
}

function logout() {
    console.log('🚪 Logging out...');
    StorageManager.remove('currentUser');
    Utils.showToast('Logout berhasil!', 'info');
    
    // Use replace to prevent back button issues
    setTimeout(() => {
        window.location.replace('login.html');
    }, 1000);
}

// Helper function to fill demo credentials for testing
function addDemoCredentialsFiller() {
    // Remove existing button if any
    const existingBtn = document.querySelector('.demo-credentials-btn');
    if (existingBtn) existingBtn.remove();
    
    const demoButton = document.createElement('button');
    demoButton.type = 'button';
    demoButton.className = 'btn btn-outline-secondary btn-sm w-100 mt-2 demo-credentials-btn';
    demoButton.textContent = 'Isi Kredensial Demo';
    demoButton.onclick = fillDemoCredentials;
    
    const form = document.getElementById('loginForm');
    if (form) {
        form.parentNode.insertBefore(demoButton, form.nextSibling);
    }
}

function fillDemoCredentials() {
    const roleSelect = document.getElementById('role');
    const selectedRole = roleSelect.value;
    
    if (!selectedRole) {
        Utils.showToast('Pilih peran terlebih dahulu', 'warning');
        return;
    }
    
    let username, password;
    
    switch(selectedRole) {
        case 'admin':
            username = 'admin';
            password = 'admin123';
            break;
        case 'guru':
            username = 'guru1';
            password = 'guru123';
            break;
        case 'siswa':
            username = 'siswa1';
            password = 'siswa123';
            break;
        default:
            return;
    }
    
    document.getElementById('username').value = username;
    document.getElementById('password').value = password;
    
    Utils.showToast('Kredensial demo telah diisi', 'info');
}

// Export for global access
window.logout = logout;
window.authenticateUser = authenticateUser;