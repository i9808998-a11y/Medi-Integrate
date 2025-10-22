// App State
let currentUser = null;
let bookingData = {
    type: null,
    date: null,
    time: null,
    doctor: null,
    specialty: null
};
let currentBookingStep = 1;
let feedbackData = {
    1: null,
    2: null,
    3: null
};
let bookings = [];
let selectedPaymentOption = null;
let touchStartX = 0;
let touchEndX = 0;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showUserHome();
    }

    // Initialize calendar
    initCalendar();

    // Initialize doctors list
    initDoctorsList();

    // Add touch event listeners for swipe navigation
    addTouchListeners();

    // Show swipe hint on mobile
    if (window.innerWidth <= 768) {
        setTimeout(() => {
            document.getElementById('swipeHint').style.display = 'flex';
            setTimeout(() => {
                document.getElementById('swipeHint').style.display = 'none';
            }, 3000);
        }, 2000);
    }
});

// Touch Event Handlers for Swipe Navigation
function addTouchListeners() {
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
}

function handleTouchStart(e) {
    touchStartX = e.changedTouches[0].screenX;
}

function handleTouchEnd(e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
}

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
        const activeScreen = document.querySelector('.screen.active');
        const screenId = activeScreen.id;

        if (diff > 0) {
            // Swipe left - next screen
            handleSwipeLeft(screenId);
        } else {
            // Swipe right - previous screen
            handleSwipeRight(screenId);
        }
    }
}

function handleSwipeLeft(screenId) {
    const navigationMap = {
        'splashScreen': 'loginScreen',
        'loginScreen': 'signupScreen',
        'homeScreen': 'bookingScreen',
        'bookingScreen': getNextBookingScreen(),
        'confirmationScreen': 'paymentScreen',
        'paymentScreen': 'successScreen',
        'bookingsScreen': 'feedbackScreen',
        'settingsScreen': 'homeScreen'
    };

    const nextScreen = navigationMap[screenId];
    if (nextScreen && nextScreen !== getNextBookingScreen()) {
        showScreen(nextScreen);
    }
}

function handleSwipeRight(screenId) {
    const navigationMap = {
        'loginScreen': 'splashScreen',
        'signupScreen': 'loginScreen',
        'bookingScreen': 'homeScreen',
        'confirmationScreen': 'bookingScreen',
        'paymentScreen': 'confirmationScreen',
        'successScreen': 'homeScreen',
        'bookingsScreen': 'homeScreen',
        'feedbackScreen': 'bookingsScreen',
        'settingsScreen': 'homeScreen'
    };

    const prevScreen = navigationMap[screenId];
    if (prevScreen) {
        showScreen(prevScreen);
    }
}

function getNextBookingScreen() {
    if (currentBookingStep === 1) return 'bookingStep2';
    if (currentBookingStep === 2) return 'bookingStep3';
    return 'confirmationScreen';
}

// Screen Navigation
function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    // Show selected screen
    document.getElementById(screenId).classList.add('active');

    // Update bottom navigation if user is logged in
    if (currentUser) {
        document.getElementById('bottomNav').style.display = 'flex';
        updateActiveNav(screenId);
    }
}

// Update Active Navigation
function updateActiveNav(screenId) {
    const navMap = {
        'homeScreen': 0,
        'bookingScreen': 1,
        'bookingsScreen': 2,
        'settingsScreen': 3
    };

    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));

    const activeIndex = navMap[screenId];
    if (activeIndex !== undefined) {
        navItems[activeIndex].classList.add('active');
    }
}

function setActiveNav(element) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    element.classList.add('active');
}

// Login Function
function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showNotification('Please enter both email and password', 'error');
        return;
    }

    // Add haptic feedback if available
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }

    // In a real app, this would authenticate with a server
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showUserHome();
        showNotification('Login successful!', 'success');
        
        // Success haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate([50, 50, 50]);
        }
    } else {
        showNotification('Invalid email or password', 'error');
        
        // Error haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate(100);
        }
    }
}

