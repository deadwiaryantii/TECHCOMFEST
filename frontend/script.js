let currentUser = null;
let stream = null;
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    checkAuthStatus();
});

function initializeApp() {
    const userData = localStorage.getItem('greentera_user');
    if (userData) {
        currentUser = JSON.parse(userData);
        updateUIForLoggedInUser();
    }
    
    initializeCalendar();
    
    if (currentUser) {
        loadDashboardData();
        loadWasteHistory();
        loadVoucherHistory();
        loadEducationArticles();
        loadEducationQuizzes();
        loadLeaderboard();
    }
}

function setupEventListeners() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            showPage(page);
            
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    document.getElementById('login-btn').addEventListener('click', showLoginModal);
    document.getElementById('register-btn').addEventListener('click', showRegisterModal);
    
    document.querySelectorAll('.modal .close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    document.getElementById('switch-to-register').addEventListener('click', function(e) {
        e.preventDefault();
        document.getElementById('login-modal').style.display = 'none';
        document.getElementById('register-modal').style.display = 'flex';
    });
    
    document.getElementById('switch-to-login').addEventListener('click', function(e) {
        e.preventDefault();
        document.getElementById('register-modal').style.display = 'none';
        document.getElementById('login-modal').style.display = 'flex';
    });
    
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    
    document.querySelectorAll('.quick-action-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.getAttribute('data-action');
            handleQuickAction(action);
        });
    });
    
    document.getElementById('prev-month').addEventListener('click', navigateCalendar);
    document.getElementById('next-month').addEventListener('click', navigateCalendar);
    
    document.querySelectorAll('.waste-management-tabs .tab-btn').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            switchWasteTab(tabId);
        });
    });
    
    document.getElementById('manual-deposit-form').addEventListener('submit', handleManualDeposit);
    
    document.getElementById('start-camera').addEventListener('click', startCamera);
    document.getElementById('capture-waste').addEventListener('click', captureWaste);
    document.getElementById('simulate-scan').addEventListener('click', simulateScan);
    
    document.getElementById('claim-tree-btn').addEventListener('click', claimTreeBonus);
    document.getElementById('claim-tree-large').addEventListener('click', claimTreeBonus);
    
    document.querySelectorAll('.education-tabs .tab-btn').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            switchEducationTab(tabId);
        });
    });
    
    document.querySelectorAll('.redeem-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const voucherType = this.getAttribute('data-voucher');
            redeemVoucher(voucherType);
        });
    });
    
    document.querySelectorAll('.leaderboard-tabs .tab-btn').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            switchLeaderboardTab(tabId);
        });
    });
    
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
}

function checkAuthStatus() {
    if (currentUser) {
        document.querySelector('.auth-buttons').style.display = 'none';
    } else {
        document.querySelector('.auth-buttons').style.display = 'flex';
    }
}

function updateUIForLoggedInUser() {
    if (currentUser) {
        document.querySelector('.auth-buttons').style.display = 'none';
    }
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    document.getElementById(pageId).classList.add('active');
    
    if (pageId === 'dashboard' && currentUser) {
        loadDashboardData();
    } else if (pageId === 'waste-management' && currentUser) {
        loadWasteHistory();
    } else if (pageId === 'eco-tree' && currentUser) {
        updateEcoTreeDisplay();
    } else if (pageId === 'education' && currentUser) {
        loadEducationArticles();
        loadEducationQuizzes();
    } else if (pageId === 'vouchers' && currentUser) {
        loadVoucherHistory();
        updatePointsBalance();
    } else if (pageId === 'leaderboard' && currentUser) {
        loadLeaderboard();
    } else if (pageId === 'profile' && currentUser) {
        loadProfileData();
    }
}

function showLoginModal() {
    document.getElementById('login-modal').style.display = 'flex';
}

function showRegisterModal() {
    document.getElementById('register-modal').style.display = 'flex';
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('greentera_user', JSON.stringify(currentUser));
            document.getElementById('login-modal').style.display = 'none';
            document.getElementById('login-form').reset();
            updateUIForLoggedInUser();
            loadDashboardData();
            showPage('dashboard');
            
            document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
            document.querySelector('[data-page="dashboard"]').classList.add('active');
        } else {
            alert('Login gagal: ' + data.message);
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Terjadi kesalahan saat login');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const location = document.getElementById('register-location').value;
    
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password, location })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Registrasi berhasil! Silakan login.');
            document.getElementById('register-modal').style.display = 'none';
            document.getElementById('register-form').reset();
            showLoginModal();
        } else {
            alert('Registrasi gagal: ' + data.message);
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('Terjadi kesalahan saat registrasi');
    }
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('greentera_user');
    document.querySelector('.auth-buttons').style.display = 'flex';
    showPage('dashboard');
    
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelector('[data-page="dashboard"]').classList.add('active');
}

