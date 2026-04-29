// data.js - локальное хранилище данных

// Инициализация данных
let localData = {
    users: [],
    services: [],
    masters: [],
    masterServices: [],
    appointments: [],
    statuses: [],
    reviews: [],
    payments: []
};

// Загрузка сохраненных данных
function loadData() {
    const saved = localStorage.getItem('sympatyaga_data');
    if (saved) {
        localData = JSON.parse(saved);
    } else {
        initDefaultData();
    }
}

// Сохранение данных
function saveData() {
    localStorage.setItem('sympatyaga_data', JSON.stringify(localData));
}

// Начальные данные (только если нет сохраненных)
function initDefaultData() {
    // Статусы
    localData.statuses = [
        { id: 1, code: 'pending', name: 'Ожидание' },
        { id: 2, code: 'confirmed', name: 'Подтверждена' },
        { id: 3, code: 'completed', name: 'Завершена' },
        { id: 4, code: 'canceled', name: 'Отменена' }
    ];
    
    // Услуги
    localData.services = [
        { id: 1, name: 'Женская стрижка', description: 'Стрижка любой сложности', price: 1500, duration: 60, category: 'стрижки', is_active: true },
        { id: 2, name: 'Мужская стрижка', description: 'Классическая или модельная', price: 1000, duration: 40, category: 'стрижки', is_active: true },
        { id: 3, name: 'Окрашивание', description: 'Окрашивание любой сложности', price: 3500, duration: 120, category: 'окрашивание', is_active: true },
        { id: 4, name: 'Укладка', description: 'Вечерняя или повседневная', price: 800, duration: 30, category: 'укладка', is_active: true }
    ];
    
    // Пользователи (только если нет сохраненных)
    const existingUsers = localData.users.length > 0;
    if (!existingUsers) {
        localData.users = [
            { id: 1, username: 'admin', password: 'admin123', full_name: 'Администратор', email: 'admin@salon.ru', phone: '+79161234567', role: 'admin' },
            { id: 2, username: 'client', password: 'client123', full_name: 'Тестовый Клиент', email: 'client@mail.ru', phone: '+79161234567', role: 'client' },
            { 
                id: 3, 
                username: 'master', 
                password: 'master123', 
                full_name: 'Анна Николаевна', 
                email: 'master@salon.ru', 
                phone: '+79161112233', 
                role: 'master', 
                specialization: 'Женские стрижки, Окрашивание, Укладка', 
                photo: 'images/master1.jpg', 
                work_start: 9, 
                work_end: 20, 
                is_working: true, 
                experience: 8 
            },
            { 
                id: 4, 
                username: 'master2', 
                password: 'master123', 
                full_name: 'Дмитрий Мастеров', 
                email: 'master2@salon.ru', 
                phone: '+79162223344', 
                role: 'master', 
                specialization: 'Мужские стрижки, Укладка', 
                photo: 'images/master2.jpg', 
                work_start: 9, 
                work_end: 20, 
                is_working: true, 
                experience: 5 
            }
        ];
    }
    
    // Мастера
    localData.masters = localData.users.filter(u => u.role === 'master');
    
    // Связи мастер-услуги
    localData.masterServices = [
        { master_id: 3, service_id: 1 },
        { master_id: 3, service_id: 3 },
        { master_id: 3, service_id: 4 },
        { master_id: 4, service_id: 2 },
        { master_id: 4, service_id: 4 }
    ];
    
    // Записи
    if (!localData.appointments) localData.appointments = [];
    
    // Отзывы
    if (!localData.reviews) localData.reviews = [];
    
    // Платежи
    if (!localData.payments) localData.payments = [];
    
    saveData();
}

// Текущий пользователь
let currentUser = null;

function loadCurrentUser() {
    const saved = localStorage.getItem('sympatyaga_user');
    if (saved) {
        currentUser = JSON.parse(saved);
    }
}

function saveCurrentUser() {
    if (currentUser) {
        localStorage.setItem('sympatyaga_user', JSON.stringify(currentUser));
    } else {
        localStorage.removeItem('sympatyaga_user');
    }
}

function login(username, password) {
    const user = localData.users.find(u => (u.username === username || u.email === username) && u.password === password);
    if (user) {
        currentUser = { ...user };
        delete currentUser.password;
        saveCurrentUser();
        return true;
    }
    return false;
}

function logout() {
    currentUser = null;
    saveCurrentUser();
    window.location.href = 'index.html';
}

