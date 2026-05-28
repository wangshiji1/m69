import * as THREE from 'three';
import { iotService, formatTime, formatDateTime, OPERATING_MODES, ANNOTATION_CATEGORIES } from './iot-service.js';
import { createVenue } from './venue.js';
import { createAllEquipment, updateEquipmentVisuals } from './equipment.js';
import { SceneManager, setIoTService } from './controls.js';

let scene, camera, renderer, canvas;
let sceneManager;
let deviceMeshes;
let currentSnapshot = null;
let activeSystemFilter = null;
let selectedDeviceId = null;
let lastClickTime = 0;
let prevFaultIds = '';
let prevStatsKey = '';
let paramValueCache = new Map();
let selectedHistoryDevice = null;
let selectedHistoryParams = [];
let selectedAnnotationCategory = 'check';
let chartCtx = null;

const SYSTEM_NAMES = {
    hvac: '空调通风',
    lighting: '照明系统',
    plumbing: '给排水',
    power: '配电系统'
};

const SYSTEM_COLORS = {
    hvac: '#3b82f6',
    lighting: '#eab308',
    plumbing: '#06b6d4',
    power: '#f97316'
};

const CHART_COLORS = ['#3b82f6', '#06b6d4', '#10b981', '#eab308', '#f97316', '#ef4444', '#8b5cf6'];

async function init() {
    const loaderBar = document.getElementById('loader-bar');
    loaderBar.style.width = '5%';

    canvas = document.getElementById('scene-canvas');
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0e1a);
    scene.fog = new THREE.FogExp2(0x0a0e1a, 0.008);

    camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.5, 200);
    camera.position.set(35, 22, 35);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.sortObjects = true;

    loaderBar.style.width = '10%';

    setIoTService(iotService);

    setupLighting();
    loaderBar.style.width = '15%';

    await createVenue(scene, (progress) => {
        loaderBar.style.width = (15 + progress * 40) + '%';
    });
    loaderBar.style.width = '55%';

    await new Promise(r => requestAnimationFrame(r));

    const equipmentResult = createAllEquipment(scene);
    deviceMeshes = equipmentResult.deviceMeshes;
    loaderBar.style.width = '75%';

    sceneManager = new SceneManager(camera, renderer, canvas);
    loaderBar.style.width = '80%';

    setupUI();
    setupTopTabs();
    setupEnergyPanel();
    setupHistoryPanel();
    setupAnnotationPanel();
    setupCanvasEvents();
    loaderBar.style.width = '90%';

    iotService.start(1000);
    currentSnapshot = iotService.getSnapshot();
    syncFaultHighlights();
    updateStats(currentSnapshot);
    updateFaultList(currentSnapshot);
    updateEnergyUI(currentSnapshot);
    updateAnnotationList();

    iotService.subscribe((snapshot) => {
        currentSnapshot = snapshot;
        if (snapshot.statsChanged) updateStats(snapshot);
        if (snapshot.faultsChanged) {
            updateFaultList(snapshot);
            syncFaultHighlights();
        }
        if (snapshot.energyChanged) {
            updateEnergyUI(snapshot);
        }
        if (selectedDeviceId && snapshot.changedDevices.has(selectedDeviceId)) {
            updateDeviceParams(selectedDeviceId);
        }
    });

    loaderBar.style.width = '100%';

    await new Promise(r => setTimeout(r, 300));
    const loadingScreen = document.getElementById('loading-screen');
    loadingScreen.classList.add('fade-out');
    setTimeout(() => { loadingScreen.style.display = 'none'; }, 600);

    animate();
    updateTime();
    setInterval(updateTime, 1000);
}

function setupLighting() {
    const ambientLight = new THREE.AmbientLight(0x1e293b, 0.8);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x0f172a, 0.4);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0x94a3b8, 0.8);
    dirLight.position.set(20, 30, 15);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 80;
    dirLight.shadow.camera.left = -35;
    dirLight.shadow.camera.right = 35;
    dirLight.shadow.camera.top = 35;
    dirLight.shadow.camera.bottom = -35;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x3b82f6, 0.3);
    fillLight.position.set(-15, 10, -10);
    scene.add(fillLight);

    const accentLight = new THREE.PointLight(0x3b82f6, 0.5, 60);
    accentLight.position.set(0, 12, 0);
    scene.add(accentLight);
}

