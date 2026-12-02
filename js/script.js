// Лабораторная работа 3
// 1) таблица участников: добавление, удаление, валидация, localStorage
// 2) слайдер: кнопки, точки, автопрокрутка каждые 5 секунд, по кругу

// ---------- Работа с таблицей ----------

var STORAGE_KEY = 'orionTeamRows';

// стартовые строки (показываются только при первом заходе)
var initialRows = [
    { id: 1, name: 'Анна Смирнова', email: 'anna@mail.ru', phone: '+7 913 111-22-33' },
    { id: 2, name: 'Павел Ковалёв', email: 'pavel.k@yandex.ru', phone: '+7 923 444-55-66' },
    { id: 3, name: 'Ирина Ли', email: 'irina.li@gmail.com', phone: '+7 960 777-88-99' }
];

var form = document.getElementById('addForm');
var nameInput = document.getElementById('name');
var emailInput = document.getElementById('email');
var phoneInput = document.getElementById('phone');
var nameError = document.getElementById('nameError');
var emailError = document.getElementById('emailError');
var phoneError = document.getElementById('phoneError');
var formMessage = document.getElementById('formMessage');
var tbody = document.getElementById('teamBody');
var counter = document.getElementById('counter');

var rows = loadRows();

function loadRows() {
    var saved = null;

    try {
        saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
        // localStorage может быть отключён в браузере
        console.log('localStorage недоступен:', e);
    }

    if (saved === null) {
        return initialRows.slice();
    }

    try {
        var parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : initialRows.slice();
    } catch (e) {
        return initialRows.slice();
    }
}

function saveRows() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
    } catch (e) {
        console.log('Не удалось сохранить данные:', e);
    }
}

function renderRows() {
    tbody.innerHTML = '';

    if (rows.length === 0) {
        var emptyRow = document.createElement('tr');
        var emptyCell = document.createElement('td');
        emptyCell.colSpan = 4;
        emptyCell.className = 'table__empty';
        emptyCell.textContent = 'Список пуст — добавьте первого участника';
        emptyRow.appendChild(emptyCell);
        tbody.appendChild(emptyRow);
        counter.textContent = '0';
        return;
    }

    rows.forEach(function (row) {
        var tr = document.createElement('tr');

        var tdName = document.createElement('td');
        tdName.textContent = row.name;

        var tdEmail = document.createElement('td');
        tdEmail.textContent = row.email;

        var tdPhone = document.createElement('td');
        tdPhone.textContent = row.phone;

        var tdAction = document.createElement('td');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'remove';
        btn.textContent = 'Удалить';
        btn.setAttribute('data-id', row.id);
        tdAction.appendChild(btn);

        tr.appendChild(tdName);
        tr.appendChild(tdEmail);
        tr.appendChild(tdPhone);
        tr.appendChild(tdAction);
        tbody.appendChild(tr);
    });

    counter.textContent = rows.length;
}

// ---------- Валидация ----------

function showError(input, errorBox, text) {
    input.classList.add('form__input--error');
    errorBox.textContent = text;
}

function clearError(input, errorBox) {
    input.classList.remove('form__input--error');
    errorBox.textContent = '';
}

function isValidEmail(value) {
    // простая проверка: что-то@что-то.домен
    var pattern = /^[^\s@]+@[^\s@]+\.[a-zа-я]{2,}$/i;
    return pattern.test(value);
}

function validateForm() {
    var ok = true;

    if (nameInput.value.trim() === '') {
        showError(nameInput, nameError, 'Укажите имя');
        ok = false;
    } else if (nameInput.value.trim().length < 2) {
        showError(nameInput, nameError, 'Имя слишком короткое');
        ok = false;
    } else {
        clearError(nameInput, nameError);
    }

    if (emailInput.value.trim() === '') {
        showError(emailInput, emailError, 'Укажите email');
        ok = false;
    } else if (!isValidEmail(emailInput.value.trim())) {
        showError(emailInput, emailError, 'Некорректный email, например name@mail.ru');
        ok = false;
    } else {
        clearError(emailInput, emailError);
    }

    if (phoneInput.value.trim() === '') {
        showError(phoneInput, phoneError, 'Укажите телефон');
        ok = false;
    } else {
        clearError(phoneInput, phoneError);
    }

    return ok;
}

// ---------- Добавление и удаление ----------

form.addEventListener('submit', function (event) {
    event.preventDefault();

    if (!validateForm()) {
        formMessage.textContent = 'Проверьте выделенные поля';
        formMessage.className = 'form__message form__message--error';
        return;
    }

    var maxId = 0;
    rows.forEach(function (row) {
        if (row.id > maxId) {
            maxId = row.id;
        }
    });

    rows.push({
        id: maxId + 1,
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim()
    });

    saveRows();
    renderRows();

    form.reset();
    formMessage.textContent = 'Участник добавлен';
    formMessage.className = 'form__message';

    setTimeout(function () {
        formMessage.textContent = '';
    }, 3000);
});

tbody.addEventListener('click', function (event) {
    var button = event.target;

    if (!button.classList.contains('remove')) {
        return;
    }

    var id = Number(button.getAttribute('data-id'));

    rows = rows.filter(function (row) {
        return row.id !== id;
    });

    saveRows();
    renderRows();
});

// если пользователь начал исправлять поле — убираем подсветку ошибки
nameInput.addEventListener('input', function () {
    clearError(nameInput, nameError);
});

emailInput.addEventListener('input', function () {
    clearError(emailInput, emailError);
});

phoneInput.addEventListener('input', function () {
    clearError(phoneInput, phoneError);
});

renderRows();

// ---------- Слайдер ----------

var track = document.getElementById('sliderTrack');
var slides = track.querySelectorAll('.slide');
var prevBtn = document.getElementById('prevBtn');
var nextBtn = document.getElementById('nextBtn');
var dotsBox = document.getElementById('sliderDots');

var currentSlide = 0;
var autoplayTimer = null;
var AUTOPLAY_DELAY = 5000;

// создаём точки по количеству слайдов
slides.forEach(function (slide, index) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'slider__dot';
    dot.setAttribute('aria-label', 'Слайд ' + (index + 1));

    dot.addEventListener('click', function () {
        showSlide(index);
        restartAutoplay();
    });

    dotsBox.appendChild(dot);
});

function showSlide(index) {
    // замыкаем индекс в кольцо: после последнего идёт первый
    if (index >= slides.length) {
        index = 0;
    }
    if (index < 0) {
        index = slides.length - 1;
    }

    currentSlide = index;
    track.style.transform = 'translateX(-' + (currentSlide * 100) + '%)';

    var dots = dotsBox.querySelectorAll('.slider__dot');
    dots.forEach(function (dot, i) {
        if (i === currentSlide) {
            dot.classList.add('slider__dot--active');
        } else {
            dot.classList.remove('slider__dot--active');
        }
    });
}

function startAutoplay() {
    autoplayTimer = setInterval(function () {
        showSlide(currentSlide + 1);
    }, AUTOPLAY_DELAY);
}

function stopAutoplay() {
    clearInterval(autoplayTimer);
}

function restartAutoplay() {
    stopAutoplay();
    startAutoplay();
}

prevBtn.addEventListener('click', function () {
    showSlide(currentSlide - 1);
    restartAutoplay();
});

nextBtn.addEventListener('click', function () {
    showSlide(currentSlide + 1);
    restartAutoplay();
});

// если вкладка скрыта — останавливаем прокрутку, чтобы не копились таймеры
document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
        stopAutoplay();
    } else {
        startAutoplay();
    }
});

showSlide(0);
startAutoplay();