function register(userData) {
    // Находим максимальный ID
    const maxId = Math.max(...localData.users.map(u => u.id), 0);
    const newId = maxId + 1;
    
    const newUser = {
        id: newId,
        username: userData.username,
        password: userData.password,
        full_name: userData.full_name,
        email: userData.email,
        phone: userData.phone,
        role: 'client'
    };
    localData.users.push(newUser);
    saveData();
    currentUser = { ...newUser };
    delete currentUser.password;
    saveCurrentUser();
    return true;
}

function updateUserProfile(userId, data) {
    const user = localData.users.find(u => u.id === userId);
    if (user) {
        user.full_name = data.full_name || user.full_name;
        user.email = data.email || user.email;
        user.phone = data.phone || user.phone;
        
        // Если пользователь - мастер, обновляем в masters
        if (user.role === 'master') {
            const master = localData.masters.find(m => m.id === userId);
            if (master) {
                master.full_name = user.full_name;
            }
        }
        
        saveData();
        
        // Обновляем currentUser
        if (currentUser && currentUser.id === userId) {
            currentUser = { ...user };
            delete currentUser.password;
            saveCurrentUser();
        }
        return true;
    }
    return false;
}

function createAppointment(data) {
    const maxId = Math.max(...localData.appointments.map(a => a.id), 0);
    const newId = maxId + 1;
    
    const appointment = {
        id: newId,
        client_id: data.client_id,
        master_id: data.master_id,
        service_id: data.service_id,
        date_time: data.date_time,
        comment: data.comment,
        status_id: 1,
        payment_method: data.payment_method,
        payment_confirmed: data.payment_confirmed || false,
        created_at: new Date().toISOString()
    };
    localData.appointments.push(appointment);
    
    // Создаем платеж
    const service = localData.services.find(s => s.id === data.service_id);
    const paymentStatus = (data.payment_method === 'sbp' && data.payment_confirmed) ? 'completed' : 'pending';
    const paymentMaxId = Math.max(...localData.payments.map(p => p.id), 0);
    const payment = {
        id: paymentMaxId + 1,
        appointment_id: newId,
        amount: service.price,
        method: data.payment_method,
        status: paymentStatus,
        created_at: new Date().toISOString()
    };
    localData.payments.push(payment);
    
    saveData();
    return appointment;
}

function cancelAppointment(appointmentId, userId) {
    const appointment = localData.appointments.find(a => a.id === appointmentId);
    if (appointment && appointment.client_id === userId && appointment.status_id !== 3) {
        appointment.status_id = 4;
        
        const payment = localData.payments.find(p => p.appointment_id === appointmentId);
        if (payment && payment.status === 'completed') {
            payment.status = 'refunded';
        }
        
        saveData();
        return true;
    }
    return false;
}

function addReview(appointmentId, rating, comment) {
    const maxId = Math.max(...localData.reviews.map(r => r.id), 0);
    const review = {
        id: maxId + 1,
        appointment_id: appointmentId,
        rating: rating,
        comment: comment,
        admin_response: '',
        created_at: new Date().toISOString()
    };
    localData.reviews.push(review);
    saveData();
    return review;
}

function updateReview(reviewId, adminResponse) {
    const review = localData.reviews.find(r => r.id === reviewId);
    if (review) {
        review.admin_response = adminResponse;
        saveData();
        return true;
    }
    return false;
}

function deleteReview(reviewId) {
    const index = localData.reviews.findIndex(r => r.id === reviewId);
    if (index !== -1) {
        localData.reviews.splice(index, 1);
        saveData();
        return true;
    }
    return false;
}

// Для мастера
function getMasterAppointments(masterId) {
    const appointments = localData.appointments.filter(a => a.master_id === masterId);
    return appointments.map(a => ({
        ...a,
        client: localData.users.find(u => u.id === a.client_id),
        service: localData.services.find(s => s.id === a.service_id),
        status: localData.statuses.find(s => s.id === a.status_id),
        payment: localData.payments.find(p => p.appointment_id === a.id)
    })).sort((a, b) => new Date(a.date_time) - new Date(b.date_time));
}

function updateAppointmentStatus(appointmentId, statusId) {
    const appointment = localData.appointments.find(a => a.id === appointmentId);
    if (appointment) {
        appointment.status_id = statusId;
        
        // Если статус "Завершена" (3), то оплата становится оплаченной
        if (statusId === 3) {
            const payment = localData.payments.find(p => p.appointment_id === appointmentId);
            if (payment) {
                payment.status = 'completed';
            }
        }
        
        saveData();
        return true;
    }
    return false;
}