// Social Login
function socialLogin(provider) {
    showNotification(`Logging in with ${provider}...`, 'success');
    
    // Simulate social login
    setTimeout(() => {
        const mockUser = {
            name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
            email: `user@${provider}.com`,
            phone: '1234567890',
            password: 'sociallogin'
        };
        
        currentUser = mockUser;
        localStorage.setItem('currentUser', JSON.stringify(mockUser));
        showUserHome();
        showNotification(`Logged in with ${provider}!`, 'success');
    }, 1500);
}

// Signup Function
function signup() {
    const name = document.getElementById('signupName').value;
    const phone = document.getElementById('signupPhone').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const termsAccepted = document.getElementById('terms').checked;

    if (!name || !phone || !email || !password) {
        showNotification('Please fill all fields', 'error');
        return;
    }

    if (!termsAccepted) {
        showNotification('Please accept the terms and conditions', 'error');
        return;
    }

    // Add haptic feedback
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }

    // In a real app, this would register with a server
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (users.find(u => u.email === email)) {
        showNotification('User with this email already exists', 'error');
        return;
    }

    const newUser = {
        name,
        phone,
        email,
        password
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    showUserHome();
    showNotification('Account created successfully!', 'success');
    
    // Success haptic feedback
    if (navigator.vibrate) {
        navigator.vibrate([50, 50, 50]);
    }
}

// Show User Home
function showUserHome() {
    document.getElementById('userInfo').style.display = 'flex';
    document.getElementById('userName').textContent = `Hello, ${currentUser.name.split(' ')[0]}`;
    document.getElementById('welcomeMessage').textContent = `Hello, ${currentUser.name} 👋`;
    showScreen('homeScreen');
    updateUpcomingAppointments();
}

// Logout Function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        document.getElementById('userInfo').style.display = 'none';
        document.getElementById('bottomNav').style.display = 'none';
        showScreen('splashScreen');
        showNotification('Logged out successfully', 'success');
    }
}

// Start Booking
function startBooking() {
    bookingData = {
        type: null,
        date: null,
        time: null,
        doctor: null,
        specialty: null
    };
    currentBookingStep = 1;
    
    document.querySelectorAll('.booking-step').forEach(step => {
        step.style.display = 'none';
    });
    document.getElementById('bookingStep1').style.display = 'block';
    
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active', 'completed');
    });
    document.getElementById('step1').classList.add('active');
    
    document.querySelectorAll('.card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('selected');
    });
    
    document.getElementById('nextStep1Btn').disabled = true;
    document.getElementById('nextStep2Btn').disabled = true;
    document.getElementById('nextStep3Btn').disabled = true;
    
    showScreen('bookingScreen');
}

// Select Appointment Type
function selectAppointmentType(type) {
    bookingData.type = type;
    
    document.querySelectorAll('#bookingStep1 .card').forEach(card => {
        card.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
    
    document.getElementById('nextStep1Btn').disabled = false;
    
    // Haptic feedback
    if (navigator.vibrate) {
        navigator.vibrate(30);
    }
}

// Next Booking Step
function nextBookingStep() {
    if (currentBookingStep === 1) {
        document.getElementById('bookingStep1').style.display = 'none';
        document.getElementById('bookingStep2').style.display = 'block';
        
        document.getElementById('step1').classList.remove('active');
        document.getElementById('step1').classList.add('completed');
        document.getElementById('step2').classList.add('active');
        
        currentBookingStep = 2;
    } else if (currentBookingStep === 2) {
        document.getElementById('bookingStep2').style.display = 'none';
        document.getElementById('bookingStep3').style.display = 'block';
        
        document.getElementById('step2').classList.remove('active');
        document.getElementById('step2').classList.add('completed');
        document.getElementById('step3').classList.add('active');
        
        loadDoctors(bookingData.type);
        currentBookingStep = 3;
    }
}

// Previous Booking Step
function previousBookingStep() {
    if (currentBookingStep === 2) {
        document.getElementById('bookingStep2').style.display = 'none';
        document.getElementById('bookingStep1').style.display = 'block';
        
        document.getElementById('step2').classList.remove('active');
        document.getElementById('step1').classList.remove('completed');
        document.getElementById('step1').classList.add('active');
        
        currentBookingStep = 1;
    } else if (currentBookingStep === 3) {
        document.getElementById('bookingStep3').style.display = 'none';
        document.getElementById('bookingStep2').style.display = 'block';
        
        document.getElementById('step3').classList.remove('active');
        document.getElementById('step2').classList.remove('completed');
        document.getElementById('step2').classList.add('active');
        
        currentBookingStep = 2;
    }
}

// Initialize Calendar
function initCalendar() {
    const calendar = document.getElementById('calendar');
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.textContent = day;
        dayHeader.style.fontWeight = 'bold';
        dayHeader.style.textAlign = 'center';
        dayHeader.style.fontSize = '14px';
        calendar.appendChild(dayHeader);
    });
    
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        calendar.appendChild(emptyDay);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;
        
        const date = new Date(currentYear, currentMonth, day);
        if (date < today) {
            dayElement.classList.add('disabled');
        } else {
            dayElement.onclick = function() {
                selectDate(day, currentMonth, currentYear);
            };
        }
        
        calendar.appendChild(dayElement);
    }
}