async function loadDashboardData() {
    if (!currentUser) return;
    
    try {
        const response = await fetch('/api/dashboard');
        const data = await response.json();
        
        if (data.success) {
            const dashboard = data.dashboard;
            
            document.getElementById('total-points').textContent = dashboard.points;
            document.getElementById('user-level').textContent = dashboard.level;
            document.getElementById('total-waste').textContent = dashboard.total_waste + ' kg';
            document.getElementById('trees-grown').textContent = dashboard.trees_grown;
            document.getElementById('streak').textContent = dashboard.streak + ' hari';
            
            document.getElementById('eco-xp').textContent = dashboard.eco_xp;
            document.getElementById('tree-stage').textContent = getTreeStageName(dashboard.tree_stage);
            
            updateTreeVisualization(dashboard.eco_xp, dashboard.tree_stage);
            
            const claimButton = document.getElementById('claim-tree-btn');
            if (dashboard.eco_xp >= 1000 && dashboard.tree_stage !== 'seed') {
                claimButton.disabled = false;
            } else {
                claimButton.disabled = true;
            }
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

function initializeCalendar() {
    renderCalendar(currentMonth, currentYear);
}

function renderCalendar(month, year) {
    const calendarGrid = document.getElementById('calendar-grid');
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                       'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    
    document.getElementById('current-month').textContent = `${monthNames[month]} ${year}`;
    
    calendarGrid.innerHTML = '';
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'calendar-day';
        calendarGrid.appendChild(emptyCell);
    }
    
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        dayCell.textContent = day;
        
        if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            dayCell.classList.add('today');
        }
        
        if (Math.random() > 0.7) {
            dayCell.classList.add('active');
        }
        
        calendarGrid.appendChild(dayCell);
    }
}

function navigateCalendar(e) {
    if (e.target.closest('#prev-month')) {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
    } else if (e.target.closest('#next-month')) {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
    }
    
    renderCalendar(currentMonth, currentYear);
}

function handleQuickAction(action) {
    switch (action) {
        case 'scan-waste':
            showPage('waste-management');
            switchWasteTab('scan-waste');
            break;
        case 'manual-deposit':
            showPage('waste-management');
            switchWasteTab('manual-deposit');
            break;
        case 'education':
            showPage('education');
            break;
        case 'redeem-voucher':
            showPage('vouchers');
            break;
    }
}

function switchWasteTab(tabId) {
    document.querySelectorAll('.waste-management-tabs .tab-btn').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    
    document.querySelectorAll('#waste-management .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabId}-tab`).classList.add('active');
}

async function startCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        const cameraPreview = document.getElementById('camera-preview');
        cameraPreview.innerHTML = '<video autoplay playsinline></video>';
        const video = cameraPreview.querySelector('video');
        video.srcObject = stream;
        
        document.getElementById('capture-waste').disabled = false;
    } catch (error) {
        console.error('Error accessing camera:', error);
        document.getElementById('camera-preview').innerHTML = '<p>Tidak dapat mengakses kamera. Pastikan Anda memberikan izin akses kamera.</p>';
    }
}

function captureWaste() {
    simulateScan();
}

function simulateScan() {
    const wasteTypes = ['organic', 'plastic', 'metal', 'paper'];
    const randomType = wasteTypes[Math.floor(Math.random() * wasteTypes.length)];
    const randomAmount = (Math.random() * 2 + 0.1).toFixed(1);
    
    const scanResults = document.getElementById('scan-results');
    scanResults.innerHTML = `
        <h4>Hasil Scan Sampah</h4>
        <p>Jenis: ${getWasteTypeName(randomType)}</p>
        <p>Kategori: ${getWasteCategory(randomType)}</p>
        <p>Jumlah: ${randomAmount} kg</p>
        <p>Info: ${getWasteInfo(randomType)}</p>
        <button class="btn btn-primary" id="confirm-deposit" data-type="${randomType}" data-amount="${randomAmount}">Jadikan Setoran</button>
    `;
    
    document.getElementById('confirm-deposit').addEventListener('click', function() {
        const type = this.getAttribute('data-type');
        const amount = parseFloat(this.getAttribute('data-amount'));
        submitWasteDeposit(type, amount, true);
    });
}

