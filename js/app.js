// ============================
// Navigation
// ============================
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

// Scroll effect for navbar
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    // Update active nav link based on scroll position
    updateActiveLink();
});

function toggleMenu() {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');

    // Also toggle nav actions on mobile
    const navActions = document.querySelector('.nav-actions');
    if (navActions) {
        navActions.classList.toggle('active');
    }
}

// Close mobile menu when clicking a link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
        const navActions = document.querySelector('.nav-actions');
        if (navActions) {
            navActions.classList.remove('active');
        }
    });
});

// Update active navigation link
function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 150;

    sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');

        if (scrollPos >= top && scrollPos < top + height) {
            document.querySelectorAll('.nav-links a').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + id) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// ============================
// Modal Functions
// ============================
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function switchModal(fromId, toId) {
    closeModal(fromId);
    setTimeout(() => openModal(toId), 200);
}

// Close modal on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }
});

// ============================
// Form Handlers
// ============================
function handleRegister(e) {
    e.preventDefault();

    const firstName = document.getElementById('regFirstName').value.trim();
    const lastName = document.getElementById('regLastName').value.trim();
    const phone = document.getElementById('regPhone').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const carNumber = document.getElementById('regCarNumber').value.trim();
    const carType = document.getElementById('regCarType').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;

    // Validation
    if (password !== confirmPassword) {
        showNotification('Parollar mos kelmaydi!', 'error');
        return;
    }

    if (password.length < 6) {
        showNotification('Parol kamida 6 ta belgidan iborat bo\'lishi kerak!', 'error');
        return;
    }

    // Save to localStorage
    const users = JSON.parse(localStorage.getItem('autonavbat_users') || '[]');

    // Check if email already exists
    if (users.some(u => u.email === email)) {
        showNotification('Bu email allaqachon ro\'yxatdan o\'tgan!', 'error');
        return;
    }

    const newUser = {
        id: Date.now(),
        firstName,
        lastName,
        phone,
        email,
        carNumber,
        carType,
        password,
        registeredAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('autonavbat_users', JSON.stringify(users));

    // Add to queue
    addToQueue(newUser);

    // Close register modal and show success
    closeModal('registerModal');
    document.getElementById('registerForm').reset();

    setTimeout(() => {
        document.getElementById('successTitle').textContent = 'Tabriklaymiz!';
        document.getElementById('successMessage').textContent =
            firstName + ', siz muvaffaqiyatli ro\'yxatdan o\'tdingiz! Navbatga qo\'shildingiz.';
        openModal('successModal');
    }, 300);
}

function handleLogin(e) {
    e.preventDefault();

    const emailOrPhone = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const users = JSON.parse(localStorage.getItem('autonavbat_users') || '[]');
    const user = users.find(u =>
        (u.email === emailOrPhone || u.phone === emailOrPhone) && u.password === password
    );

    if (user) {
        closeModal('loginModal');
        document.getElementById('loginForm').reset();

        setTimeout(() => {
            document.getElementById('successTitle').textContent = 'Xush kelibsiz!';
            document.getElementById('successMessage').textContent =
                user.firstName + ', tizimga muvaffaqiyatli kirdingiz!';
            openModal('successModal');
        }, 300);
    } else {
        showNotification('Email/telefon yoki parol noto\'g\'ri!', 'error');
    }
}

function handleContact(e) {
    e.preventDefault();

    document.getElementById('contactForm').reset();
    showNotification('Xabaringiz muvaffaqiyatli yuborildi! Tez orada javob beramiz.', 'success');
}

// ============================
// Queue Management
// ============================
function addToQueue(user) {
    const queueList = document.getElementById('queueList');
    const queueItems = queueList.querySelectorAll('.queue-item');
    const nextNum = queueItems.length + 1;

    const carTypes = {
        sedan: 'Sedan',
        suv: 'SUV',
        elektro: 'Elektromobil',
        yuk: 'Yuk mashinasi',
        avtobus: 'Avtobus',
        boshqa: 'Boshqa'
    };

    const stations = ['Toshkent #1', 'Toshkent #2', 'Samarqand #1'];
    const randomStation = stations[Math.floor(Math.random() * stations.length)];

    const queueItem = document.createElement('div');
    queueItem.className = 'queue-item animate-in';
    queueItem.innerHTML = `
        <span class="queue-num">${nextNum}</span>
        <span>${user.firstName} ${user.lastName.charAt(0)}.</span>
        <span>${carTypes[user.carType] || user.carType} - ${user.carNumber}</span>
        <span>${randomStation}</span>
        <span class="status-badge waiting">Kutmoqda</span>
    `;

    queueList.appendChild(queueItem);
}

// ============================
// Notification System
// ============================
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 24px;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px 24px;
        background: ${type === 'success' ? 'rgba(16, 185, 129, 0.95)' : type === 'error' ? 'rgba(239, 68, 68, 0.95)' : 'rgba(99, 102, 241, 0.95)'};
        color: white;
        border-radius: 12px;
        font-size: 0.95rem;
        font-weight: 500;
        z-index: 3000;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        backdrop-filter: blur(10px);
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;

    const closeBtn = notification.querySelector('button');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        font-size: 1rem;
        padding: 4px;
        opacity: 0.8;
        margin-left: 8px;
    `;

    // Add animation keyframes if not already added
    if (!document.getElementById('notificationStyles')) {
        const style = document.createElement('style');
        style.id = 'notificationStyles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    // Auto remove after 4 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => notification.remove(), 300);
        }
    }, 4000);
}

// ============================
// Counter Animation
// ============================
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');

    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-count'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const update = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(update);
            } else {
                counter.textContent = target;
            }
        };

        update();
    });
}

// ============================
// Intersection Observer for animations
// ============================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';

            // Trigger counter animation when hero stats are visible
            if (entry.target.classList.contains('hero-stats')) {
                animateCounters();
            }
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.addEventListener('DOMContentLoaded', () => {
    // Animate cards on scroll
    const animateElements = document.querySelectorAll(
        '.car-card, .metan-card, .feature-card, .contact-card, .hero-stats'
    );

    animateElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = `all 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.1}s`;
        observer.observe(el);
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
});
