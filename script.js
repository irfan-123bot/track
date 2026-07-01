/* =======================
   GYM TRACKER - FULL SCRIPT
======================= */

/* ========== STATE & LOCAL STORAGE ========== */
let workouts = JSON.parse(localStorage.getItem("workouts")) || [];
let foods = JSON.parse(localStorage.getItem("foods")) || [];
let nutritionTargets = JSON.parse(localStorage.getItem("nutritionTargets")) || { calories: 2000, protein: 100, carbs: 200, fat: 70 };
let userProfile = JSON.parse(localStorage.getItem("userProfile")) || {};
let userGoals = JSON.parse(localStorage.getItem("userGoals")) || {};
let userBody = JSON.parse(localStorage.getItem("userBody")) || {};

let editingWorkoutId = null; // Menyimpan ID latihan yang sedang diedit

// Simpan Data
const saveWorkouts = () => localStorage.setItem("workouts", JSON.stringify(workouts));
const saveFoods = () => localStorage.setItem("foods", JSON.stringify(foods));
const saveTargets = () => localStorage.setItem("nutritionTargets", JSON.stringify(nutritionTargets));
const saveProfileToStorage = () => localStorage.setItem("userProfile", JSON.stringify(userProfile));
const saveGoalsToStorage = () => localStorage.setItem("userGoals", JSON.stringify(userGoals));
const saveBodyToStorage = () => localStorage.setItem("userBody", JSON.stringify(userBody));

/* ========== NAVIGATION & UI SYSTEM ========== */
const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileNav = document.getElementById("mobileNav");

// Mobile Menu Toggle
mobileMenuBtn.addEventListener("click", () => {
    mobileNav.classList.toggle("open");
});

// Navigation Logic
navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = link.getAttribute("data-page");

        pages.forEach(page => page.classList.remove("active-page"));
        document.getElementById(target).classList.add("active-page");

        navLinks.forEach(l => l.classList.remove("active"));
        
        // Aktifkan tab di mobile dan desktop
        document.querySelectorAll(`.nav-link[data-page="${target}"]`).forEach(l => l.classList.add("active"));
        
        // Tutup mobile nav jika diklik
        mobileNav.classList.remove("open");
        
        // Re-render chart jika masuk ke halaman progress
        if(target === "progress") initCharts();
    });
});

/* ========== HELPER: TOAST NOTIFICATION ========== */
function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "error" : ""}`;
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 100);
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// Default input date = hari ini
document.getElementById("date").value = new Date().toISOString().split("T")[0];
if(document.getElementById("foodDate")) {
    document.getElementById("foodDate").value = new Date().toISOString().split("T")[0];
}

/* ================= WORKOUT SYSTEM ================= */
const workoutForm = document.getElementById("workoutForm");
const btnCancelEdit = document.getElementById("btnCancelEdit");
const workoutFormTitle = document.getElementById("workoutFormTitle");

workoutForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const data = {
        id: editingWorkoutId ? editingWorkoutId : Date.now(),
        category: document.getElementById("category").value,
        exercise: document.getElementById("exercise").value,
        weight: Number(document.getElementById("weight").value),
        sets: Number(document.getElementById("sets").value),
        reps: Number(document.getElementById("reps").value),
        duration: Number(document.getElementById("duration").value),
        note: document.getElementById("note").value,
        date: document.getElementById("date").value
    };

    if (editingWorkoutId) {
        // Mode Update
        const index = workouts.findIndex(w => w.id === editingWorkoutId);
        if (index !== -1) workouts[index] = data;
        showToast("Latihan berhasil diperbarui!");
        resetWorkoutForm();
    } else {
        // Mode Buat Baru
        workouts.push(data);
        showToast("Latihan berhasil disimpan!");
        workoutForm.reset();
        document.getElementById("date").value = new Date().toISOString().split("T")[0];
    }
    
    saveWorkouts();
    renderAll();
});

// Batal Edit
btnCancelEdit.addEventListener("click", resetWorkoutForm);

function resetWorkoutForm() {
    editingWorkoutId = null;
    workoutForm.reset();
    document.getElementById("date").value = new Date().toISOString().split("T")[0];
    btnCancelEdit.style.display = "none";
    workoutFormTitle.innerHTML = `<i class="fa-solid fa-plus"></i> Tambah Latihan`;
    document.getElementById("btnSaveWorkout").innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Simpan Latihan`;
}

