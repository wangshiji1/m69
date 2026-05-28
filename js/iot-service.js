const EQUIPMENT_REGISTRY = [
    { id: 'AHU-01', name: '空调机组 1号', system: 'hvac', type: 'ahu', icon: '❄', position: { x: -18, y: 6.5, z: -8 }, ratedPower: 45 },
    { id: 'AHU-02', name: '空调机组 2号', system: 'hvac', type: 'ahu', icon: '❄', position: { x: -6, y: 6.5, z: -8 }, ratedPower: 45 },
    { id: 'AHU-03', name: '空调机组 3号', system: 'hvac', type: 'ahu', icon: '❄', position: { x: 6, y: 6.5, z: -8 }, ratedPower: 45 },
    { id: 'AHU-04', name: '空调机组 4号', system: 'hvac', type: 'ahu', icon: '❄', position: { x: 18, y: 6.5, z: -8 }, ratedPower: 45 },
    { id: 'FCU-01', name: '风机盘管 A区', system: 'hvac', type: 'fcu', icon: '🌀', position: { x: -14, y: 3.5, z: 0 }, ratedPower: 5 },
    { id: 'FCU-02', name: '风机盘管 B区', system: 'hvac', type: 'fcu', icon: '🌀', position: { x: 0, y: 3.5, z: 0 }, ratedPower: 5 },
    { id: 'FCU-03', name: '风机盘管 C区', system: 'hvac', type: 'fcu', icon: '🌀', position: { x: 14, y: 3.5, z: 0 }, ratedPower: 5 },
    { id: 'FAN-01', name: '排风风机', system: 'hvac', type: 'fan', icon: '💨', position: { x: 0, y: 7.5, z: 0 }, ratedPower: 15 },
    { id: 'LTG-01', name: '主照明 A区', system: 'lighting', type: 'main-light', icon: '💡', position: { x: -14, y: 5.5, z: -4 }, ratedPower: 0.4 },
    { id: 'LTG-02', name: '主照明 B区', system: 'lighting', type: 'main-light', icon: '💡', position: { x: 0, y: 5.5, z: -4 }, ratedPower: 0.4 },
    { id: 'LTG-03', name: '主照明 C区', system: 'lighting', type: 'main-light', icon: '💡', position: { x: 14, y: 5.5, z: -4 }, ratedPower: 0.4 },
    { id: 'LTG-04', name: '主照明 D区', system: 'lighting', type: 'main-light', icon: '💡', position: { x: -14, y: 5.5, z: 4 }, ratedPower: 0.4 },
    { id: 'LTG-05', name: '主照明 E区', system: 'lighting', type: 'main-light', icon: '💡', position: { x: 0, y: 5.5, z: 4 }, ratedPower: 0.4 },
    { id: 'LTG-06', name: '主照明 F区', system: 'lighting', type: 'main-light', icon: '💡', position: { x: 14, y: 5.5, z: 4 }, ratedPower: 0.4 },
    { id: 'ELT-01', name: '应急照明 左', system: 'lighting', type: 'emergency-light', icon: '🔦', position: { x: -20, y: 5.0, z: 0 }, ratedPower: 0.05 },
    { id: 'ELT-02', name: '应急照明 右', system: 'lighting', type: 'emergency-light', icon: '🔦', position: { x: 20, y: 5.0, z: 0 }, ratedPower: 0.05 },
    { id: 'ELT-03', name: '应急照明 前', system: 'lighting', type: 'emergency-light', icon: '🔦', position: { x: 0, y: 5.0, z: -10 }, ratedPower: 0.05 },
    { id: 'ELT-04', name: '应急照明 后', system: 'lighting', type: 'emergency-light', icon: '🔦', position: { x: 0, y: 5.0, z: 10 }, ratedPower: 0.05 },
    { id: 'SLT-01', name: '舞台灯光组', system: 'lighting', type: 'stage-light', icon: '🎭', position: { x: 0, y: 7.0, z: -6 }, ratedPower: 25 },
    { id: 'SLT-02', name: '展区灯光组', system: 'lighting', type: 'stage-light', icon: '🎭', position: { x: 0, y: 7.0, z: 6 }, ratedPower: 25 },
    { id: 'PMP-01', name: '给水泵 1号', system: 'plumbing', type: 'water-pump', icon: '💧', position: { x: -22, y: 1.0, z: 10 }, ratedPower: 30 },
    { id: 'PMP-02', name: '给水泵 2号', system: 'plumbing', type: 'water-pump', icon: '💧', position: { x: -22, y: 1.0, z: 6 }, ratedPower: 30 },
    { id: 'DRN-01', name: '排水泵 A', system: 'plumbing', type: 'drain-pump', icon: '🔄', position: { x: 22, y: 0.5, z: 10 }, ratedPower: 15 },
    { id: 'DRN-02', name: '排水泵 B', system: 'plumbing', type: 'drain-pump', icon: '🔄', position: { x: 22, y: 0.5, z: 6 }, ratedPower: 15 },
    { id: 'WTK-01', name: '生活水箱', system: 'plumbing', type: 'water-tank', icon: '🏗', position: { x: -24, y: 2.0, z: 0 }, ratedPower: 0.5 },
    { id: 'WTK-02', name: '消防水箱', system: 'plumbing', type: 'water-tank', icon: '🚒', position: { x: 24, y: 2.0, z: 0 }, ratedPower: 0.5 },
    { id: 'TRF-01', name: '变压器 1号', system: 'power', type: 'transformer', icon: '⚡', position: { x: -22, y: 1.0, z: -10 }, ratedPower: 800 },
    { id: 'TRF-02', name: '变压器 2号', system: 'power', type: 'transformer', icon: '⚡', position: { x: -22, y: 1.0, z: -6 }, ratedPower: 800 },
    { id: 'SWG-01', name: '高压开关柜', system: 'power', type: 'switchgear', icon: '🔌', position: { x: 22, y: 1.0, z: -10 }, ratedPower: 2 },
    { id: 'SWG-02', name: '低压配电柜', system: 'power', type: 'switchgear', icon: '📊', position: { x: 22, y: 1.0, z: -6 }, ratedPower: 1 },
];

