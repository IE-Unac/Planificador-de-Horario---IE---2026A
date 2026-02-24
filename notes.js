// ===============================
// VARIABLES GLOBALES
// ===============================
const themeToggleBtn = document.getElementById('theme-toggle');
const darkIcon = document.getElementById('theme-toggle-dark-icon');
const lightIcon = document.getElementById('theme-toggle-light-icon');
const courseListEl = document.getElementById('course-list');
const selectedCoursesEl = document.getElementById('selected-courses-list');
const creditCountEl = document.getElementById('credit-count-badge');
const scheduleBodyEl = document.getElementById('schedule-body');

let courses = [];
let selectedCourses = [];
let totalCredits = 0;

// ===============================
// CURSOS DE EJEMPLO
// ===============================
courses = [
    { id: 1, name: "Matemáticas I", credit: 4, days: ["Lunes","Miércoles"], start: "08:00", end: "10:00" },
    { id: 2, name: "Contabilidad", credit: 3, days: ["Martes","Jueves"], start: "10:00", end: "12:00" },
    { id: 3, name: "Economía", credit: 2, days: ["Lunes","Miércoles"], start: "12:00", end: "13:30" },
    { id: 4, name: "Administración", credit: 3, days: ["Martes","Jueves"], start: "13:30", end: "15:00" }
];

// ===============================
// FUNCIONES DE TEMA
// ===============================
function initTheme() {
    const isDark = localStorage.getItem('color-theme') === 'dark';
    if(isDark) {
        document.documentElement.classList.add('dark');
        lightIcon.classList.remove('hidden');
    } else {
        document.documentElement.classList.remove('dark');
        darkIcon.classList.remove('hidden');
    }
}

themeToggleBtn.addEventListener('click', () => {
    darkIcon.classList.toggle('hidden');
    lightIcon.classList.toggle('hidden');

    if(document.documentElement.classList.contains('dark')) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('color-theme', 'light');
    } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('color-theme', 'dark');
    }
    renderSchedule();
});

// ===============================
// RENDERIZADO DE CURSOS
// ===============================
function renderCourses() {
    courseListEl.innerHTML = '';
    courses.forEach(course => {
        const div = document.createElement('div');
        div.className = 'class-block cursor-pointer hover:bg-green-200 dark:hover:bg-green-800';
        div.textContent = `${course.name} (${course.credit} créditos)`;
        div.addEventListener('click', () => addCourse(course.id));
        courseListEl.appendChild(div);
    });
}

// ===============================
// AÑADIR CURSO
// ===============================
function addCourse(courseId) {
    const course = courses.find(c => c.id === courseId);
    if(!course) return;

    // Revisar conflicto
    const conflict = selectedCourses.some(c => c.days.some(day => course.days.includes(day) && isOverlap(c, course)));
    if(conflict) {
        alert("⚠️ Conflicto de horario detectado!");
        return;
    }

    selectedCourses.push(course);
    totalCredits += course.credit;
    updateSelectedCourses();
    renderSchedule();
}

// ===============================
// REVISAR SUPERPOSICIÓN DE HORARIOS
// ===============================
function isOverlap(c1, c2) {
    // Convertir horas a minutos
    const toMinutes = t => parseInt(t.split(":")[0])*60 + parseInt(t.split(":")[1]);
    return c1.days.some(day => c2.days.includes(day)) &&
           toMinutes(c1.start) < toMinutes(c2.end) &&
           toMinutes(c2.start) < toMinutes(c1.end);
}

// ===============================
// ACTUALIZAR CURSOS SELECCIONADOS
// ===============================
function updateSelectedCourses() {
    selectedCoursesEl.innerHTML = '';
    if(selectedCourses.length === 0) {
        selectedCoursesEl.innerHTML = `<p class="text-sm text-slate-400 dark:text-slate-500 italic">Aún no has seleccionado ningún curso.</p>`;
    } else {
        selectedCourses.forEach(course => {
            const div = document.createElement('div');
            div.className = 'class-block';
            div.textContent = `${course.name} (${course.credit} créditos)`;
            selectedCoursesEl.appendChild(div);
        });
    }
    creditCountEl.textContent = `${totalCredits} créditos`;
}

// ===============================
// RENDERIZAR TABLA DE HORARIO
// ===============================
function renderSchedule() {
    const hours = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00"];
    const days = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];

    scheduleBodyEl.innerHTML = '';

    hours.forEach(hour => {
        const tr = document.createElement('tr');
        const timeTd = document.createElement('td');
        timeTd.textContent = hour;
        timeTd.className = 'border-b border-slate-200 dark:border-slate-700 px-3 py-2 sticky left-0 bg-green-50 dark:bg-green-900/20';
        tr.appendChild(timeTd);

        days.forEach(day => {
            const td = document.createElement('td');
            const course = selectedCourses.find(c => c.days.includes(day) && c.start === hour);
            if(course) {
                const div = document.createElement('div');
                div.className = 'class-block bg-green-300 dark:bg-green-700';
                div.textContent = course.name;
                td.appendChild(div);
            }
            tr.appendChild(td);
        });

        scheduleBodyEl.appendChild(tr);
    });
}

// ===============================
// EXPORTACIONES (PNG, PDF)
// ===============================
document.getElementById('download-png-menu').addEventListener('click', async () => {
    const container = document.getElementById('schedule-container');
    const canvas = await html2canvas(container);
    const dataURL = canvas.toDataURL("image/png");
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = 'horario.png';
    link.click();
});

document.getElementById('download-pdf-menu').addEventListener('click', async () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const container = document.getElementById('schedule-container');
    const canvas = await html2canvas(container);
    const imgData = canvas.toDataURL("image/png");
    doc.addImage(imgData, 'PNG', 10, 10, 180, 0);
    doc.save("horario.pdf");
});

// ===============================
// INICIALIZACIÓN
// ===============================
initTheme();
renderCourses();
renderSchedule();
updateSelectedCourses();