function setupUI() {
    document.querySelectorAll('.system-item').forEach(item => {
        item.addEventListener('click', () => {
            const system = item.dataset.system;
            document.querySelectorAll('.system-item').forEach(i => i.classList.remove('active'));

            if (activeSystemFilter === system) {
                activeSystemFilter = null;
            } else {
                activeSystemFilter = system;
                item.classList.add('active');
            }
            applySystemFilter();
        });
    });

    document.getElementById('close-panel-btn').addEventListener('click', () => {
        closeDevicePanel();
    });

    document.getElementById('locate-device-btn').addEventListener('click', () => {
        if (selectedDeviceId) {
            sceneManager.focusOnDevice(selectedDeviceId, deviceMeshes);
        }
    });

    document.getElementById('toggle-device-btn').addEventListener('click', () => {
        if (selectedDeviceId) {
            iotService.toggleDevice(selectedDeviceId);
        }
    });

    document.getElementById('device-add-annot-btn').addEventListener('click', () => {
        if (selectedDeviceId) {
            document.querySelector('.top-tab[data-tab="annotation"]').click();
            document.getElementById('annot-device-select').value = selectedDeviceId;
        }
    });

    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const view = btn.dataset.view;
            const roamHint = document.getElementById('roam-hint');

            if (view === 'roam') {
                sceneManager.enterRoamMode();
                roamHint.style.display = '';
            } else if (view === 'overview') {
                sceneManager.setOverview();
                roamHint.style.display = 'none';
            } else {
                sceneManager.setFreeView();
                roamHint.style.display = 'none';
            }
        });
    });

    document.getElementById('fault-list').addEventListener('click', (e) => {
        const faultItem = e.target.closest('.fault-item');
        if (faultItem) {
            const deviceId = faultItem.dataset.deviceId;
            if (deviceId) {
                onDeviceClick(deviceId);
                sceneManager.focusOnDevice(deviceId, deviceMeshes);
            }
        }
    });
}

function setupTopTabs() {
    document.querySelectorAll('.top-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.top-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const tabName = tab.dataset.tab;
            document.getElementById('left-panel').classList.add('hidden');
            document.getElementById('left-panel-energy').classList.add('hidden');
            document.getElementById('left-panel-history').classList.add('hidden');
            document.getElementById('left-panel-annotation').classList.add('hidden');

            if (tabName === 'monitor') {
                document.getElementById('left-panel').classList.remove('hidden');
            } else if (tabName === 'energy') {
                document.getElementById('left-panel-energy').classList.remove('hidden');
            } else if (tabName === 'history') {
                document.getElementById('left-panel-history').classList.remove('hidden');
                initHistoryChart();
            } else if (tabName === 'annotation') {
                document.getElementById('left-panel-annotation').classList.remove('hidden');
            }
        });
    });
}