async function submitWasteDeposit(wasteType, amount, isScan = false) {
    if (!currentUser) return;
    
    try {
        const endpoint = isScan ? '/api/waste/scan' : '/api/waste/deposit';
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ waste_type: wasteType, amount })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert(`Setoran berhasil! Anda mendapatkan ${data.points_earned} poin.`);
            
            currentUser.points += data.points_earned;
            currentUser.total_waste += amount;
            localStorage.setItem('greentera_user', JSON.stringify(currentUser));
            
            loadDashboardData();
            loadWasteHistory();
            
            if (data.tree_ready) {
                alert('Pohon Hijau Anda sudah siap dipanen! Klaim bonus poin sekarang.');
                updateEcoTreeDisplay();
            }
            
            if (isScan) {
                document.getElementById('scan-results').innerHTML = '';
            } else {
                document.getElementById('manual-deposit-form').reset();
            }
        } else {
            alert('Gagal menyimpan setoran: ' + data.message);
        }
    } catch (error) {
        console.error('Error submitting waste deposit:', error);
        alert('Terjadi kesalahan saat menyimpan setoran');
    }
}

function handleManualDeposit(e) {
    e.preventDefault();
    
    const wasteType = document.getElementById('waste-type').value;
    const amount = parseFloat(document.getElementById('waste-amount').value);
    
    if (!wasteType || !amount) {
        alert('Harap pilih jenis sampah dan isi jumlah/berat');
        return;
    }
    
    submitWasteDeposit(wasteType, amount, false);
}

