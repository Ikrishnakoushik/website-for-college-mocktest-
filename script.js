document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Navigation Toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navButtons = document.querySelector('.nav-buttons');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('nav-active');
            navButtons.classList.toggle('nav-active');

            // Toggle hamburger icon between bars and times
            if (hamburger.innerHTML === '☰') {
                hamburger.innerHTML = '✕';
            } else {
                hamburger.innerHTML = '☰';
            }
        });
    }

    // 2. Scroll Reveal Animation using Intersection Observer
    const revealElements = document.querySelectorAll('.reveal');

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    };

    const revealOptions = {
        threshold: 0.15, // Trigger when 15% visible
        rootMargin: "0px 0px -50px 0px" // Trigger slightly before it comes into full view
    };

    const revealObserver = new IntersectionObserver(revealCallback, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // 3. Dynamic Navbar Background on Scroll
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.background = 'rgba(3, 7, 18, 0.85)';
            header.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.5)';
        } else {
            header.style.background = 'var(--glass-bg)';
            header.style.boxShadow = 'none';
        }
    });

    // 4. Multi-Step Admissions Form Logic
    const admissionForm = document.getElementById('admission-form');
    if (admissionForm) {
        let currentStep = 1;
        const totalSteps = 3;

        // Next Buttons
        const nextBtns = admissionForm.querySelectorAll('.btn-next');
        nextBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Basic HTML5 validation trigger for the current step
                const currentStepDiv = document.getElementById(`step${currentStep}`);
                const inputs = currentStepDiv.querySelectorAll('input[required], select[required]');
                let isValid = true;
                inputs.forEach(input => {
                    if (!input.checkValidity()) {
                        input.reportValidity();
                        isValid = false;
                    }
                });

                if (isValid && currentStep < totalSteps) {
                    currentStepDiv.classList.remove('active');
                    currentStep++;
                    document.getElementById(`step${currentStep}`).classList.add('active');
                    updateProgressBar(currentStep);

                    // If moving to review step, populate review data
                    if (currentStep === 3) {
                        document.getElementById('review-name').textContent = document.getElementById('fname').value + ' ' + document.getElementById('lname').value;
                        document.getElementById('review-email').textContent = document.getElementById('email').value;
                        let programSelect = document.getElementById('program');
                        document.getElementById('review-program').textContent = programSelect.options[programSelect.selectedIndex].text;
                    }
                }
            });
        });

        // Previous Buttons
        const prevBtns = admissionForm.querySelectorAll('.btn-prev');
        prevBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (currentStep > 1) {
                    document.getElementById(`step${currentStep}`).classList.remove('active');
                    currentStep--;
                    document.getElementById(`step${currentStep}`).classList.add('active');
                    updateProgressBar(currentStep);
                }
            });
        });

        // Form Submission (Simulate saving profile and redirect)
        admissionForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const fname = document.getElementById('fname').value;
            const lname = document.getElementById('lname').value;
            const phone = document.getElementById('phone').value;
            const program = document.getElementById('program').value;

            let users = JSON.parse(localStorage.getItem('qisUsers') || '[]');
            const existingUserIndex = users.findIndex(u => u.email === email);

            const userObj = {
                fname, lname, email, phone, program, password,
                applicationStatus: 'Under Review'
            };

            if (existingUserIndex >= 0) {
                users[existingUserIndex] = { ...users[existingUserIndex], ...userObj };
            } else {
                users.push(userObj);
            }

            localStorage.setItem('qisUsers', JSON.stringify(users));

            const userState = { isAuthenticated: true, user: userObj };
            localStorage.setItem('qisAppState', JSON.stringify(userState));

            window.location.href = 'profile.html';
        });

        function updateProgressBar(step) {
            const progressLine = document.getElementById('form-progress');
            const indicators = document.querySelectorAll('.step-indicator');

            if (step === 1) progressLine.style.width = '0%';
            if (step === 2) progressLine.style.width = '50%';
            if (step === 3) progressLine.style.width = '100%';

            indicators.forEach((ind, index) => {
                if (index < step) {
                    ind.style.background = 'var(--primary-color)';
                    ind.style.borderColor = 'var(--primary-color)';
                    ind.style.color = '#fff';
                } else {
                    ind.style.background = '#1f2937';
                    ind.style.borderColor = 'var(--glass-border)';
                    ind.style.color = 'var(--text-muted)';
                }
            });
        }
    }

    // 5. Global Authentication State UI Check
    const authButtonsContainer = document.querySelector('.nav-buttons');
    if (authButtonsContainer && !window.location.href.includes('profile.html')) {
        const userState = JSON.parse(localStorage.getItem('qisAppState'));
        if (userState && userState.isAuthenticated) {
            authButtonsContainer.innerHTML = `
                <a href="profile.html" class="btn btn-outline" style="border-color: var(--primary-color); display:flex; align-items:center; gap:0.5rem;">
                    <span style="font-size:1.1rem;">👤</span> Setup Dashboard
                </a>
            `;
        }
    }

    // 6. Sign Up Form Logic
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fname = document.getElementById('fname').value;
            const lname = document.getElementById('lname').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            let users = JSON.parse(localStorage.getItem('qisUsers') || '[]');

            if (users.some(u => u.email === email)) {
                alert("An account with this email already exists! Please Sign In.");
                return;
            }

            const newUser = { fname, lname, email, password, applicationStatus: 'Not Applied' };
            users.push(newUser);
            localStorage.setItem('qisUsers', JSON.stringify(users));

            localStorage.setItem('qisAppState', JSON.stringify({ isAuthenticated: true, user: newUser }));

            document.getElementById('signup-message').style.display = 'block';
            setTimeout(() => {
                window.location.href = 'profile.html';
            }, 1500);
        });
    }

    // 7. Sign In Form Logic
    const signinForm = document.getElementById('signin-form');
    if (signinForm) {
        signinForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            let users = JSON.parse(localStorage.getItem('qisUsers') || '[]');
            const matchedUser = users.find(u => u.email === email && u.password === password);

            if (matchedUser) {
                localStorage.setItem('qisAppState', JSON.stringify({ isAuthenticated: true, user: matchedUser }));
                window.location.href = 'profile.html';
            } else {
                document.getElementById('signin-error').style.display = 'block';
            }
        });
    }

    // Auth Logout logic globally
    document.body.addEventListener('click', (e) => {
        if (e.target.id === 'logout-btn') {
            localStorage.removeItem('qisAppState');
            window.location.href = 'index.html';
        }
    });
});