function editWorkout(id) {
    const w = workouts.find(x => x.id === id);
    if (!w) return;
    editingWorkoutId = id;
    
    document.getElementById("category").value = w.category;
    document.getElementById("exercise").value = w.exercise;
    document.getElementById("weight").value = w.weight;
    document.getElementById("sets").value = w.sets;
    document.getElementById("reps").value = w.reps;
    document.getElementById("duration").value = w.duration || "";
    document.getElementById("note").value = w.note || "";
    document.getElementById("date").value = w.date;

    workoutFormTitle.innerHTML = `<i class="fa-solid fa-pen"></i> Edit Latihan`;
    document.getElementById("btnSaveWorkout").innerHTML = `<i class="fa-solid fa-pen"></i> Update Latihan`;
    btnCancelEdit.style.display = "inline-block";
    
    // Auto scroll ke form
    window.scrollTo({ top: document.getElementById('workout').offsetTop, behavior: 'smooth' });
}

function deleteWorkout(id) {
    if(confirm("Yakin ingin menghapus latihan ini?")) {
        workouts = workouts.filter(item => item.id !== id);
        saveWorkouts();
        renderAll();
        showToast("Latihan dihapus");
    }
}

function renderWorkout() {
    const tbody = document.getElementById("workoutTable");
    if (!tbody) return;
    tbody.innerHTML = "";
    
    // Sort dari tanggal terbaru
    const sortedWorkouts = [...workouts].sort((a,b) => new Date(b.date) - new Date(a.date));

    sortedWorkouts.forEach(item => {
        tbody.innerHTML += `
        <tr>
            <td>${item.date}</td>
            <td>${item.category}</td>
            <td>${item.exercise}</td>
            <td>${item.weight} kg</td>
            <td>${item.sets}</td>
            <td>${item.reps}</td>
            <td>${item.duration || "-"} min</td>
            <td>
                <button class="btn-primary" onclick="editWorkout(${item.id})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-danger" onclick="deleteWorkout(${item.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    });
}

// Filter Latihan
const filterInput = () => {
    const search = document.getElementById("searchWorkout").value.toLowerCase();
    const cat = document.getElementById("filterCategory").value;
    const date = document.getElementById("filterDate").value;

    const filtered = workouts.filter(w => {
        return (w.exercise.toLowerCase().includes(search)) &&
               (cat === "" || w.category === cat) &&
               (date === "" || w.date === date);
    });
    
    const tbody = document.getElementById("workoutTable");
    tbody.innerHTML = "";
    filtered.forEach(item => {
        tbody.innerHTML += `
        <tr>
            <td>${item.date}</td>
            <td>${item.category}</td>
            <td>${item.exercise}</td>
            <td>${item.weight} kg</td>
            <td>${item.sets}</td>
            <td>${item.reps}</td>
            <td>${item.duration || "-"} min</td>
            <td>
                <button class="btn-primary" onclick="editWorkout(${item.id})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-danger" onclick="deleteWorkout(${item.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    });
};
document.getElementById("searchWorkout")?.addEventListener("input", filterInput);
document.getElementById("filterCategory")?.addEventListener("change", filterInput);
document.getElementById("filterDate")?.addEventListener("change", filterInput);

/* ================= DASHBOARD & PROGRESS ================= */
function updateDashboard() {
    const today = new Date().toISOString().split("T")[0];
    const todayData = workouts.filter(w => w.date === today);
    const weekData = workouts.slice(-7);
    const monthData = workouts.slice(-30);

    let totalVolume = workouts.reduce((sum, w) => sum + (w.weight * w.sets * w.reps), 0);
    
    let latestPR = 0; let prExercise = "-";
    workouts.forEach(w => {
        if (w.weight > latestPR) { latestPR = w.weight; prExercise = w.exercise; }
    });

    document.getElementById("todayWorkout").innerText = todayData.length;
    document.getElementById("weekWorkout").innerText = weekData.length;
    document.getElementById("monthWorkout").innerText = monthData.length;
    document.getElementById("totalVolume").innerText = totalVolume + " kg";
    document.getElementById("latestPR").innerText = latestPR > 0 ? `${prExercise} (${latestPR} kg)` : "Belum ada";

    let goal = userGoals.goalWorkout ? (todayData.length / 1) * 100 : (todayData.length / 3) * 100;
    document.getElementById("dailyGoal").innerText = Math.min(goal, 100).toFixed(0) + "%";
}

function updateProgress() {
    const totalWorkout = workouts.length;
    const totalSets = workouts.reduce((sum, w) => sum + w.sets, 0);
    const totalReps = workouts.reduce((sum, w) => sum + (w.sets * w.reps), 0);
    const volume = workouts.reduce((sum, w) => sum + (w.weight * w.sets * w.reps), 0);
    const best = Math.max(...workouts.map(w => w.weight), 0);

    document.getElementById("totalWorkout").innerText = totalWorkout;
    document.getElementById("totalSets").innerText = totalSets;
    document.getElementById("totalReps").innerText = totalReps;
    document.getElementById("progressVolume").innerText = volume + " kg";
    document.getElementById("bestPR").innerText = best + " kg";

    renderComparisonTable();
}

function renderComparisonTable() {
    const tbody = document.getElementById("comparisonTable");
    if (!tbody) return;
    tbody.innerHTML = "";
    
    // Kelompokkan berdasarkan nama latihan
    const grouped = {};
    workouts.forEach(w => {
        const name = w.exercise.toLowerCase();
        if(!grouped[name]) grouped[name] = [];
        grouped[name].push(w);
    });

    for(const key in grouped) {
        if(grouped[key].length > 1) {
            // Sort by date oldest to newest
            const sorted = grouped[key].sort((a,b) => new Date(a.date) - new Date(b.date));
            const first = sorted[0].weight;
            const last = sorted[sorted.length-1].weight;
            let diff = last - first;
            let sign = diff > 0 ? "+" : "";
            let color = diff > 0 ? "#2ecc71" : (diff < 0 ? "#e74c3c" : "#ccc");
            
            tbody.innerHTML += `
            <tr>
                <td style="text-transform: capitalize;">${key}</td>
                <td>${first} kg</td>
                <td>${last} kg</td>
                <td style="color:${color}; font-weight:bold;">${sign}${diff} kg</td>
            </tr>`;
        }
    }
}

/* ================= CHART.JS ================= */
let weightChart, volumeChart;

function initCharts() {
    const ctx1 = document.getElementById("weightChart")?.getContext("2d");
    const ctx2 = document.getElementById("volumeChart")?.getContext("2d");
    if (!ctx1 || !ctx2 || workouts.length === 0) return;

    // Grouping by Date agar chart tidak overlapping
    const dailyStats = {};
    workouts.forEach(w => {
        const vol = w.weight * w.sets * w.reps;
        if(!dailyStats[w.date]) {
            dailyStats[w.date] = { maxWeight: w.weight, volume: vol };
        } else {
            if(w.weight > dailyStats[w.date].maxWeight) dailyStats[w.date].maxWeight = w.weight;
            dailyStats[w.date].volume += vol;
        }
    });

    const sortedDates = Object.keys(dailyStats).sort();
    const weightData = sortedDates.map(date => dailyStats[date].maxWeight);
    const volumeData = sortedDates.map(date => dailyStats[date].volume);

    if (weightChart) weightChart.destroy();
    if (volumeChart) volumeChart.destroy();

    Chart.defaults.color = '#ccc';
    
    weightChart = new Chart(ctx1, {
        type: "line",
        data: {
            labels: sortedDates,
            datasets: [{ label: "Beban Maksimal Harian (kg)", data: weightData, borderColor: "#4da3ff", backgroundColor: "rgba(77, 163, 255, 0.2)", tension: 0.3, fill: true }]
        }
    });

    volumeChart = new Chart(ctx2, {
        type: "bar",
        data: {
            labels: sortedDates,
            datasets: [{ label: "Total Volume Harian", data: volumeData, backgroundColor: "#2ecc71" }]
        }
    });
}

/* ================= NUTRITION ================= */
const foodForm = document.getElementById("foodForm");
foodForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const food = {
        id: Date.now(),
        name: document.getElementById("foodName").value,
        calories: Number(document.getElementById("calories").value),
        protein: Number(document.getElementById("protein").value),
        carbs: Number(document.getElementById("carbs").value),
        fat: Number(document.getElementById("fat").value),
        date: document.getElementById("foodDate").value
    };
    foods.push(food);
    saveFoods();
    foodForm.reset();
    document.getElementById("foodDate").value = new Date().toISOString().split("T")[0];
    renderFood();
    updateNutrition();
    showToast("Makanan ditambahkan");
});

