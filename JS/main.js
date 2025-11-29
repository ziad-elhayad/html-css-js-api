// API Configuration
const API_KEY = 'eba8b9a7199efdcb0ca1f96879b83c44';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

// DOM Elements
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const toggleSidebarContainer = document.getElementById('toggleSidebarContainer');
const toggleSidebar = document.getElementById('toggleSidebar');
const toggleIcon = document.getElementById('toggleIcon');
const moviesContainer = document.getElementById('moviesContainer');
const searchInput = document.getElementById('searchInput');
const contactSection = document.getElementById('contactSection');
const moviesSection = document.getElementById('moviesSection');
const searchSection = document.getElementById('searchSection');
const sidebarLinks = document.querySelectorAll('#sidebar a');

const contactForm = document.getElementById('contactForm');

let currentCategory = 'trending';
let searchTimeout;

// Toggle Sidebar Function (بدون overflow hidden)
function toggleSidebarMenu() {
    const isActive = sidebar.classList.contains('active');
    
    if (isActive) {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
        toggleSidebarContainer.classList.remove('active');
        toggleIcon.classList.remove('fa-times');
        toggleIcon.classList.add('fa-bars');
    } else {
        sidebar.classList.add('active');
        overlay.classList.add('active');
        toggleSidebarContainer.classList.add('active');
        toggleIcon.classList.remove('fa-bars');
        toggleIcon.classList.add('fa-times');
    }
}

// Toggle Button Click
toggleSidebar.addEventListener('click', toggleSidebarMenu);

// Overlay Click (اغلاق السايدبار)
overlay.addEventListener('click', () => {
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
    toggleSidebarContainer.classList.remove('active');
    toggleIcon.classList.remove('fa-times');
    toggleIcon.classList.add('fa-bars');
});

// API Endpoints
const endpoints = {
    trending: `${BASE_URL}/trending/all/day?api_key=${API_KEY}`,
    popular: `${BASE_URL}/movie/popular?api_key=${API_KEY}`,
    top_rated: `${BASE_URL}/movie/top_rated?api_key=${API_KEY}`,
    upcoming: `${BASE_URL}/movie/upcoming?api_key=${API_KEY}`,
    search: (query) => `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`
};

// Fetch Movies
async function fetchMovies(url) {
    try {
        moviesContainer.innerHTML = `
            <div class="loading-container">
                <div class="spinner-border" role="status"></div>
                <p class="mt-3">Loading movies...</p>
            </div>
        `;
        
        const response = await fetch(url);
        
        if (!response.ok) throw new Error('Network response was not ok');
        
        const data = await response.json();
        displayMovies(data.results);
    } catch (error) {
        moviesContainer.innerHTML = `
            <div class="loading-container">
                <i class="fas fa-exclamation-circle fa-3x text-danger mb-3"></i>
                <p>Error loading movies. Please try again later.</p>
            </div>
        `;
        console.error('Error:', error);
    }
}