const PARAM_TEMPLATES = {
    'ahu': [
        { key: 'supplyTemp', label: '送风温度', unit: '°C', min: 12, max: 28, normal: [14, 24] },
        { key: 'returnTemp', label: '回风温度', unit: '°C', min: 20, max: 35, normal: [22, 30] },
        { key: 'supplyPressure', label: '送风压力', unit: 'Pa', min: 100, max: 800, normal: [200, 500] },
        { key: 'fanSpeed', label: '风机转速', unit: 'rpm', min: 300, max: 1500, normal: [600, 1200] },
        { key: 'filterDP', label: '滤网压差', unit: 'Pa', min: 50, max: 400, normal: [50, 250] },
        { key: 'power', label: '运行功率', unit: 'kW', min: 5, max: 75, normal: [15, 55] },
    ],
    'fcu': [
        { key: 'waterInTemp', label: '进水温度', unit: '°C', min: 5, max: 15, normal: [7, 12] },
        { key: 'waterOutTemp', label: '出水温度', unit: '°C', min: 10, max: 20, normal: [12, 17] },
        { key: 'fanSpeed', label: '风机档位', unit: '', min: 0, max: 3, normal: [1, 3] },
        { key: 'roomTemp', label: '室内温度', unit: '°C', min: 18, max: 32, normal: [22, 26] },
    ],
    'fan': [
        { key: 'speed', label: '转速', unit: 'rpm', min: 200, max: 1200, normal: [400, 900] },
        { key: 'airflow', label: '风量', unit: 'm³/h', min: 1000, max: 20000, normal: [5000, 15000] },
        { key: 'vibration', label: '振动值', unit: 'mm/s', min: 0, max: 8, normal: [0, 4.5] },
        { key: 'power', label: '功率', unit: 'kW', min: 1, max: 30, normal: [5, 22] },
    ],
    'main-light': [
        { key: 'brightness', label: '亮度', unit: '%', min: 0, max: 100, normal: [60, 100] },
        { key: 'power', label: '功率', unit: 'kW', min: 0, max: 0.5, normal: [0.2, 0.45] },
        { key: 'voltage', label: '电压', unit: 'V', min: 200, max: 240, normal: [215, 235] },
        { key: 'runtime', label: '累计运行', unit: 'h', min: 0, max: 50000, normal: [0, 50000] },
    ],
    'emergency-light': [
        { key: 'batteryLevel', label: '电池电量', unit: '%', min: 0, max: 100, normal: [80, 100] },
        { key: 'status', label: '测试状态', unit: '', min: 0, max: 1, normal: [0, 1] },
        { key: 'voltage', label: '输入电压', unit: 'V', min: 200, max: 240, normal: [215, 235] },
    ],
    'stage-light': [
        { key: 'brightness', label: '亮度', unit: '%', min: 0, max: 100, normal: [40, 100] },
        { key: 'colorTemp', label: '色温', unit: 'K', min: 2700, max: 6500, normal: [3000, 6000] },
        { key: 'power', label: '总功率', unit: 'kW', min: 0, max: 50, normal: [5, 40] },
        { key: 'channelCount', label: 'DMX通道', unit: '', min: 1, max: 512, normal: [1, 512] },
    ],
    'water-pump': [
        { key: 'flowRate', label: '流量', unit: 'm³/h', min: 0, max: 100, normal: [20, 80] },
        { key: 'head', label: '扬程', unit: 'm', min: 0, max: 60, normal: [15, 45] },
        { key: 'power', label: '功率', unit: 'kW', min: 0, max: 55, normal: [10, 40] },
        { key: 'pressure', label: '出口压力', unit: 'MPa', min: 0, max: 1.0, normal: [0.2, 0.7] },
    ],
    'drain-pump': [
        { key: 'flowRate', label: '排水量', unit: 'm³/h', min: 0, max: 60, normal: [10, 45] },
        { key: 'waterLevel', label: '集水坑水位', unit: 'm', min: 0, max: 3, normal: [0.5, 2.0] },
        { key: 'power', label: '功率', unit: 'kW', min: 0, max: 30, normal: [5, 22] },
        { key: 'starts', label: '今日启停次数', unit: '', min: 0, max: 50, normal: [0, 30] },
    ],
    'water-tank': [
        { key: 'level', label: '液位', unit: 'm', min: 0, max: 5, normal: [1.5, 4.5] },
        { key: 'temperature', label: '水温', unit: '°C', min: 5, max: 40, normal: [10, 30] },
        { key: 'volume', label: '储水量', unit: 'm³', min: 0, max: 200, normal: [50, 180] },
    ],
    'transformer': [
        { key: 'primaryV', label: '一次侧电压', unit: 'kV', min: 9, max: 11, normal: [9.5, 10.5] },
        { key: 'secondaryV', label: '二次侧电压', unit: 'V', min: 370, max: 410, normal: [380, 400] },
        { key: 'loadRate', label: '负载率', unit: '%', min: 0, max: 100, normal: [30, 85] },
        { key: 'oilTemp', label: '油温', unit: '°C', min: 30, max: 95, normal: [40, 75] },
        { key: 'windingTemp', label: '绕组温度', unit: '°C', min: 40, max: 110, normal: [50, 85] },
    ],
    'switchgear': [
        { key: 'voltage', label: '母线电压', unit: 'V', min: 370, max: 420, normal: [380, 400] },
        { key: 'currentA', label: 'A相电流', unit: 'A', min: 0, max: 2000, normal: [200, 1600] },
        { key: 'currentB', label: 'B相电流', unit: 'A', min: 0, max: 2000, normal: [200, 1600] },
        { key: 'currentC', label: 'C相电流', unit: 'A', min: 0, max: 2000, normal: [200, 1600] },
        { key: 'powerFactor', label: '功率因数', unit: '', min: 0.7, max: 1.0, normal: [0.85, 0.98] },
    ],
};