function renderFood() {
    const tbody = document.getElementById("foodTable");
    if (!tbody) return;
    tbody.innerHTML = "";
    [...foods].sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(f => {
        tbody.innerHTML += `
        <tr>
            <td>${f.date}</td><td>${f.name}</td><td>${f.calories}</td>
            <td>${f.protein}</td><td>${f.carbs}</td><td>${f.fat}</td>
            <td><button class="btn-danger" onclick="deleteFood(${f.id})"><i class="fa-solid fa-trash"></i></button></td>
        </tr>`;
    });
}

function deleteFood(id) {
    foods = foods.filter(f => f.id !== id);
    saveFoods();
    renderFood();
    updateNutrition();
}

function updateNutrition() {
    let cal = 0, pro = 0, car = 0, fat = 0;
    // Hitung nutrisi HARI INI saja
    const today = new Date().toISOString().split("T")[0];
    const todaysFood = foods.filter(f => f.date === today);
    
    todaysFood.forEach(f => { cal += f.calories; pro += f.protein; car += f.carbs; fat += f.fat; });

    document.getElementById("totalCalories").innerText = cal;
    document.getElementById("totalProtein").innerText = pro + " g";
    document.getElementById("totalCarbs").innerText = car + " g";
    document.getElementById("totalFat").innerText = fat + " g";

    document.getElementById("calorieBar").value = (cal / nutritionTargets.calories) * 100;
    document.getElementById("proteinBar").value = (pro / nutritionTargets.protein) * 100;
    document.getElementById("carbBar").value = (car / nutritionTargets.carbs) * 100;
    document.getElementById("fatBar").value = (fat / nutritionTargets.fat) * 100;
}