function setupEnergyPanel() {
    const modeList = document.getElementById('mode-list');
    modeList.innerHTML = '';

    const modeIcons = {
        'normal': '🔄',
        'energy-saving': '🌱',
        'peak-load': '⚡',
        'maintenance': '🔧',
        'event': '🎉'
    };

    for (const [key, mode] of Object.entries(OPERATING_MODES)) {
        const item = document.createElement('div');
        item.className = `mode-item ${key === iotService.getOperatingMode() ? 'active' : ''}`;
        item.dataset.mode = key;
        item.innerHTML = `
            <span class="mode-icon">${modeIcons[key]}</span>
            <div class="mode-info">
                <div class="mode-name">${mode.name}</div>
                <div class="mode-factor">负载因子: ${Math.round(mode.factor * 100)}%</div>
            </div>
        `;
        item.addEventListener('click', () => {
            document.querySelectorAll('.mode-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            iotService.setOperatingMode(key);
        });
        modeList.appendChild(item);
    }

    document.getElementById('sim-run-btn').addEventListener('click', () => {
        const mode = document.getElementById('sim-mode-select').value;
        const results = iotService.simulateScenario(mode, 30);

        const originalPower = currentSnapshot?.energy?.currentPower || 0;
        const avgPower = results.reduce((sum, r) => sum + r.power, 0) / results.length;
        const change = ((avgPower - originalPower) / originalPower * 100).toFixed(1);
        const isIncrease = avgPower > originalPower;

        document.getElementById('sim-result').innerHTML = `
            <div>模拟模式: <strong>${OPERATING_MODES[mode].name}</strong></div>
            <div>平均功率: <strong>${avgPower.toFixed(1)} kW</strong></div>
            <div>相比当前: <span class="sim-change ${isIncrease ? 'increase' : ''}">${isIncrease ? '+' : ''}${change}%</span></div>
            <div style="margin-top:4px;color:${isIncrease ? '#ef4444' : '#10b981'}">
                ${isIncrease ? '⚠ 能耗增加，需注意电力负荷' : '✓ 能耗降低，运行更经济'}
            </div>
        `;
    });
}

function updateEnergyUI(snapshot) {
    const energy = snapshot.energy;
    if (!energy) return;

    document.getElementById('energy-power').textContent = energy.currentPower.toFixed(1);
    document.getElementById('energy-daily').textContent = `${energy.dailyEnergy.toFixed(2)} kWh`;
    document.getElementById('energy-factor').textContent = `${Math.round(OPERATING_MODES[snapshot.operatingMode].factor * 100)}%`;

    const breakdownEl = document.getElementById('energy-breakdown');
    breakdownEl.innerHTML = '';

    const maxPower = Math.max(...Object.values(energy.systemBreakdown), 1);

    for (const [system, power] of Object.entries(energy.systemBreakdown)) {
        const item = document.createElement('div');
        item.className = 'breakdown-item';
        const percent = (power / maxPower * 100).toFixed(0);
        item.innerHTML = `
            <div class="breakdown-header">
                <span class="breakdown-name">${SYSTEM_NAMES[system] || system}</span>
                <span class="breakdown-power">${power.toFixed(1)} kW</span>
            </div>
            <div class="breakdown-bar">
                <div class="breakdown-fill" style="width:${percent}%;background:${SYSTEM_COLORS[system] || '#3b82f6'}"></div>
            </div>
        `;
        breakdownEl.appendChild(item);
    }
}

function setupHistoryPanel() {
    const deviceSelect = document.getElementById('history-device-select');
    deviceSelect.innerHTML = '';

    for (const [id, device] of iotService.devices) {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = `${device.icon} ${device.name}`;
        deviceSelect.appendChild(option);
    }

    deviceSelect.addEventListener('change', () => {
        selectedHistoryDevice = deviceSelect.value;
        selectedHistoryParams = [];
        updateParamButtons();
        drawHistoryChart();
    });

    if (iotService.devices.size > 0) {
        selectedHistoryDevice = iotService.devices.keys().next().value;
        deviceSelect.value = selectedHistoryDevice;
        updateParamButtons();
    }
}

function updateParamButtons() {
    const buttonsEl = document.getElementById('history-param-buttons');
    buttonsEl.innerHTML = '';

    if (!selectedHistoryDevice) return;

    const device = iotService.getDevice(selectedHistoryDevice);
    if (!device) return;

    const params = Object.entries(device.params).slice(0, 5);
    selectedHistoryParams = params.slice(0, 2).map(([key]) => key);

    params.forEach(([key, param], idx) => {
        const btn = document.createElement('button');
        btn.className = `param-btn ${idx < 2 ? 'active' : ''}`;
        btn.textContent = param.label;
        btn.dataset.param = key;
        btn.addEventListener('click', () => {
            btn.classList.toggle('active');
            if (btn.classList.contains('active')) {
                if (!selectedHistoryParams.includes(key)) {
                    selectedHistoryParams.push(key);
                }
            } else {
                selectedHistoryParams = selectedHistoryParams.filter(p => p !== key);
            }
            drawHistoryChart();
        });
        buttonsEl.appendChild(btn);
    });
}

function initHistoryChart() {
    const canvas = document.getElementById('history-chart');
    if (!canvas) return;
    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    chartCtx = canvas.getContext('2d');
    chartCtx.scale(2, 2);
    drawHistoryChart();
}

function drawHistoryChart() {
    if (!chartCtx || !selectedHistoryDevice) return;

    const canvas = document.getElementById('history-chart');
    const ctx = chartCtx;
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;

    ctx.clearRect(0, 0, width, height);

    const history = iotService.getDeviceHistory(selectedHistoryDevice);
    if (history.length === 0 || selectedHistoryParams.length === 0) {
        ctx.fillStyle = '#64748b';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('等待数据采集...', width / 2, height / 2);
        return;
    }

    const padding = { top: 20, right: 20, bottom: 25, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const devices = iotService.getDevice(selectedHistoryDevice);
    const paramRanges = {};
    selectedHistoryParams.forEach((key, idx) => {
        const param = devices.params[key];
        if (param) {
            paramRanges[key] = { min: param.min, max: param.max, color: CHART_COLORS[idx % CHART_COLORS.length] };
        }
    });

    ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = padding.top + (chartHeight / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
    }

    const legendEl = document.getElementById('chart-legend');
    legendEl.innerHTML = '';

    selectedHistoryParams.forEach((key, paramIdx) => {
        const range = paramRanges[key];
        if (!range) return;

        const color = range.color;

        legendEl.innerHTML += `
            <div class="chart-legend-item">
                <span class="legend-color" style="background:${color}"></span>
                <span>${devices.params[key].label}</span>
            </div>
        `;

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();

        history.forEach((point, idx) => {
            const value = point.params[key];
            if (value === undefined) return;

            const x = padding.left + (idx / (history.length - 1 || 1)) * chartWidth;
            const normalized = (value - range.min) / (range.max - range.min);
            const y = padding.top + chartHeight - normalized * chartHeight;

            if (idx === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        history.forEach((point, idx) => {
            const value = point.params[key];
            if (value === undefined) return;

            const x = padding.left + (idx / (history.length - 1 || 1)) * chartWidth;
            const normalized = (value - range.min) / (range.max - range.min);
            const y = padding.top + chartHeight - normalized * chartHeight;

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
    });

    ctx.fillStyle = '#64748b';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
        const y = padding.top + (chartHeight / 4) * i;
        ctx.fillText('', padding.left - 5, y + 3);
    }

    updateAnomalyList();
}

function updateAnomalyList() {
    const listEl = document.getElementById('anomaly-list');
    if (!selectedHistoryDevice) {
        listEl.innerHTML = '<div class="anomaly-empty">请选择设备</div>';
        return;
    }

    const history = iotService.getDeviceHistory(selectedHistoryDevice);
    const device = iotService.getDevice(selectedHistoryDevice);
    if (!device) return;

    const anomalies = [];
    history.forEach((point, idx) => {
        for (const [key, param] of Object.entries(device.params)) {
            const value = point.params[key];
            if (value !== undefined && param.normal) {
                if (value < param.normal[0] || value > param.normal[1]) {
                    anomalies.push({
                        time: point.timestamp,
                        param: param.label,
                        value: value,
                        status: point.status,
                        critical: value < param.min || value > param.max
                    });
                }
            }
        }
    });

    if (anomalies.length === 0) {
        listEl.innerHTML = '<div class="anomaly-empty">暂无异常记录</div>';
        return;
    }

    listEl.innerHTML = anomalies.slice(-10).reverse().map(a => `
        <div class="anomaly-item ${a.critical ? 'critical' : ''}">
            <div class="anomaly-device">${device.name}</div>
            <div class="anomaly-param">${a.param}: ${typeof a.value === 'number' ? a.value.toFixed(2) : a.value}</div>
            <div class="anomaly-time">${formatDateTime(new Date(a.time))}</div>
        </div>
    `).join('');
}

function setupAnnotationPanel() {
    const deviceSelect = document.getElementById('annot-device-select');
    deviceSelect.innerHTML = '';

    for (const [id, device] of iotService.devices) {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = `${device.icon} ${device.name}`;
        deviceSelect.appendChild(option);
    }

    const categoryButtons = document.getElementById('annot-category-buttons');
    categoryButtons.innerHTML = '';
    ANNOTATION_CATEGORIES.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = `category-btn ${cat.id === selectedAnnotationCategory ? 'active' : ''}`;
        btn.style.color = cat.color;
        btn.style.borderColor = cat.id === selectedAnnotationCategory ? cat.color : 'var(--border-color)';
        btn.textContent = cat.name;
        btn.addEventListener('click', () => {
            selectedAnnotationCategory = cat.id;
            document.querySelectorAll('.category-btn').forEach(b => {
                b.classList.remove('active');
                b.style.borderColor = 'var(--border-color)';
            });
            btn.classList.add('active');
            btn.style.borderColor = cat.color;
        });
        categoryButtons.appendChild(btn);
    });

    document.getElementById('annot-submit-btn').addEventListener('click', () => {
        const deviceId = document.getElementById('annot-device-select').value;
        const text = document.getElementById('annot-text').value.trim();

        if (!text) {
            alert('请输入问题描述');
            return;
        }

        iotService.addAnnotation(deviceId, text, selectedAnnotationCategory);
        document.getElementById('annot-text').value = '';
        updateAnnotationList();
    });

    updateAnnotationList();
}

function updateAnnotationList() {
    const listEl = document.getElementById('annotation-list');
    const annotations = iotService.getAnnotations();

    if (annotations.length === 0) {
        listEl.innerHTML = '<div class="annotation-empty">暂无运维记录</div>';
        return;
    }

    listEl.innerHTML = annotations.slice().reverse().map(a => {
        const cat = ANNOTATION_CATEGORIES.find(c => c.id === a.category);
        const color = cat ? cat.color : '#64748b';
        return `
            <div class="annotation-item">
                <div class="annotation-header">
                    <span class="annotation-device">${a.deviceName}</span>
                    <span class="annotation-category" style="background:${color}20;color:${color}">${cat ? cat.name : a.category}</span>
                </div>
                <div class="annotation-text">${a.text}</div>
                <div class="annotation-meta">
                    <span>${a.author} · ${formatDateTime(new Date(a.time))}</span>
                    <div class="annotation-actions">
                        ${a.category !== 'resolved' ? `<button class="annot-action-btn resolve" data-id="${a.id}">✓ 解决</button>` : ''}
                        <button class="annot-action-btn delete" data-id="${a.id}">🗑 删除</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    listEl.querySelectorAll('.annot-action-btn.resolve').forEach(btn => {
        btn.addEventListener('click', () => {
            iotService.resolveAnnotation(btn.dataset.id);
            updateAnnotationList();
        });
    });

    listEl.querySelectorAll('.annot-action-btn.delete').forEach(btn => {
        btn.addEventListener('click', () => {
            if (confirm('确定删除此记录？')) {
                iotService.removeAnnotation(btn.dataset.id);
                updateAnnotationList();
            }
        });
    });

    if (selectedDeviceId) {
        updateDeviceAnnotations(selectedDeviceId);
    }
}

function updateDeviceAnnotations(deviceId) {
    const listEl = document.getElementById('device-annot-list');
    const annotations = iotService.getAnnotations(deviceId);

    if (annotations.length === 0) {
        listEl.innerHTML = '<div class="annotation-empty">暂无记录</div>';
        return;
    }

    listEl.innerHTML = annotations.slice().reverse().map(a => {
        const cat = ANNOTATION_CATEGORIES.find(c => c.id === a.category);
        const color = cat ? cat.color : '#64748b';
        return `
            <div class="device-annot-item">
                <div class="annot-device-name" style="color:${color}">${cat ? cat.name : a.category}</div>
                <div class="annot-text">${a.text}</div>
                <div class="annot-meta">
                    <span>${a.author}</span>
                    <span>${formatDateTime(new Date(a.time))}</span>
                </div>
            </div>
        `;
    }).join('');
}

function setupCanvasEvents() {
    canvas.addEventListener('click', handleClick);

    let hoverThrottle = 0;
    canvas.addEventListener('mousemove', () => {
        hoverThrottle++;
        if (hoverThrottle % 4 === 0) {
            handleHover();
        }
    });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);

        const chartCanvas = document.getElementById('history-chart');
        if (chartCanvas && chartCtx) {
            chartCanvas.width = chartCanvas.offsetWidth * 2;
            chartCanvas.height = chartCanvas.offsetHeight * 2;
            chartCtx.scale(2, 2);
            drawHistoryChart();
        }
    });
}

function handleClick(event) {
    const now = Date.now();
    if (now - lastClickTime < 300) return;
    lastClickTime = now;

    if (sceneManager.roamMode) return;

    const deviceId = sceneManager.performRaycast(scene);
    if (deviceId) {
        onDeviceClick(deviceId);
    } else {
        closeDevicePanel();
    }
}

function handleHover() {
    if (sceneManager.roamMode) {
        document.getElementById('tooltip').classList.add('hidden');
        canvas.style.cursor = 'crosshair';
        return;
    }

    const deviceId = sceneManager.performRaycast(scene);
    if (deviceId) {
        canvas.style.cursor = 'pointer';
        const device = iotService.getDevice(deviceId);
        if (device) {
            const tooltip = document.getElementById('tooltip');
            tooltip.textContent = `${device.icon} ${device.name}`;
            tooltip.classList.remove('hidden');
            updateTooltipPosition();
        }
    } else {
        canvas.style.cursor = 'default';
        document.getElementById('tooltip').classList.add('hidden');
    }
}

function updateTooltipPosition() {
    const tooltip = document.getElementById('tooltip');
    if (tooltip.classList.contains('hidden')) return;
    const mouse = sceneManager.getMouseNDC();
    const x = (mouse.x + 1) / 2 * window.innerWidth + 15;
    const y = (-mouse.y + 1) / 2 * window.innerHeight - 10;
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
}

function applySystemFilter() {
    for (const [id, mesh] of deviceMeshes) {
        const device = currentSnapshot?.devices[id];
        if (!device) continue;
        mesh.visible = activeSystemFilter === null || device.system === activeSystemFilter;
    }
}

function onDeviceClick(deviceId) {
    selectedDeviceId = deviceId;
    paramValueCache.clear();
    const device = iotService.getDevice(deviceId);
    if (!device) return;

    const panel = document.getElementById('right-panel');
    panel.classList.remove('hidden');

    document.getElementById('device-icon-large').textContent = device.icon;
    document.getElementById('device-name').textContent = device.name;
    document.getElementById('device-id').textContent = device.id;

    const statusEl = document.getElementById('device-status');
    const statusText = { running: '运行中', stopped: '已停机', fault: '故障' };
    statusEl.textContent = statusText[device.status] || device.status;
    statusEl.className = `device-status ${device.status}`;

    buildParamRows(device);
    updateFaultInfo(device);
    updateDeviceAnnotations(deviceId);
}

function buildParamRows(device) {
    const paramsEl = document.getElementById('device-params');
    paramsEl.innerHTML = '';
    paramValueCache.clear();

    for (const [key, param] of Object.entries(device.params)) {
        const row = document.createElement('div');
        row.className = 'param-row';
        row.dataset.paramKey = key;

        const value = formatParamValue(param.value, param);
        const valueClass = getParamClass(param);

        row.innerHTML = `
            <span class="param-label">${param.label}</span>
            <span class="param-value ${valueClass}">${value} ${param.unit || ''}</span>
        `;
        paramsEl.appendChild(row);
        paramValueCache.set(key, { value: param.value, class: valueClass });
    }
}

function updateDeviceParams(deviceId) {
    const device = iotService.getDevice(deviceId);
    if (!device) return;

    const statusEl = document.getElementById('device-status');
    const statusText = { running: '运行中', stopped: '已停机', fault: '故障' };
    const newStatusText = statusText[device.status] || device.status;
    if (statusEl.textContent !== newStatusText) {
        statusEl.textContent = newStatusText;
        statusEl.className = `device-status ${device.status}`;
    }

    const paramsEl = document.getElementById('device-params');
    if (paramsEl.children.length !== Object.keys(device.params).length) {
        buildParamRows(device);
        updateFaultInfo(device);
        return;
    }

    for (const [key, param] of Object.entries(device.params)) {
        const cached = paramValueCache.get(key);
        if (!cached) continue;

        const valueClass = getParamClass(param);
        if (Math.abs(param.value - cached.value) > 0.05 || valueClass !== cached.class) {
            const row = paramsEl.querySelector(`[data-param-key="${key}"]`);
            if (row) {
                const valueSpan = row.querySelector('.param-value');
                valueSpan.textContent = `${formatParamValue(param.value, param)} ${param.unit || ''}`;
                valueSpan.className = `param-value ${valueClass}`;
            }
            paramValueCache.set(key, { value: param.value, class: valueClass });
        }
    }

    updateFaultInfo(device);
}

function formatParamValue(value, param) {
    if (typeof value !== 'number') return value;
    return value < 10 ? value.toFixed(2) : value.toFixed(1);
}

function getParamClass(param) {
    if (typeof param.value !== 'number' || !param.normal) return 'normal';
    if (param.value < param.normal[0] || param.value > param.normal[1]) {
        const range = param.max - param.min;
        const lowerDist = param.normal[0] - param.value;
        const upperDist = param.value - param.normal[1];
        const maxDist = Math.max(lowerDist, upperDist);
        return maxDist > range * 0.2 ? 'danger' : 'warning';
    }
    return 'normal';
}

function updateFaultInfo(device) {
    const faultInfoEl = document.getElementById('device-fault-info');
    const faultDetailEl = document.getElementById('device-fault-detail');
    if (device.fault) {
        faultInfoEl.classList.remove('hidden');
        faultDetailEl.innerHTML = `
            <div><strong>故障码：</strong>${device.fault.code}</div>
            <div><strong>描述：</strong>${device.fault.desc}</div>
            <div><strong>发生时间：</strong>${formatDateTime(device.fault.time)}</div>
        `;
    } else {
        faultInfoEl.classList.add('hidden');
    }
}

function closeDevicePanel() {
    document.getElementById('right-panel').classList.add('hidden');
    selectedDeviceId = null;
    paramValueCache.clear();
}

function updateStats(snapshot) {
    const key = `${snapshot.stats.total}-${snapshot.stats.running}-${snapshot.stats.stopped}-${snapshot.stats.fault}`;
    if (key === prevStatsKey) return;
    prevStatsKey = key;

    document.getElementById('stat-total').textContent = snapshot.stats.total;
    document.getElementById('stat-running').textContent = snapshot.stats.running;
    document.getElementById('stat-stopped').textContent = snapshot.stats.stopped;
    document.getElementById('stat-fault').textContent = snapshot.stats.fault;
}

function updateFaultList(snapshot) {
    const faultIds = snapshot.faults.map(f => f.deviceId).sort().join(',');
    if (faultIds === prevFaultIds) return;
    prevFaultIds = faultIds;

    const faultList = document.getElementById('fault-list');
    if (snapshot.faults.length === 0) {
        faultList.innerHTML = '<div class="fault-empty">暂无故障</div>';
    } else {
        faultList.innerHTML = snapshot.faults.map(f => `
            <div class="fault-item" data-device-id="${f.deviceId}">
                <span class="fault-icon">⚠</span>
                <div class="fault-text">
                    <div class="fault-name">${f.deviceName}</div>
                    <div class="fault-desc">${f.desc}</div>
                    <div class="fault-time">${formatDateTime(f.time)}</div>
                </div>
            </div>
        `).join('');
    }
}

function syncFaultHighlights() {
    if (!currentSnapshot) return;

    const currentFaultIds = new Set(currentSnapshot.faults.map(f => f.deviceId));

    let idx = 0;
    for (const deviceId of currentFaultIds) {
        if (!sceneManager.faultHighlightRings.has(deviceId)) {
            const mesh = deviceMeshes.get(deviceId);
            if (mesh) {
                const pos = new THREE.Vector3();
                mesh.getWorldPosition(pos);
                sceneManager.addFaultHighlight(deviceId, pos, scene, idx);
            }
        }
        idx++;
    }

    for (const [deviceId] of sceneManager.faultHighlightRings) {
        if (!currentFaultIds.has(deviceId)) {
            sceneManager.removeFaultHighlight(deviceId, scene);
        }
    }
}

function updateTime() {
    const now = new Date();
    document.getElementById('current-time').textContent =
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${formatTime(now)}`;
}

function animate() {
    requestAnimationFrame(animate);
    sceneManager.update();

    if (currentSnapshot) {
        updateEquipmentVisuals(deviceMeshes, currentSnapshot);
    }

    if (chartCtx && !document.getElementById('left-panel-history').classList.contains('hidden')) {
        if (Date.now() % 2000 < 100) {
            drawHistoryChart();
        }
    }

    renderer.render(scene, camera);
}

init().catch(err => {
    console.error('初始化失败:', err);
});