async function loadWasteHistory() {
    if (!currentUser) return;
    
    try {
        const response = await fetch('/api/waste/history');
        const data = await response.json();
        
        if (data.success) {
            const historyBody = document.getElementById('deposit-history-body');
            historyBody.innerHTML = '';
            
            if (data.deposits.length === 0) {
                historyBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Belum ada riwayat setoran</td></tr>';
                return;
            }
            
            data.deposits.forEach(deposit => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${formatDate(deposit.deposit_date)}</td>
                    <td>${getWasteTypeName(deposit.waste_type)}</td>
                    <td>${deposit.amount} kg</td>
                    <td>${deposit.points_earned} poin</td>
                `;
                historyBody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error loading waste history:', error);
    }
}

function updateEcoTreeDisplay() {
    if (!currentUser) return;
    
    loadDashboardData();
}

async function claimTreeBonus() {
    if (!currentUser) return;
    
    try {
        const response = await fetch('/api/eco-tree/claim', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert(`Bonus pohon berhasil diklaim! Anda mendapatkan ${data.bonus_points} poin tambahan.`);
            
            currentUser.points += data.bonus_points;
            currentUser.trees_grown = data.trees_grown;
            localStorage.setItem('greentera_user', JSON.stringify(currentUser));
            
            loadDashboardData();
            updateEcoTreeDisplay();
        } else {
            alert('Gagal mengklaim bonus: ' + data.message);
        }
    } catch (error) {
        console.error('Error claiming tree bonus:', error);
        alert('Terjadi kesalahan saat mengklaim bonus');
    }
}

function switchEducationTab(tabId) {
    document.querySelectorAll('.education-tabs .tab-btn').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    
    document.querySelectorAll('#education .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabId}-tab`).classList.add('active');
}

async function loadEducationArticles() {
    try {
        const response = await fetch('/api/education/articles');
        const data = await response.json();
        
        if (data.success) {
            const articlesContainer = document.getElementById('articles-container');
            articlesContainer.innerHTML = '';
            
            data.articles.forEach(article => {
                const articleCard = document.createElement('div');
                articleCard.className = 'article-card';
                articleCard.innerHTML = `
                    <h4>${article.title}</h4>
                    <p>${article.content}</p>
                    <p class="article-category">Kategori: ${article.category}</p>
                `;
                articlesContainer.appendChild(articleCard);
            });
        }
    } catch (error) {
        console.error('Error loading education articles:', error);
    }
}

async function loadEducationQuizzes() {
    try {
        const response = await fetch('/api/education/quizzes');
        const data = await response.json();
        
        if (data.success) {
            const quizzesContainer = document.getElementById('quizzes-container');
            quizzesContainer.innerHTML = '';
            
            data.quizzes.forEach(quiz => {
                const quizCard = document.createElement('div');
                quizCard.className = 'quiz-card';
                quizCard.innerHTML = `
                    <h4>${quiz.question}</h4>
                    <div class="quiz-options">
                        ${quiz.options.map((option, index) => `
                            <div class="quiz-option" data-quiz-id="${quiz.id}" data-answer="${option}">
                                ${option}
                            </div>
                        `).join('')}
                    </div>
                    <div class="quiz-result" id="quiz-result-${quiz.id}" style="display: none;"></div>
                `;
                quizzesContainer.appendChild(quizCard);
            });
            
            document.querySelectorAll('.quiz-option').forEach(option => {
                option.addEventListener('click', handleQuizAnswer);
            });
        }
    } catch (error) {
        console.error('Error loading education quizzes:', error);
    }
}

async function handleQuizAnswer() {
    if (!currentUser) {
        alert('Silakan login untuk mengikuti kuis');
        return;
    }
    
    const quizId = this.getAttribute('data-quiz-id');
    const answer = this.getAttribute('data-answer');
    
    this.parentElement.querySelectorAll('.quiz-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    this.classList.add('selected');
    
    try {
        const response = await fetch('/api/education/quiz/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quiz_id: quizId, answer })
        });
        
        const data = await response.json();
        
        const resultElement = document.getElementById(`quiz-result-${quizId}`);
        resultElement.style.display = 'block';
        
        if (data.correct) {
            resultElement.textContent = `Jawaban benar! Anda mendapatkan ${data.points_earned} poin.`;
            resultElement.className = 'quiz-result correct';
            
            currentUser.points += data.points_earned;
            localStorage.setItem('greentera_user', JSON.stringify(currentUser));
            
            if (document.getElementById('vouchers').classList.contains('active')) {
                updatePointsBalance();
            }
        } else {
            resultElement.textContent = `Jawaban salah. Jawaban yang benar: ${data.correct_answer}`;
            resultElement.className = 'quiz-result incorrect';
        }
    } catch (error) {
        console.error('Error submitting quiz answer:', error);
        alert('Terjadi kesalahan saat mengirim jawaban');
    }
}

function updatePointsBalance() {
    if (!currentUser) return;
    
    document.getElementById('points-balance').textContent = currentUser.points;
}

async function redeemVoucher(voucherType) {
    if (!currentUser) {
        alert('Silakan login untuk menukar voucher');
        return;
    }
    
    if (!confirm('Apakah Anda yakin ingin menukar poin untuk voucher ini?')) {
        return;
    }
    
    try {
        const response = await fetch('/api/vouchers/redeem', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ voucher_type: voucherType })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert(`Voucher berhasil ditukar! Kode voucher: ${data.voucher_code}. Poin digunakan: ${data.points_used}`);
            
            currentUser.points -= data.points_used;
            localStorage.setItem('greentera_user', JSON.stringify(currentUser));
            
            loadVoucherHistory();
            updatePointsBalance();
            
            if (document.getElementById('dashboard').classList.contains('active')) {
                loadDashboardData();
            }
        } else {
            alert('Gagal menukar voucher: ' + data.message);
        }
    } catch (error) {
        console.error('Error redeeming voucher:', error);
        alert('Terjadi kesalahan saat menukar voucher');
    }
}