const FAULT_TEMPLATES = {
    'ahu': [
        { code: 'AHU-E01', desc: '送风温度超限，偏离设定值>5°C' },
        { code: 'AHU-E02', desc: '风机振动超标，需检查轴承' },
        { code: 'AHU-E03', desc: '滤网压差过高，需更换滤网' },
    ],
    'fcu': [
        { code: 'FCU-E01', desc: '盘管温度异常，可能结霜' },
    ],
    'fan': [
        { code: 'FAN-E01', desc: '风机轴承温度过高' },
        { code: 'FAN-E02', desc: '皮带松动，转速异常' },
    ],
    'main-light': [
        { code: 'LTG-E01', desc: '灯具闪烁，驱动故障' },
        { code: 'LTG-E02', desc: '亮度低于设定值60%' },
    ],
    'emergency-light': [
        { code: 'ELT-E01', desc: '电池电量低于30%' },
    ],
    'stage-light': [
        { code: 'SLT-E01', desc: 'DMX信号丢失' },
    ],
    'water-pump': [
        { code: 'PMP-E01', desc: '水泵扬程不足，叶轮可能磨损' },
        { code: 'PMP-E02', desc: '机械密封泄漏' },
    ],
    'drain-pump': [
        { code: 'DRN-E01', desc: '集水坑水位超高报警' },
    ],
    'water-tank': [
        { code: 'WTK-E01', desc: '液位低于下限' },
        { code: 'WTK-E02', desc: '水温异常升高' },
    ],
    'transformer': [
        { code: 'TRF-E01', desc: '油温超限报警' },
        { code: 'TRF-E02', desc: '绕组温度过高' },
        { code: 'TRF-E03', desc: '瓦斯保护动作' },
    ],
    'switchgear': [
        { code: 'SWG-E01', desc: '过流保护动作' },
        { code: 'SWG-E02', desc: '三相电流不平衡度>15%' },
    ],
};

