// --- 1. หน้า Loading และ การเปลี่ยนข้อความทักทาย ---
window.onload = () => {
    setTimeout(() => {
        const loader = document.getElementById('loader');
        const mainContent = document.getElementById('main-content');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.classList.add('hidden');
                if (mainContent) mainContent.classList.remove('hidden');
            }, 500);
        }
    }, 2000);
};

const greetings = ["สวัสดี...", "你好...", "안녕하세요...", "こんにちは...", "Hello..."];
let i = 0;
const greetingEl = document.getElementById('greeting');
if (greetingEl) {
    setInterval(() => {
        greetingEl.innerText = greetings[i];
        i = (i + 1) % greetings.length;
    }, 2500);
}

// --- 2. ฟังก์ชันจัดการจำนวนสินค้าในหน้า Order ---
function changeQty(val) {
    let qtyInput = document.getElementById('qty');
    if (qtyInput) {
        let newQty = parseInt(qtyInput.value) + val;
        
        if (newQty < 1) newQty = 1;
        if (newQty > 3) newQty = 3;
        
        qtyInput.value = newQty;
        
        // อัปเดตราคารวมทุกภาษาที่มีคลาส total-price
        let totalPrice = newQty * 790;
        document.querySelectorAll('.total-price').forEach(el => {
            el.innerText = totalPrice;
        });
    }
}

// --- 3. ฟังก์ชันตรวจสอบข้อมูลหน้า Order และไปหน้าชำระเงิน ---
function goToPayment() {
    let form = document.getElementById('orderForm');
    if (form) {
        if (!form.checkValidity()) {
            alert('กรุณากรอกข้อมูลให้ครบถ้วนก่อนดำเนินการต่อ');
            form.reportValidity();
            return;
        }
    }
    
    // ดึงราคารวมจากหน้าเว็บส่งไปหน้าชำระเงิน
    let priceEl = document.querySelector('.total-price');
    if (priceEl) {
        let total = priceEl.innerText;
        sessionStorage.setItem('orderTotal', total);
    }
    
    window.location.href = 'payment.html';
}

// --- 4. การทำงานหลักเมื่อโหลดหน้าเว็บเสร็จ (DOMContentLoaded) ---
document.addEventListener("DOMContentLoaded", function() {
    // 4.1 ระบบสลับธีม (Theme & Falling Effect)
    const themeToggleBtn = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const body = document.body;
    let particleInterval = null;

    function applyTheme(theme) {
        if (theme === 'dark') {
            body.classList.add('dark-theme');
            if(themeIcon) { themeIcon.className = 'fa-solid fa-sun'; themeIcon.style.color = '#f59e0b'; }
            startFallingEffect('snow');
        } else {
            body.classList.remove('dark-theme');
            if(themeIcon) { themeIcon.className = 'fa-solid fa-moon'; themeIcon.style.color = '#94a3b8'; }
            startFallingEffect('flower');
        }
        localStorage.setItem('selectedTheme', theme);
    }

    function startFallingEffect(type) {
        if (particleInterval) clearInterval(particleInterval);
        document.querySelectorAll('.falling-particle').forEach(el => el.remove());
        const items = type === 'snow' ? ['❄', '✧', '•'] : ['🍂'];
        const colors = type === 'snow' ? ['#ffffff', '#e2e8f0', '#93c5fd'] : ['#f43f5e', '#fda4af', '#f472b6'];
        particleInterval = setInterval(() => {
            const particle = document.createElement('div');
            particle.className = 'falling-particle';
            const startLeft = Math.random() * window.innerWidth;
            const duration = Math.random() * 4 + 4;
            const fontSize = Math.random() * 12 + 10;
            particle.innerText = items[Math.floor(Math.random() * items.length)];
            particle.style.color = colors[Math.floor(Math.random() * colors.length)];
            particle.style.left = startLeft + 'px';
            particle.style.fontSize = fontSize + 'px';
            particle.style.animationDuration = duration + 's';
            document.body.appendChild(particle);
            setTimeout(() => { particle.remove(); }, duration * 1000);
        }, 300);
    }

    if(themeToggleBtn) {
        themeToggleBtn.addEventListener('click', function() {
            const currentTheme = body.classList.contains('dark-theme') ? 'light' : 'dark';
            applyTheme(currentTheme);
        });
    }
    applyTheme(localStorage.getItem('selectedTheme') || 'light');

    // 4.2 ระบบเปลี่ยนภาษาที่แก้ไขการซ่อนแสดงผลให้แม่นยำขึ้น
    const langOptions = document.querySelectorAll('.lang-option');
    
    function changeLanguage(lang) {
        localStorage.setItem('selectedLanguage', lang);
        
        // วนลูปจัดการเฉพาะแท็กที่มีคลาสภาษา เพื่อไม่ให้กระทบ input หรือองค์ประกอบอื่น
        ['th', 'ko', 'en'].forEach(l => {
            document.querySelectorAll('.lang-' + l).forEach(el => {
                if (l === lang) {
                    // ตรวจสอบลักษณะการแสดงผลเดิมว่าเป็น block หรือ inline
                    el.style.removeProperty('display');
                } else {
                    el.style.display = 'none';
                }
            });
        });
    }

    langOptions.forEach(option => {
        option.addEventListener('click', function() {
            const lang = this.getAttribute('data-lang');
            changeLanguage(lang);
        });
    });

    const savedLang = localStorage.getItem('selectedLanguage') || 'th';
    changeLanguage(savedLang);

    // 4.3 ระบบสไลด์รูปภาพหนังสือ (Book Preview Slider)
    const pages = document.querySelectorAll('.book-page-wrapper .page-img');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const indicator = document.querySelector('.page-indicator');
    let currentPageIndex = 0;

    function updateSlider() {
        if (pages.length > 0) {
            pages.forEach((page, index) => {
                if (index === currentPageIndex) { page.classList.add('active'); } 
                else { page.classList.remove('active'); }
            });
            if (indicator) {
                indicator.innerText = `${currentPageIndex + 1} / ${pages.length}`;
            }
        }
    }

    if (prevBtn && nextBtn && pages.length > 0) {
        prevBtn.addEventListener('click', () => { if (currentPageIndex > 0) { currentPageIndex--; updateSlider(); } });
        nextBtn.addEventListener('click', () => { if (currentPageIndex < pages.length - 1) { currentPageIndex++; updateSlider(); } });
        updateSlider();
    }
});