document.getElementById("saveTarget")?.addEventListener("click", () => {
    nutritionTargets.calories = Number(document.getElementById("targetCalories").value);
    nutritionTargets.protein = Number(document.getElementById("targetProtein").value);
    nutritionTargets.carbs = Number(document.getElementById("targetCarbs").value);
    nutritionTargets.fat = Number(document.getElementById("targetFat").value);
    saveTargets();
    updateNutrition();
    showToast("Target Nutrisi Disimpan");
});

/* ================= PROFILE, GOALS, & BODY ================= */
// Load Data ke Input
document.getElementById("userName").value = userProfile.name || "";
document.getElementById("userAge").value = userProfile.age || "";
document.getElementById("userGender").value = userProfile.gender || "";
document.getElementById("goalWeight").value = userGoals.goalWeight || "";
document.getElementById("goalWorkout").value = userGoals.goalWorkout || "";
document.getElementById("bodyWeight").value = userBody.weight || "";
document.getElementById("bodyHeight").value = userBody.height || "";

// Load Nutrition Target Input
document.getElementById("targetCalories").value = nutritionTargets.calories;
document.getElementById("targetProtein").value = nutritionTargets.protein;
document.getElementById("targetCarbs").value = nutritionTargets.carbs;
document.getElementById("targetFat").value = nutritionTargets.fat;

document.getElementById("saveProfile")?.addEventListener("click", () => {
    userProfile.name = document.getElementById("userName").value;
    userProfile.age = document.getElementById("userAge").value;
    userProfile.gender = document.getElementById("userGender").value;
    saveProfileToStorage();
    showToast("Profil Disimpan");
});

document.getElementById("saveGoals")?.addEventListener("click", () => {
    userGoals.goalWeight = document.getElementById("goalWeight").value;
    userGoals.goalWorkout = document.getElementById("goalWorkout").value;
    saveGoalsToStorage();
    showToast("Goals Disimpan");
});

document.getElementById("saveBody")?.addEventListener("click", () => {
    userBody.weight = document.getElementById("bodyWeight").value;
    userBody.height = document.getElementById("bodyHeight").value;
    saveBodyToStorage();
    showToast("Body Progress Disimpan");
});

function updateBMI() {
    const w = Number(document.getElementById("bodyWeight")?.value || 0);
    const h = Number(document.getElementById("bodyHeight")?.value || 0);
    if (!w || !h) return;

    const bmi = w / ((h / 100) ** 2);
    const result = document.getElementById("bmiResult");
    const status = document.getElementById("bmiStatus");

    result.value = bmi.toFixed(1);
    status.className = ""; // Reset class

    if (bmi < 18.5) { status.value = "Underweight"; status.classList.add("bmi-under"); }
    else if (bmi < 25) { status.value = "Normal"; status.classList.add("bmi-normal"); }
    else if (bmi < 30) { status.value = "Overweight"; status.classList.add("bmi-over"); }
    else { status.value = "Obese"; status.classList.add("bmi-obese"); }
}
document.getElementById("bodyWeight")?.addEventListener("input", updateBMI);
document.getElementById("bodyHeight")?.addEventListener("input", updateBMI);

/* ================= PHOTO UPLOAD PREVIEW ================= */
function handleImagePreview(inputId, previewId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    if(input && preview) {
        input.addEventListener("change", function(e) {
            const file = e.target.files[0];
            if(file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    preview.src = event.target.result;
                    preview.style.display = "block"; // Tampilkan img
                };
                reader.readAsDataURL(file);
            }
        });
    }
}
handleImagePreview("beforePhoto", "beforePreview");
handleImagePreview("afterPhoto", "afterPreview");

/* ================= RESET DATA ================= */
document.getElementById("resetData")?.addEventListener("click", () => {
    if(confirm("PERINGATAN! Semua data latihan, nutrisi, dan profil akan dihapus secara permanen. Lanjutkan?")) {
        localStorage.clear();
        location.reload(); // Refresh browser untuk reset state
    }
});

/* ========== MASTER RENDER ========== */
function renderAll() {
    renderWorkout();
    updateDashboard();
    updateProgress();
    renderFood();
    updateNutrition();
    updateBMI();
}

// Initial Run
renderAll();