// Kameralar ma'lumotlari
const cameras = [
    { id: 'CAM-01', name: 'Asosiy Ofis', zone: 'ofis', worker: 'Alisher (98%)', rec: false, muted: false },
    { id: 'CAM-02', name: 'Omborxona #2', zone: 'ombor', worker: 'Bobur (95%)', rec: true, muted: false },
    { id: 'CAM-03', name: 'Ishlab chiqarish', zone: 'sex', worker: 'Jasur (99%)', rec: false, muted: true },
    { id: 'CAM-04', name: 'Asosiy Kirish', zone: 'kirish', worker: 'Nazoratchi (92%)', rec: false, muted: false }
];

// Ishchilar ma'lumotlari
const workers = [
    { name: 'Alisher Karimov', role: 'Ofis menejeri', status: 'faol' },
    { name: 'Bobur Toshmatov', role: 'Ombor mudiri', status: 'tanaffusda' },
    { name: 'Jasur Rahimov', role: 'Usta', status: 'faol' },
    { name: 'Dilshod Ali', role: 'Qorovul', status: 'kechikkan' }
];

// Soatni yangilash
function updateClock() {
    const now = new Date();
    document.getElementById('clock').textContent = now.toLocaleTimeString('uz-UZ');
}
setInterval(updateClock, 1000);
updateClock();

// Jurnalga yozish
function addLog(text) {
    const logList = document.getElementById('logList');
    const time = new Date().toLocaleTimeString('uz-UZ');
    const item = document.createElement('div');
    item.className = 'log-item';
    item.innerHTML = `<div class="log-time">${time}</div><div>${text}</div>`;
    logList.prepend(item);
}

// Kameralarni ekranga chiqarish
function renderCameras(filter = 'all') {
    const grid = document.getElementById('cameraGrid');
    grid.innerHTML = '';

    cameras
        .filter(cam => filter === 'all' || cam.zone === filter)
        .forEach((cam, index) => {
            const card = document.createElement('div');
            card.className = 'cam-card';
            card.innerHTML = `
                        <div class="cam-screen" onclick="openPTZ('${cam.id} - ${cam.name}')">
                            <div class="cam-overlay-top">
                                <div class="cam-title">${cam.id} | ${cam.name}</div>
                                <div class="rec-badge ${cam.rec ? 'active' : ''}">
                                    <div class="rec-dot"></div> REC
                                </div>
                            </div>
                            <div class="ai-box" data-label="${cam.worker}" style="animation-delay: -${index * 2}s;"></div>
                        </div>
                        <div class="cam-controls">
                            <div class="btn-group">
                                <button class="ctrl-btn ${cam.rec ? 'recording' : ''}" onclick="toggleRec('${cam.id}')">
                                    ${cam.rec ? '■ To\'xtatish' : '● Yozib olish'}
                                </button>
                                <button class="ctrl-btn ${cam.muted ? 'muted' : ''}" onclick="toggleMute('${cam.id}')">
                                    ${cam.muted ? '🔇 Ovoz yo\'q' : '🔊 Ovoz'}
                                </button>
                            </div>
                            <button class="ctrl-btn" onclick="openPTZ('${cam.id} - ${cam.name}')">⤢ PTZ</button>
                        </div>
                    `;
            grid.appendChild(card);
        });
}

// Filtrlash
function filterCameras(zone, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCameras(zone);
}

// REC tugmasi
function toggleRec(id) {
    const cam = cameras.find(c => c.id === id);
    cam.rec = !cam.rec;
    addLog(`${cam.id} da video yozib olish ${cam.rec ? 'boshlandi' : 'to\'xtatildi'}.`);
    const activeZone = document.querySelector('.filter-btn.active').textContent.toLowerCase();
    renderCameras(activeZone === 'barchasi' ? 'all' : activeZone === 'ishlab chiqarish' ? 'sex' : activeZone);
}

// Ovoz tugmasi
function toggleMute(id) {
    const cam = cameras.find(c => c.id === id);
    cam.muted = !cam.muted;
    addLog(`${cam.id} ovozi ${cam.muted ? 'o\'chirildi' : 'yoqildi'}.`);
    const activeZone = document.querySelector('.filter-btn.active').textContent.toLowerCase();
    renderCameras(activeZone === 'barchasi' ? 'all' : activeZone === 'ishlab chiqarish' ? 'sex' : activeZone);
}

// Ishchilar ro'yxatini chiqarish
function renderWorkers() {
    const list = document.getElementById('workerList');
    list.innerHTML = '';
    workers.forEach((w, i) => {
        const div = document.createElement('div');
        div.className = 'worker-item';
        div.innerHTML = `
                    <div class="worker-info">
                        <h4>${w.name}</h4>
                        <p>${w.role}</p>
                    </div>
                    <button class="status-btn status-${w.status}" onclick="changeStatus(${i})">
                        ${w.status.toUpperCase()}
                    </button>
                `;
        list.appendChild(div);
    });
}

// Ishchi holatini o'zgartirish
function changeStatus(index) {
    const states = ['faol', 'tanaffusda', 'kechikkan'];
    const current = states.indexOf(workers[index].status);
    workers[index].status = states[(current + 1) % states.length];
    addLog(`${workers[index].name} holati "${workers[index].status}" ga o'zgartirildi.`);
    renderWorkers();
}

// Xabar yuborish
function sendMessage() {
    const target = document.getElementById('msgTarget').value;
    const input = document.getElementById('msgInput');
    if (!input.value.trim()) return;
    addLog(`<strong>[${target}]</strong> ga xabar: "${input.value}"`);
    input.value = '';
}

// PTZ Boshqaruvi
let ptzX = 0, ptzY = 0, ptzZoom = 1;
function openPTZ(title) {
    document.getElementById('modalTitle').textContent = title + ' (PTZ Boshqaruv)';
    document.getElementById('ptzModal').classList.add('active');
    resetPTZ();
    addLog(`${title} PTZ rejimida ochildi.`);
}

function closeModal() {
    document.getElementById('ptzModal').classList.remove('active');
}

function updatePTZ() {
    document.getElementById('ptzView').style.transform = `scale(${ptzZoom}) translate(${ptzX}px, ${ptzY}px)`;
}

function movePTZ(x, y) {
    ptzX += x;
    ptzY += y;
    updatePTZ();
}

function zoomPTZ(val) {
    ptzZoom = Math.min(2.5, Math.max(1, ptzZoom + val));
    updatePTZ();
}

function resetPTZ() {
    ptzX = 0; ptzY = 0; ptzZoom = 1;
    updatePTZ();
}

// Dastlabki ishga tushirish
renderCameras();
renderWorkers();
addLog('Tizim ishga tushdi. Barcha kameralar aloqada.');