const OPERATING_MODES = {
    'normal': { name: '正常运行', factor: 1.0, lightingLevel: 80, hvacLevel: 70 },
    'energy-saving': { name: '节能模式', factor: 0.6, lightingLevel: 50, hvacLevel: 40 },
    'peak-load': { name: '高峰负荷', factor: 1.3, lightingLevel: 100, hvacLevel: 95 },
    'maintenance': { name: '维护模式', factor: 0.3, lightingLevel: 30, hvacLevel: 20 },
    'event': { name: '活动模式', factor: 1.5, lightingLevel: 100, hvacLevel: 85 },
};

const ANNOTATION_CATEGORIES = [
    { id: 'warning', name: '警告', color: '#eab308' },
    { id: 'maintenance', name: '维护', color: '#3b82f6' },
    { id: 'fault', name: '故障', color: '#ef4444' },
    { id: 'check', name: '待查', color: '#8b5cf6' },
    { id: 'resolved', name: '已解决', color: '#10b981' },
];

function randomInRange(min, max) {
    return min + Math.random() * (max - min);
}

function formatTime(date) {
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
}

function formatDateTime(date) {
    const mo = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${mo}-${d} ${formatTime(date)}`;
}

class IoTDataService {
    constructor() {
        this.devices = new Map();
        this.listeners = new Set();
        this.faults = [];
        this.operatingMode = 'normal';
        this.energyData = {
            currentPower: 0,
            dailyEnergy: 0,
            monthlyEnergy: 0,
            history: [],
            systemBreakdown: {},
        };
        this.historyData = new Map();
        this.historyMaxPoints = 100;
        this.annotations = [];
        this._initDevices();
        this._initHistoryStorage();
        this._loadAnnotations();
        this._intervalId = null;
    }

    _initDevices() {
        for (const reg of EQUIPMENT_REGISTRY) {
            const template = PARAM_TEMPLATES[reg.type];
            const params = {};
            for (const p of template) {
                params[p.key] = {
                    ...p,
                    value: randomInRange(p.normal[0], p.normal[1]),
                };
            }
            this.devices.set(reg.id, {
                ...reg,
                status: 'running',
                params,
                fault: null,
                lastUpdate: new Date(),
                cumulativeEnergy: 0,
            });
        }
        this._seedInitialFaults();
        this._calculateEnergy();
    }

    _seedInitialFaults() {
        this._addFault('AHU-02', 'AHU-E01');
        this._addFault('TRF-01', 'TRF-E01');
        this._addFault('PMP-01', 'PMP-E01');
    }

    _initHistoryStorage() {
        for (const id of this.devices.keys()) {
            this.historyData.set(id, []);
        }
    }

    _loadAnnotations() {
        const saved = localStorage.getItem('iot-annotations');
        if (saved) {
            try {
                this.annotations = JSON.parse(saved).map(a => ({
                    ...a,
                    time: new Date(a.time),
                }));
            } catch (e) {
                this.annotations = [];
            }
        }
    }

    _saveAnnotations() {
        localStorage.setItem('iot-annotations', JSON.stringify(this.annotations));
    }

    _addFault(deviceId, faultCode) {
        const device = this.devices.get(deviceId);
        if (!device || device.fault) return;
        const templates = FAULT_TEMPLATES[device.type] || [];
        const tpl = templates.find(t => t.code === faultCode) || templates[0];
        if (!tpl) return;
        device.status = 'fault';
        device.fault = {
            code: tpl.code,
            desc: tpl.desc,
            time: new Date(),
        };
        const faultRecord = {
            deviceId,
            deviceName: device.name,
            system: device.system,
            ...tpl,
            time: new Date(),
        };
        this.faults.push(faultRecord);
    }

    _clearFault(deviceId) {
        const device = this.devices.get(deviceId);
        if (!device || !device.fault) return;
        device.status = 'running';
        device.fault = null;
        this.faults = this.faults.filter(f => f.deviceId !== deviceId);
    }

    _calculateEnergy() {
        let totalPower = 0;
        const systemPower = {};
        const mode = OPERATING_MODES[this.operatingMode];
        const factor = mode.factor;

        for (const [id, device] of this.devices) {
            if (device.status === 'stopped') continue;

            let power = device.ratedPower || 1;
            if (device.status === 'fault') {
                power *= 1.2;
            } else if (device.params.power) {
                power = device.params.power.value;
            }
            power *= factor;

            totalPower += power;
            systemPower[device.system] = (systemPower[device.system] || 0) + power;
        }

        this.energyData.currentPower = totalPower;
        this.energyData.systemBreakdown = systemPower;

        const powerKW = totalPower;
        const hourFraction = 1 / 3600;
        this.energyData.dailyEnergy += powerKW * hourFraction;
    }

    _recordHistory() {
        const timestamp = Date.now();

        for (const [id, device] of this.devices) {
            const history = this.historyData.get(id) || [];
            const paramValues = {};

            for (const [key, param] of Object.entries(device.params)) {
                paramValues[key] = param.value;
            }

            history.push({
                timestamp,
                status: device.status,
                params: paramValues,
            });

            if (history.length > this.historyMaxPoints) {
                history.shift();
            }

            this.historyData.set(id, history);
        }

        this.energyData.history.push({
            timestamp,
            power: this.energyData.currentPower,
            mode: this.operatingMode,
        });
        if (this.energyData.history.length > this.historyMaxPoints) {
            this.energyData.history.shift();
        }
    }

    setOperatingMode(mode) {
        if (!OPERATING_MODES[mode]) return;
        this.operatingMode = mode;
        this._notifyListeners();
    }

    getOperatingMode() {
        return this.operatingMode;
    }

    getOperatingModes() {
        return OPERATING_MODES;
    }

    simulateScenario(mode, durationTicks = 30) {
        const originalMode = this.operatingMode;
        const results = [];

        this.operatingMode = mode;

        for (let i = 0; i < durationTicks; i++) {
            for (const [id, device] of this.devices) {
                if (device.status === 'stopped') continue;
                const template = PARAM_TEMPLATES[device.type];
                for (const p of template) {
                    const param = device.params[p.key];
                    const drift = (p.normal[1] - p.normal[0]) * 0.05;
                    param.value += randomInRange(-drift, drift);
                    param.value = Math.max(p.min, Math.min(p.max, param.value));
                }
            }
            this._calculateEnergy();
            results.push({
                tick: i,
                power: this.energyData.currentPower,
            });
        }

        this.operatingMode = originalMode;
        return results;
    }

    getEnergyData() {
        return {
            ...this.energyData,
            systemBreakdown: { ...this.energyData.systemBreakdown },
            history: [...this.energyData.history],
        };
    }

    getDeviceHistory(deviceId) {
        return this.historyData.get(deviceId) || [];
    }

    addAnnotation(deviceId, text, category = 'check', author = '运维人员') {
        const device = this.devices.get(deviceId);
        if (!device) return null;

        const annotation = {
            id: 'ANN-' + Date.now(),
            deviceId,
            deviceName: device.name,
            system: device.system,
            text,
            category,
            author,
            time: new Date(),
        };

        this.annotations.push(annotation);
        this._saveAnnotations();
        this._notifyListeners();
        return annotation;
    }

    removeAnnotation(annotationId) {
        const idx = this.annotations.findIndex(a => a.id === annotationId);
        if (idx >= 0) {
            this.annotations.splice(idx, 1);
            this._saveAnnotations();
            this._notifyListeners();
            return true;
        }
        return false;
    }

    resolveAnnotation(annotationId) {
        const ann = this.annotations.find(a => a.id === annotationId);
        if (ann) {
            ann.category = 'resolved';
            ann.resolvedAt = new Date();
            this._saveAnnotations();
            this._notifyListeners();
            return true;
        }
        return false;
    }

    getAnnotations(deviceId = null) {
        if (deviceId) {
            return this.annotations.filter(a => a.deviceId === deviceId);
        }
        return [...this.annotations];
    }

    getAnnotationCategories() {
        return ANNOTATION_CATEGORIES;
    }

    start(interval = 1000) {
        this._intervalId = setInterval(() => this._tick(), interval);
    }

    stop() {
        if (this._intervalId) {
            clearInterval(this._intervalId);
            this._intervalId = null;
        }
    }

    _tick() {
        if (!this._changedDevices) this._changedDevices = new Set();
        this._faultsChanged = false;
        this._statsChanged = false;
        this._energyChanged = false;

        const prevFaultCount = this.faults.length;
        const mode = OPERATING_MODES[this.operatingMode];

        for (const [id, device] of this.devices) {
            if (device.status === 'stopped') continue;

            const template = PARAM_TEMPLATES[device.type];
            for (const p of template) {
                const param = device.params[p.key];

                if (device.status === 'fault' && Math.random() < 0.3) {
                    if (Math.random() < 0.5) {
                        param.value = randomInRange(p.min, p.normal[0] - (p.normal[0] - p.min) * 0.3);
                    } else {
                        param.value = randomInRange(p.normal[1] + (p.max - p.normal[1]) * 0.3, p.max);
                    }
                } else {
                    const drift = (p.normal[1] - p.normal[0]) * 0.08 * mode.factor;
                    param.value += randomInRange(-drift, drift);
                    param.value = Math.max(p.min, Math.min(p.max, param.value));
                }
            }

            device.lastUpdate = new Date();
            this._changedDevices.add(id);
        }

        if (Math.random() < 0.01) {
            this._randomFault();
            this._faultsChanged = true;
        }

        if (Math.random() < 0.005 && this.faults.length > 2) {
            const idx = Math.floor(Math.random() * this.faults.length);
            this._clearFault(this.faults[idx].deviceId);
            this._faultsChanged = true;
        }

        if (this.faults.length !== prevFaultCount) {
            this._statsChanged = true;
        }

        this._calculateEnergy();
        this._energyChanged = true;
        this._recordHistory();

        this._notifyListeners();
    }

    _randomFault() {
        const runningDevices = [...this.devices.values()].filter(d => d.status === 'running');
        if (runningDevices.length === 0) return;
        const target = runningDevices[Math.floor(Math.random() * runningDevices.length)];
        const templates = FAULT_TEMPLATES[target.type] || [];
        if (templates.length === 0) return;
        const tpl = templates[Math.floor(Math.random() * templates.length)];
        this._addFault(target.id, tpl.code);
    }

    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    _notifyListeners() {
        const data = this.getSnapshot();
        data.changedDevices = this._changedDevices || new Set();
        data.faultsChanged = this._faultsChanged || false;
        data.statsChanged = this._statsChanged || false;
        data.energyChanged = this._energyChanged || false;
        this._changedDevices = new Set();
        this._faultsChanged = false;
        this._statsChanged = false;
        this._energyChanged = false;
        for (const listener of this.listeners) {
            listener(data);
        }
    }

    getSnapshot() {
        const devices = {};
        for (const [id, d] of this.devices) {
            devices[id] = { ...d };
        }
        return {
            devices,
            faults: [...this.faults],
            stats: this._calcStats(),
            energy: this.getEnergyData(),
            operatingMode: this.operatingMode,
            annotations: [...this.annotations],
        };
    }

    _calcStats() {
        let total = 0, running = 0, stopped = 0, fault = 0;
        for (const d of this.devices.values()) {
            total++;
            if (d.status === 'running') running++;
            else if (d.status === 'stopped') stopped++;
            else if (d.status === 'fault') fault++;
        }
        return { total, running, stopped, fault };
    }

    getDevice(id) {
        const d = this.devices.get(id);
        return d ? { ...d } : null;
    }

    toggleDevice(id) {
        const device = this.devices.get(id);
        if (!device) return;
        if (device.status === 'fault') {
            this._clearFault(id);
            device.status = 'running';
        } else if (device.status === 'running') {
            device.status = 'stopped';
        } else {
            device.status = 'running';
        }
        this._notifyListeners();
    }

    getRegistry() {
        return EQUIPMENT_REGISTRY;
    }
}

export const iotService = new IoTDataService();
export { formatTime, formatDateTime, OPERATING_MODES, ANNOTATION_CATEGORIES };