// Display Movies with fade-in
function displayMovies(movies) {
    if (!movies || movies.length === 0) {
        moviesContainer.innerHTML = `
            <div class="loading-container">
                <i class="fas fa-search fa-3x mb-3" style="color: #f5c518"></i>
                <p>No movies found. Try a different search.</p>
            </div>
        `;
        return;
    }

    moviesContainer.innerHTML = movies.map(movie => {
        const title = movie.title || movie.name || 'Untitled';
        const overview = movie.overview || 'No overview available';
        const rate = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
        const date = movie.release_date || movie.first_air_date || 'Unknown';
        const poster = movie.poster_path 
            ? `${IMG_URL}${movie.poster_path}` 
            : 'https://via.placeholder.com/500x750/1a1a1a/ffffff?text=No+Image';

        return `
            <div class="col-lg-3 col-md-4 col-sm-6 movie-fade">
                <div class="movie-card">
                    <img src="${poster}" alt="${title}" class="movie-poster" loading="lazy">
                    <div class="movie-overlay">
                        <div class="movie-title">${title}</div>
                        <div class="movie-overview">${overview}</div>
                        <div class="movie-info-row">
                            <span class="movie-rating">
                                <i class="fas fa-star"></i>${rate}
                            </span>
                            <span class="movie-date">
                                <i class="far fa-calendar"></i>${date}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // fade-in animation
    const movieCards = document.querySelectorAll('.movie-fade');
    movieCards.forEach((card, index) => {
        card.style.opacity = 0;
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = 1;
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Sidebar Navigation Handler (scroll أبطأ + السايدبار مفتوح)
sidebarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const category = link.dataset.category;

        sidebarLinks.forEach(nav => nav.classList.remove('active'));
        link.classList.add('active');

        if (category === 'contact') {
            contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            currentCategory = category;
            searchInput.value = '';
            fetchMovies(endpoints[category]);

            // Scroll أبطأ
            const targetPosition = 0;
            const startPosition = window.scrollY;
            const distance = targetPosition - startPosition;
            let startTime = null;

            function scrollAnimation(currentTime) {
                if (!startTime) startTime = currentTime;
                const timeElapsed = currentTime - startTime;
                const duration = 1000; // 1000ms للبطيء
                const run = ease(timeElapsed, startPosition, distance, duration);
                window.scrollTo(0, run);
                if (timeElapsed < duration) requestAnimationFrame(scrollAnimation);
            }

            function ease(t, b, c, d) {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t + b;
                t--;
                return -c / 2 * (t * (t - 2) - 1) + b;
            }

            requestAnimationFrame(scrollAnimation);
        }

        // السايدبار **يبقى مفتوح**
    });
});

// Search Handler
searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    const query = e.target.value.trim();

    searchTimeout = setTimeout(() => {
        if (query) {
            fetchMovies(endpoints.search(query));
        } else {
            fetchMovies(endpoints[currentCategory]);
        }
    }, 500);
});

// Contact Form Validation
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const ageInput = document.getElementById('age');
const passwordInput = document.getElementById('password');
const repasswordInput = document.getElementById('repassword');

const patterns = {
    name: /^[a-zA-Z\s]{2,50}$/,
    email: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    phone: /^[\d\s+()-]{10,15}$/,
    age: /^([1-9][0-9]?|1[01][0-9]|120)$/,
    password: /^.{6,}$/
};

function validateField(input, pattern) {
    const value = input.value.trim();
    
    if (value === '') {
        input.classList.remove('is-valid');
        input.classList.add('is-invalid');
        return false;
    }
    
    if (input.id === 'repassword') {
        const isValid = value === passwordInput.value && value.length >= 6;
        if (isValid) {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
            return true;
        } else {
            input.classList.remove('is-valid');
            input.classList.add('is-invalid');
            return false;
        }
    }
    
    const isValid = pattern.test(value);

    if (isValid) {
        input.classList.remove('is-invalid');
        input.classList.add('is-valid');
        return true;
    } else {
        input.classList.remove('is-valid');
        input.classList.add('is-invalid');
        return false;
    }
}

// Real-time validation
nameInput.addEventListener('blur', () => validateField(nameInput, patterns.name));
emailInput.addEventListener('blur', () => validateField(emailInput, patterns.email));
phoneInput.addEventListener('blur', () => validateField(phoneInput, patterns.phone));
ageInput.addEventListener('blur', () => validateField(ageInput, patterns.age));
passwordInput.addEventListener('blur', () => validateField(passwordInput, patterns.password));
repasswordInput.addEventListener('blur', () => validateField(repasswordInput, patterns.password));
repasswordInput.addEventListener('input', () => {
    if (repasswordInput.value.length > 0) validateField(repasswordInput, patterns.password);
});

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameValid = validateField(nameInput, patterns.name);
    const emailValid = validateField(emailInput, patterns.email);
    const phoneValid = validateField(phoneInput, patterns.phone);
    const ageValid = validateField(ageInput, patterns.age);
    const passwordValid = validateField(passwordInput, patterns.password);
    const repasswordValid = validateField(repasswordInput, patterns.password);

    if (!nameValid || !emailValid || !phoneValid || !ageValid || !passwordValid || !repasswordValid) return;

    const successAlert = document.createElement('div');
    successAlert.className = 'alert alert-success mt-3';
    successAlert.style.backgroundColor = '#2a5934';
    successAlert.style.color = '#fff';
    successAlert.style.padding = '1rem';
    successAlert.style.borderRadius = '5px';
    successAlert.innerHTML = `
        <i class="fas fa-check-circle me-2"></i>
        <strong>Success!</strong> Your message has been sent successfully!
    `;
    contactForm.appendChild(successAlert);

    setTimeout(() => {
        contactForm.reset();
        document.querySelectorAll('.is-valid, .is-invalid').forEach(el => {
            el.classList.remove('is-valid', 'is-invalid');
        });
        successAlert.remove();
    }, 3000);
});

// Initial Load
fetchMovies(endpoints.trending);