// Для клиента - отзывы о мастере
function getMasterReviews(masterId) {
    const masterAppointments = localData.appointments.filter(a => a.master_id === masterId);
    const reviewIds = masterAppointments.map(a => a.id);
    return localData.reviews
        .filter(r => reviewIds.includes(r.appointment_id))
        .map(r => ({
            ...r,
            client: localData.users.find(u => u.id === localData.appointments.find(a => a.id === r.appointment_id)?.client_id),
            appointment: localData.appointments.find(a => a.id === r.appointment_id),
            service: localData.services.find(s => s.id === localData.appointments.find(a => a.id === r.appointment_id)?.service_id)
        }))
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function getMasterRating(masterId) {
    const reviews = getMasterReviews(masterId);
    if (reviews.length === 0) return 5;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
}

// Для админа
function getAllAppointments() {
    return localData.appointments.map(a => ({
        ...a,
        client: localData.users.find(u => u.id === a.client_id),
        master: localData.masters.find(m => m.id === a.master_id),
        service: localData.services.find(s => s.id === a.service_id),
        status: localData.statuses.find(s => s.id === a.status_id),
        payment: localData.payments.find(p => p.appointment_id === a.id)
    }));
}

function getAllUsers() {
    return localData.users.filter(u => u.role === 'client');
}

function getAllMasters() {
    return localData.masters;
}

function getAllServices() {
    return localData.services;
}

function getAllReviews() {
    return localData.reviews.map(r => ({
        ...r,
        appointment: localData.appointments.find(a => a.id === r.appointment_id),
        client: localData.users.find(u => u.id === localData.appointments.find(a => a.id === r.appointment_id)?.client_id),
        master: localData.masters.find(m => m.id === localData.appointments.find(a => a.id === r.appointment_id)?.master_id),
        service: localData.services.find(s => s.id === localData.appointments.find(a => a.id === r.appointment_id)?.service_id)
    })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function deleteAppointment(appointmentId) {
    const index = localData.appointments.findIndex(a => a.id === appointmentId);
    if (index !== -1) {
        localData.appointments.splice(index, 1);
        saveData();
        return true;
    }
    return false;
}

function toggleMasterStatus(masterId) {
    const master = localData.masters.find(m => m.id === masterId);
    if (master) {
        master.is_working = !master.is_working;
        const user = localData.users.find(u => u.id === masterId);
        if (user) {
            user.is_working = master.is_working;
        }
        saveData();
        return true;
    }
    return false;
}

function deleteUser(userId) {
    const index = localData.users.findIndex(u => u.id === userId);
    if (index !== -1 && localData.users[index].role !== 'admin') {
        localData.users.splice(index, 1);
        saveData();
        return true;
    }
    return false;
}

function toggleService(serviceId) {
    const service = localData.services.find(s => s.id === serviceId);
    if (service) {
        service.is_active = !service.is_active;
        saveData();
        return true;
    }
    return false;
}

function getAvailableMasters(serviceId) {
    let masters = localData.masters.filter(m => m.is_working);
    if (serviceId) {
        masters = masters.filter(m => 
            localData.masterServices.some(ms => ms.master_id === m.id && ms.service_id === serviceId)
        );
    }
    return masters;
}

function getAvailableSlots(masterId, serviceId, date) {
    const master = localData.masters.find(m => m.id === masterId);
    if (!master) return [];
    
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
        return []; 
    }
    
    const slots = [];
    for (let hour = master.work_start; hour < master.work_end; hour++) {
        const time = `${hour.toString().padStart(2, '0')}:00`;
        const datetime = `${date}T${time}`;
        const slotTime = new Date(datetime);
        const isPast = slotTime < new Date();
        const isBooked = localData.appointments.some(a => 
            a.master_id === masterId && a.date_time === datetime && a.status_id !== 4
        );
        slots.push({ time, datetime, isBooked: isPast || isBooked });
    }
    return slots;
}

// Загрузка данных при старте
loadData();
loadCurrentUser();
// Для отладки
window.debugData = function() {
    console.log('localData.users:', localData.users);
    console.log('currentUser:', currentUser);
    console.log('localStorage data:', localStorage.getItem('sympatyaga_data'));
    console.log('localStorage user:', localStorage.getItem('sympatyaga_user'));
};