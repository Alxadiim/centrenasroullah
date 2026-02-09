// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    });
}

// Smooth Scrolling & Active Link
const links = document.querySelectorAll('.nav-links a');

links.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Remove active class from all links
        links.forEach(l => l.classList.remove('active'));
        
        // Add active class to clicked link
        link.classList.add('active');
        
        // Get the section id
        const sectionId = link.getAttribute('href');
        const section = document.querySelector(sectionId);
        
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
        
        // Close mobile menu
        if (navLinks.style.display === 'flex') {
            navLinks.style.display = 'none';
        }
    });
});

// Update active link on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.clientHeight;
        const sectionId = section.getAttribute('id');
        
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            links.forEach(link => link.classList.remove('active'));
            const activeLink = document.querySelector(`.nav-links a[href="#${sectionId}"]`);
            if (activeLink) {
                activeLink.classList.add('active');
            }
        }
    });
});

// Form Submission
const contactForm = document.querySelector('#contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = document.querySelector('#submitBtn');
        const originalText = submitBtn.textContent;

        // Collect values
        const payload = {
            name: document.querySelector('#name').value.trim(),
            email: document.querySelector('#email').value.trim(),
            phone: document.querySelector('#phone').value.trim(),
            service: document.querySelector('#service').value,
            message: document.querySelector('#message').value.trim()
        };

        // Simple validation
        let isValid = true;
        Object.keys(payload).forEach(k => {
            if (!payload[k]) {
                isValid = false;
                const el = document.querySelector(`#${k}`);
                if (el) el.style.borderColor = '#ff1493';
            } else {
                const el = document.querySelector(`#${k}`);
                if (el) el.style.borderColor = 'rgba(0, 212, 255, 0.3)';
            }
        });

        if (!isValid) return;

        // Indicate sending
        submitBtn.textContent = 'Envoi...';
        submitBtn.disabled = true;

        try {
            const res = await fetch('/api/send-whatsapp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error('Erreur serveur');

            const data = await res.json();

            // Success UI
            submitBtn.textContent = '✓ Message envoyé!';
            submitBtn.style.background = 'linear-gradient(135deg, #00ff00, #00cc00)';

            setTimeout(() => {
                contactForm.reset();
                submitBtn.textContent = originalText;
                submitBtn.style.background = '';
                submitBtn.disabled = false;
            }, 2000);
        } catch (err) {
            console.error(err);
            submitBtn.textContent = 'Erreur — réessayer';
            submitBtn.disabled = false;
            setTimeout(() => submitBtn.textContent = originalText, 2000);
        }
    });
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fade-in 0.8s ease forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe service cards
document.querySelectorAll('.service-card').forEach(card => {
    observer.observe(card);
});

document.querySelectorAll('.why-card').forEach(card => {
    observer.observe(card);
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 40px rgba(0, 212, 255, 0.2)';
    } else {
        navbar.style.boxShadow = '0 4px 30px rgba(0, 212, 255, 0.1)';
    }
    
    // Parallax effect for hero background only
    const heroBackground = document.querySelector('.hero-background');
    if (heroBackground && window.scrollY < 800) {
        heroBackground.style.transform = `translateY(${window.scrollY * 0.3}px)`;
    }
});

// Smooth number counting animation
function animateCounter(element, target, duration = 2000) {
    let current = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

// Initialize counters when visible
const counters = document.querySelectorAll('.why-number');
let counterStarted = false;

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !counterStarted) {
            counterStarted = true;
            counters.forEach(counter => {
                const target = parseInt(counter.textContent);
                animateCounter(counter, target);
            });
        }
    });
}, { threshold: 0.5 });

if (counters.length > 0) {
    counterObserver.observe(counters[0].parentElement);
}

// Loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '1';
});

// Console welcome message
console.log('%c🧖 Bienvenue au Centre Nasroullah! 🧖', 'font-size: 20px; font-weight: bold; color: #00d4ff;');
console.log('%cVisitez-nous: 78 330 66 66 (WhatsApp) | 75 333 66 66 (Téléphone)', 'font-size: 14px; color: #00ffaa;');