async function loadVoucherHistory() {
    if (!currentUser) return;
    
    try {
        const response = await fetch('/api/vouchers/history');
        const data = await response.json();
        
        if (data.success) {
            const historyBody = document.getElementById('voucher-history-body');
            historyBody.innerHTML = '';
            
            if (data.vouchers.length === 0) {
                historyBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Belum ada riwayat penukaran voucher</td></tr>';
                return;
            }
            
            data.vouchers.forEach(voucher => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${formatDate(voucher.redeem_date)}</td>
                    <td>Voucher Pulsa ${voucher.nominal.toLocaleString()}</td>
                    <td>${voucher.voucher_code}</td>
                    <td>${voucher.points_used} poin</td>
                `;
                historyBody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error loading voucher history:', error);
    }
}

function switchLeaderboardTab(tabId) {
    document.querySelectorAll('.leaderboard-tabs .tab-btn').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    
    document.querySelectorAll('#leaderboard .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabId}-tab`).classList.add('active');
    
    loadLeaderboard(tabId);
}

async function loadLeaderboard(timeframe = 'weekly') {
    try {
        const response = await fetch('/api/leaderboard');
        const data = await response.json();
        
        if (data.success) {
            const leaderboardId = `${timeframe}-leaderboard`;
            const leaderboardElement = document.getElementById(leaderboardId);
            leaderboardElement.innerHTML = '';
            
            if (data.leaderboard.length === 0) {
                leaderboardElement.innerHTML = '<p>Belum ada data leaderboard</p>';
                return;
            }
            
            data.leaderboard.forEach((user, index) => {
                const rank = index + 1;
                const leaderboardItem = document.createElement('div');
                leaderboardItem.className = 'leaderboard-item';
                leaderboardItem.innerHTML = `
                    <div class="leaderboard-rank">${rank}</div>
                    <div class="leaderboard-info">
                        <div class="leaderboard-name">${user.name}</div>
                        <div class="leaderboard-stats">
                            <span>Level: ${user.level}</span>
                            <span>Sampah: ${user.total_waste} kg</span>
                            <span>Pohon: ${user.trees_grown}</span>
                        </div>
                    </div>
                    <div class="leaderboard-points">${user.points} poin</div>
                `;
                leaderboardElement.appendChild(leaderboardItem);
            });
        }
    } catch (error) {
        console.error('Error loading leaderboard:', error);
    }
}

function loadProfileData() {
    if (!currentUser) return;
    
    document.getElementById('profile-name').textContent = currentUser.name;
    document.getElementById('profile-email').textContent = currentUser.email;
    document.getElementById('profile-location').textContent = currentUser.location;
    document.getElementById('profile-level').textContent = currentUser.level;
    document.getElementById('profile-points').textContent = currentUser.points;
    document.getElementById('profile-waste').textContent = currentUser.total_waste + ' kg';
    document.getElementById('profile-trees').textContent = currentUser.trees_grown;
}

function getWasteTypeName(type) {
    const types = {
        'organic': 'Sampah Organik',
        'plastic': 'Sampah Plastik',
        'metal': 'Sampah Logam',
        'paper': 'Sampah Kertas'
    };
    return types[type] || type;
}

function getWasteCategory(type) {
    const categories = {
        'organic': 'Organik',
        'plastic': 'Anorganik Plastik',
        'metal': 'Anorganik Logam',
        'paper': 'Anorganik Kertas'
    };
    return categories[type] || 'Tidak Diketahui';
}

function getWasteInfo(type) {
    const info = {
        'organic': 'Dapat diolah menjadi kompos atau pupuk organik.',
        'plastic': 'Dapat didaur ulang menjadi produk baru. Hindari membakar plastik.',
        'metal': 'Dapat dilebur dan didaur ulang. Nilai ekonomis tinggi.',
        'paper': 'Dapat didaur ulang menjadi kertas baru atau produk kertas lainnya.'
    };
    return info[type] || 'Informasi tidak tersedia.';
}

function getTreeStageName(stage) {
    const stages = {
        'seed': 'Bibit',
        'sprout': 'Tunas',
        'small': 'Pohon Kecil',
        'medium': 'Pohon Sedang',
        'large': 'Pohon Lebat'
    };
    return stages[stage] || stage;
}

function updateTreeVisualization(ecoXp, treeStage) {
    const progress = Math.min(ecoXp / 1000, 1);
    const progressFill = document.getElementById('eco-progress-fill');
    const progressText = document.getElementById('eco-progress-text');
    
    if (progressFill) {
        progressFill.style.width = `${progress * 100}%`;
    }
    
    if (progressText) {
        progressText.textContent = `${ecoXp}/1000 Eco XP`;
    }
    
    const treeStageElement = document.getElementById('tree-stage-large');
    if (treeStageElement) {
        treeStageElement.textContent = getTreeStageName(treeStage);
    }
    
    const treeVisualization = document.getElementById('tree-visualization');
    const treeVisualizationLarge = document.getElementById('tree-visualization-large');
    
    let treeIcon = '🌱';
    if (treeStage === 'sprout') treeIcon = '🌿';
    else if (treeStage === 'small') treeIcon = '🪴';
    else if (treeStage === 'medium') treeIcon = '🌳';
    else if (treeStage === 'large') treeIcon = '🌲';
    
    if (treeVisualization) {
        treeVisualization.textContent = treeIcon;
    }
    
    if (treeVisualizationLarge) {
        treeVisualizationLarge.textContent = treeIcon;
    }
    
    const claimButtons = document.querySelectorAll('#claim-tree-btn, #claim-tree-large');
    claimButtons.forEach(button => {
        if (ecoXp >= 1000 && treeStage !== 'seed') {
            button.disabled = false;
        } else {
            button.disabled = true;
        }
    });
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}