// Select Date
function selectDate(day, month, year) {
    document.querySelectorAll('.calendar-day').forEach(dayElement => {
        dayElement.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
    
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    bookingData.date = `${day} ${monthNames[month]} ${year}`;
    
    if (bookingData.time) {
        document.getElementById('nextStep2Btn').disabled = false;
    }
    
    // Haptic feedback
    if (navigator.vibrate) {
        navigator.vibrate(30);
    }
}

// Select Time Slot
function selectTimeSlot(time) {
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
    
    bookingData.time = time;
    
    if (bookingData.date) {
        document.getElementById('nextStep2Btn').disabled = false;
    }
    
    // Haptic feedback
    if (navigator.vibrate) {
        navigator.vibrate(30);
    }
}

// Initialize Doctors List
function initDoctorsList() {
    window.doctorsData = {
        general: [
            { name: 'Dr. John Smith', specialty: 'General Practitioner', rating: 4.5 },
            { name: 'Dr. Emily Johnson', specialty: 'General Practitioner', rating: 4.7 },
            { name: 'Dr. Michael Brown', specialty: 'General Practitioner', rating: 4.3 }
        ],
        specialist: [
            { name: 'Dr. Sarah Wilson', specialty: 'Cardiologist', rating: 4.8 },
            { name: 'Dr. Robert Davis', specialty: 'Neurologist', rating: 4.6 },
            { name: 'Dr. Lisa Anderson', specialty: 'Orthopedic', rating: 4.7 }
        ],
        emergency: [
            { name: 'Dr. James Taylor', specialty: 'Emergency Medicine', rating: 4.9 },
            { name: 'Dr. Jennifer Martinez', specialty: 'Emergency Medicine', rating: 4.8 },
            { name: 'Dr. David Garcia', specialty: 'Emergency Medicine', rating: 4.7 }
        ]
    };
}

// Load Doctors
function loadDoctors(type) {
    const doctorList = document.getElementById('doctorList');
    doctorList.innerHTML = '';
    
    const doctors = window.doctorsData[type] || [];
    
    doctors.forEach(doctor => {
        const doctorCard = document.createElement('div');
        doctorCard.className = 'card';
        doctorCard.onclick = function() {
            selectDoctor(doctor);
        };
        
        doctorCard.innerHTML = `
            <div class="card-title">${doctor.name}</div>
            <div class="card-subtitle">${doctor.specialty}</div>
            <div class="card-subtitle">Rating: ${'★'.repeat(Math.floor(doctor.rating))}${'☆'.repeat(5-Math.floor(doctor.rating))} ${doctor.rating}</div>
        `;
        
        doctorList.appendChild(doctorCard);
    });
}

// Select Doctor
function selectDoctor(doctor) {
    document.querySelectorAll('#doctorList .card').forEach(card => {
        card.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
    
    bookingData.doctor = doctor.name;
    bookingData.specialty = doctor.specialty;
    
    document.getElementById('nextStep3Btn').disabled = false;
    
    // Haptic feedback
    if (navigator.vibrate) {
        navigator.vibrate(30);
    }
}

// Confirm Booking
function confirmBooking() {
    document.getElementById('confirmDoctor').textContent = bookingData.doctor;
    document.getElementById('confirmSpecialty').textContent = bookingData.specialty;
    document.getElementById('confirmDate').textContent = bookingData.date;
    document.getElementById('confirmTime').textContent = bookingData.time;
    document.getElementById('confirmType').textContent = bookingData.type.charAt(0).toUpperCase() + bookingData.type.slice(1);
    
    showScreen('confirmationScreen');
}

// Proceed to Payment
function proceedToPayment() {
    showScreen('paymentScreen');
    
    setTimeout(() => {
        document.getElementById('paymentProgress').style.width = '50%';
    }, 500);
}

// Select Payment Option
function selectPaymentOption(option) {
    document.querySelectorAll('.payment-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
    
    selectedPaymentOption = option;
    document.getElementById('confirmPaymentBtn').disabled = false;
    
    // Haptic feedback
    if (navigator.vibrate) {
        navigator.vibrate(30);
    }
}

// Process Payment
function processPayment() {
    document.getElementById('paymentProgress').style.width = '100%';
    
    const bookingCode = `MI-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    
    const booking = {
        id: bookingCode,
        doctor: bookingData.doctor,
        specialty: bookingData.specialty,
        date: bookingData.date,
        time: bookingData.time,
        type: bookingData.type,
        paymentMethod: selectedPaymentOption,
        status: 'confirmed'
    };
    
    bookings.push(booking);
    localStorage.setItem('bookings', JSON.stringify(bookings));
    
    document.getElementById('bookingCode').textContent = bookingCode;
    document.getElementById('successDoctor').textContent = bookingData.doctor;
    document.getElementById('successDate').textContent = bookingData.date;
    document.getElementById('successTime').textContent = bookingData.time;
    
    setTimeout(() => {
        showScreen('successScreen');
        showNotification('Payment successful! Your appointment is confirmed.', 'success');
        
        // Success haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate([50, 50, 50]);
        }
    }, 1500);
}

// Update Upcoming Appointments
function updateUpcomingAppointments() {
    const upcomingAppointments = document.getElementById('upcomingAppointments');
    const savedBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    
    if (savedBookings.length === 0) {
        upcomingAppointments.innerHTML = '<p class="no-appointments">No upcoming appointments</p>';
        return;
    }
    
    upcomingAppointments.innerHTML = '';
    
    savedBookings.forEach(booking => {
        const appointmentCard = document.createElement('div');
        appointmentCard.className = 'card';
        appointmentCard.innerHTML = `
            <div class="card-title">${booking.doctor}</div>
            <div class="card-subtitle">${booking.specialty}</div>
            <div class="card-subtitle">${booking.date} at ${booking.time}</div>
            <div class="card-subtitle">Booking Code: ${booking.id}</div>
        `;
        upcomingAppointments.appendChild(appointmentCard);
    });
}

// Show Bookings
document.getElementById('bookingsScreen').addEventListener('click', function() {
    const bookingsList = document.getElementById('bookingsList');
    const savedBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    
    if (savedBookings.length === 0) {
        bookingsList.innerHTML = '<p class="no-bookings">No bookings found</p>';
        return;
    }
    
    bookingsList.innerHTML = '';
    
    savedBookings.forEach(booking => {
        const bookingCard = document.createElement('div');
        bookingCard.className = 'card';
        bookingCard.innerHTML = `
            <div class="card-title">${booking.doctor}</div>
            <div class="card-subtitle">${booking.specialty}</div>
            <div class="card-subtitle">${booking.date} at ${booking.time}</div>
            <div class="card-subtitle">Type: ${booking.type.charAt(0).toUpperCase() + booking.type.slice(1)}</div>
            <div class="card-subtitle">Payment: ${booking.paymentMethod.charAt(0).toUpperCase() + booking.paymentMethod.slice(1)}</div>
            <div class="card-subtitle">Status: ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</div>
            <div class="card-subtitle">Booking Code: ${booking.id}</div>
        `;
        bookingsList.appendChild(bookingCard);
    });
});

// Download Confirmation
function downloadConfirmation() {
    showNotification('Downloading confirmation...', 'success');
    
    setTimeout(() => {
        showNotification('Confirmation downloaded successfully!', 'success');
    }, 1500);
}

// Add to Calendar
function addToCalendar() {
    showNotification('Adding to calendar...', 'success');
    
    setTimeout(() => {
        showNotification('Added to calendar successfully!', 'success');
    }, 1500);
}

// Select Feedback
function selectFeedback(element, question, rating) {
    const feedbackOptions = element.parentElement.querySelectorAll('.feedback-face');
    feedbackOptions.forEach(option => {
        option.classList.remove('selected');
    });
    element.classList.add('selected');
    
    feedbackData[question] = rating;
    
    // Haptic feedback
    if (navigator.vibrate) {
        navigator.vibrate(30);
    }
}

// Submit Feedback
function submitFeedback() {
    if (Object.values(feedbackData).includes(null)) {
        showNotification('Please answer all questions', 'error');
        return;
    }
    
    document.getElementById('feedbackThankYou').style.display = 'block';
    showNotification('Feedback submitted successfully!', 'success');
    
    feedbackData = {
        1: null,
        2: null,
        3: null
    };
    
    setTimeout(() => {
        document.getElementById('feedbackThankYou').style.display = 'none';
        document.querySelectorAll('.feedback-face').forEach(face => {
            face.classList.remove('selected');
        });
    }, 3000);
}

// Toggle Elder Mode
function toggleElderMode() {
    const isElderMode = document.getElementById('elderModeToggle').checked;
    
    if (isElderMode) {
        document.body.classList.add('elder-mode');
        showNotification('Elder mode enabled', 'success');
    } else {
        document.body.classList.remove('elder-mode');
        showNotification('Elder mode disabled', 'success');
    }
}

// Delete Data
function deleteData() {
    if (confirm('Are you sure you want to delete all your data? This action cannot be undone.')) {
        localStorage.clear();
        currentUser = null;
        bookings = [];
        bookingData = {
            type: null,
            date: null,
            time: null,
            doctor: null,
            specialty: null
        };
        
        document.getElementById('userInfo').style.display = 'none';
        document.getElementById('bottomNav').style.display = 'none';
        showScreen('splashScreen');
        showNotification('All data deleted successfully', 'success');
    }
}

// Show Help
function showHelp() {
    showNotification('Voice commands: "Book appointment", "Show my bookings", "Help", "Go back"', 'success');
}

// Voice Functions
function startVoiceLogin() {
    showVoiceModal('Listening for login credentials...');
    
    setTimeout(() => {
        closeVoiceModal();
        document.getElementById('loginEmail').value = 'demo@example.com';
        document.getElementById('loginPassword').value = 'password';
        showNotification('Voice input completed', 'success');
    }, 3000);
}

function startVoiceSignup() {
    showVoiceModal('Listening for signup details...');
    
    setTimeout(() => {
        closeVoiceModal();
        document.getElementById('signupName').value = 'Demo User';
        document.getElementById('signupPhone').value = '1234567890';
        document.getElementById('signupEmail').value = 'demo@example.com';
        document.getElementById('signupPassword').value = 'password';
        showNotification('Voice input completed', 'success');
    }, 3000);
}

function startVoiceCommand() {
    showVoiceModal('Listening for command...');
    
    setTimeout(() => {
        closeVoiceModal();
        const commands = [
            'Book appointment',
            'Show my bookings',
            'Help',
            'Go back'
        ];
        const randomCommand = commands[Math.floor(Math.random() * commands.length)];
        
        showNotification(`Command recognized: "${randomCommand}"`, 'success');
        
        switch (randomCommand) {
            case 'Book appointment':
                if (currentUser) {
                    startBooking();
                } else {
                    showNotification('Please login first', 'error');
                }
                break;
            case 'Show my bookings':
                if (currentUser) {
                    showScreen('bookingsScreen');
                } else {
                    showNotification('Please login first', 'error');
                }
                break;
            case 'Help':
                showHelp();
                break;
            case 'Go back':
                history.back();
                break;
        }
    }, 3000);
}

function showVoiceModal(text) {
    document.getElementById('voiceText').textContent = text;
    document.getElementById('voiceModal').classList.add('active');
}

function closeVoiceModal() {
    document.getElementById('voiceModal').classList.remove('active');
}

// Notification Function
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notificationText');
    
    notificationText.textContent = message;
    notification.className = 'notification';
    if (type === 'error') {
        notification.classList.add('error');
    } else if (type === 'success') {
        notification.classList.add('success');
    }
    
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Prevent zoom on double tap
let lastTouchEnd = 0;
document.addEventListener('touchend', function (event) {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);