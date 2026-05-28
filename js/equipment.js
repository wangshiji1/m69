import * as THREE from 'three';
import { iotService } from './iot-service.js';

const SYSTEM_COLORS = {
    hvac: { base: 0x3b82f6, emissive: 0x1e3a8a },
    lighting: { base: 0xeab308, emissive: 0x713f12 },
    plumbing: { base: 0x06b6d4, emissive: 0x083344 },
    power: { base: 0xf97316, emissive: 0x7c2d12 },
};

const STATUS_EMISSIVE = {
    running: 0x10b981,
    stopped: 0x64748b,
    fault: 0xef4444,
};

function createAHU(x, y, z) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.5, metalness: 0.4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(3, 1.8, 1.5), bodyMat);
    group.add(body);

    const fanMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.4, metalness: 0.5 });
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.3, 16), fanMat);
    fan.rotation.x = Math.PI / 2;
    fan.position.set(0, 0, 0.9);
    group.add(fan);

    const blades = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.05, 0.15),
        new THREE.MeshStandardMaterial({ color: 0x93c5fd })
    );
    blades.position.set(0, 0, 1.1);
    blades.name = 'fan-blades';
    group.add(blades);

    const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.8, 1.2),
        new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.3 })
    );
    panel.position.set(1.51, 0, 0);
    panel.rotation.y = Math.PI / 2;
    group.add(panel);

    const edgeMat = new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.5 });
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3, 1.8, 1.5)), edgeMat);
    group.add(edges);

    group.position.set(x, y, z);
    return group;
}

function createFCU(x, y, z) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.5, metalness: 0.3 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2, 0.6, 0.8), bodyMat);
    group.add(body);

    const vent = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.15, 0.5),
        new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.7 })
    );
    vent.position.y = 0.35;
    group.add(vent);

    const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(2, 0.6, 0.8)),
        new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.4 })
    );
    group.add(edges);

    group.position.set(x, y, z);
    return group;
}

function createFan(x, y, z) {
    const group = new THREE.Group();
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4, metalness: 0.5 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.5, 16), baseMat);
    group.add(base);

    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x93c5fd })
    );
    hub.position.y = 0.55;
    group.add(hub);

    const bladeGroup = new THREE.Group();
    bladeGroup.name = 'fan-rotor';
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const blade = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.05, 0.15),
            new THREE.MeshStandardMaterial({ color: 0x60a5fa })
        );
        blade.position.set(Math.cos(angle) * 0.4, 0.55, Math.sin(angle) * 0.4);
        blade.rotation.y = -angle;
        bladeGroup.add(blade);
    }
    group.add(bladeGroup);

    group.position.set(x, y, z);
    return group;
}

function createMainLight(x, y, z) {
    const group = new THREE.Group();
    const housing = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.15, 0.6),
        new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.3, metalness: 0.5 })
    );
    group.add(housing);

    const lens = new THREE.Mesh(
        new THREE.PlaneGeometry(1.0, 0.4),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.8, transparent: true, opacity: 0.9 })
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.y = -0.08;
    lens.name = 'light-lens';
    group.add(lens);

    const light = new THREE.PointLight(0xfef08a, 2, 8);
    light.position.y = -0.2;
    light.name = 'point-light';
    group.add(light);

    group.position.set(x, y, z);
    return group;
}

function createEmergencyLight(x, y, z) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.3, 0.3),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.4, emissive: 0xef4444, emissiveIntensity: 0.3 })
    );
    group.add(body);

    const lens = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 1.0, transparent: true, opacity: 0.8 })
    );
    lens.position.y = -0.2;
    lens.name = 'light-lens';
    group.add(lens);

    group.position.set(x, y, z);
    return group;
}

function createStageLight(x, y, z) {
    const group = new THREE.Group();
    const mount = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.3, 8),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.3, metalness: 0.7 })
    );
    group.add(mount);

    const bar = new THREE.Mesh(
        new THREE.BoxGeometry(4, 0.15, 0.15),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.6 })
    );
    bar.position.y = -0.2;
    group.add(bar);

    for (let i = -1.5; i <= 1.5; i += 1) {
        const fixture = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.25, 0.4, 8),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.5 })
        );
        fixture.position.set(i, -0.5, 0);
        group.add(fixture);

        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.12, 8, 8),
            new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 1.0 })
        );
        bulb.position.set(i, -0.75, 0);
        bulb.name = 'light-lens';
        group.add(bulb);
    }

    const spotLight = new THREE.SpotLight(0xfef08a, 5, 15, Math.PI / 6, 0.5);
    spotLight.position.set(0, -0.6, 0);
    spotLight.target.position.set(0, -8, 0);
    group.add(spotLight);
    group.add(spotLight.target);

    group.position.set(x, y, z);
    return group;
}

function createWaterPump(x, y, z) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.6, 1.0, 12),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4, metalness: 0.5 })
    );
    group.add(body);

    const motor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.7, 8),
        new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.3, metalness: 0.6 })
    );
    motor.position.y = 0.85;
    group.add(motor);

    const outlet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.4, metalness: 0.4 })
    );
    outlet.rotation.z = Math.PI / 2;
    outlet.position.set(0.5, 0.2, 0);
    group.add(outlet);

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.15, 1.0),
        new THREE.MeshStandardMaterial({ color: 0x155e75, roughness: 0.6, metalness: 0.3 })
    );
    base.position.y = -0.55;
    group.add(base);

    group.position.set(x, y, z);
    return group;
}

function createDrainPump(x, y, z) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.6, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.5, metalness: 0.4 })
    );
    group.add(body);

    const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.8, 8),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.4, metalness: 0.3 })
    );
    pipe.position.y = 0.7;
    group.add(pipe);

    group.position.set(x, y, z);
    return group;
}

function createWaterTank(x, y, z) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 1.2, 3, 16),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4, metalness: 0.3, transparent: true, opacity: 0.7 })
    );
    group.add(body);

    const waterLevel = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 2, 16),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.3, metalness: 0.2, transparent: true, opacity: 0.5 })
    );
    waterLevel.position.y = -0.4;
    waterLevel.name = 'water-level';
    group.add(waterLevel);

    const top = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 1.2, 0.1, 16),
        new THREE.MeshStandardMaterial({ color: 0x155e75, roughness: 0.3, metalness: 0.5 })
    );
    top.position.y = 1.55;
    group.add(top);

    const edgeMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.4 });
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(1.2, 1.2, 3, 16)), edgeMat);
    group.add(edges);

    group.position.set(x, y, z);
    return group;
}

function createTransformer(x, y, z) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.8, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.5 })
    );
    group.add(body);

    for (let i = -0.4; i <= 0.4; i += 0.4) {
        const insulator = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 0.8, 8),
            new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.3 })
        );
        insulator.position.set(i, 1.3, 0);
        group.add(insulator);
    }

    const radiator = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 1.4, 1.0),
        new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.5, metalness: 0.4 })
    );
    radiator.position.set(0.9, 0, 0);
    group.add(radiator);

    const edgeMat = new THREE.LineBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.5 });
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.5, 1.8, 1.2)), edgeMat);
    group.add(edges);

    group.position.set(x, y, z);
    return group;
}

function createSwitchgear(x, y, z) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 2.0, 0.8),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.5 })
    );
    group.add(body);

    const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.9, 0.5),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
    );
    panel.position.set(0, 0.5, 0.41);
    group.add(panel);

    for (let i = 0; i < 4; i++) {
        const indicator = new THREE.Mesh(
            new THREE.SphereGeometry(0.04, 8, 8),
            new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.8 })
        );
        indicator.position.set(-0.2 + i * 0.13, 0.65, 0.42);
        indicator.name = 'indicator';
        group.add(indicator);
    }

    const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.3, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.6 })
    );
    handle.position.set(0.3, 0.5, 0.44);
    group.add(handle);

    const edgeMat = new THREE.LineBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.5 });
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.2, 2.0, 0.8)), edgeMat);
    group.add(edges);

    group.position.set(x, y, z);
    return group;
}

const CREATORS = {
    'ahu': createAHU,
    'fcu': createFCU,
    'fan': createFan,
    'main-light': createMainLight,
    'emergency-light': createEmergencyLight,
    'stage-light': createStageLight,
    'water-pump': createWaterPump,
    'drain-pump': createDrainPump,
    'water-tank': createWaterTank,
    'transformer': createTransformer,
    'switchgear': createSwitchgear,
};

export function createAllEquipment(scene) {
    const equipmentGroup = new THREE.Group();
    equipmentGroup.name = 'equipment';
    const deviceMeshes = new Map();

    const registry = iotService.getRegistry();

    for (const reg of registry) {
        const creator = CREATORS[reg.type];
        if (!creator) continue;

        const mesh = creator(reg.position.x, reg.position.y, reg.position.z);
        mesh.userData = {
            deviceId: reg.id,
            system: reg.system,
            type: reg.type,
            isEquipment: true,
        };
        mesh.traverse(child => {
            if (child.isMesh) {
                child.userData.deviceId = reg.id;
                child.userData.system = reg.system;
                child.userData.isEquipment = true;
            }
        });

        equipmentGroup.add(mesh);
        deviceMeshes.set(reg.id, mesh);
    }

    scene.add(equipmentGroup);
    return { equipmentGroup, deviceMeshes };
}

const _prevStatus = new Map();

export function updateEquipmentVisuals(deviceMeshes, snapshot) {
    const now = Date.now();
    for (const [id, mesh] of deviceMeshes) {
        const device = snapshot.devices[id];
        if (!device) continue;

        const prev = _prevStatus.get(id);
        const statusChanged = prev !== device.status;
        _prevStatus.set(id, device.status);

        const statusColor = STATUS_EMISSIVE[device.status] || STATUS_EMISSIVE.running;

        if (device.status === 'fault') {
            mesh.traverse(child => {
                if (child.isMesh && child.material) {
                    if (statusChanged && !child.userData._origEmissiveIntensity) {
                        child.userData._origEmissiveIntensity = child.material.emissiveIntensity || 0;
                        child.userData._origEmissive = child.material.emissive ? child.material.emissive.getHex() : 0;
                    }
                    child.material.emissive = new THREE.Color(statusColor);
                    child.material.emissiveIntensity = 0.6 + Math.sin(now * 0.005) * 0.4;
                    child.material.transparent = true;
                    child.material.opacity = 1.0;
                }
                if (child.name === 'light-lens') {
                    child.material.emissiveIntensity = 0.3 + Math.sin(now * 0.008) * 0.7;
                    child.material.emissive = new THREE.Color(0xef4444);
                }
                if (child.name === 'point-light' || child.name === 'spotLight') {
                    child.intensity = child.userData._origIntensity || child.intensity;
                }
            });
        } else if (device.status === 'stopped') {
            if (!statusChanged) continue;
            mesh.traverse(child => {
                if (child.isMesh && child.material) {
                    if (child.userData._origEmissive !== undefined) {
                        child.material.emissive = new THREE.Color(child.userData._origEmissive);
                        child.material.emissiveIntensity = 0;
                    }
                    child.material.transparent = true;
                    child.material.opacity = 0.5;
                }
                if (child.name === 'light-lens') {
                    child.material.emissiveIntensity = 0.1;
                    child.material.emissive = new THREE.Color(child.userData._origEmissive || 0xfef08a);
                }
                if (child.name === 'point-light' || child.name === 'spotLight') {
                    if (!child.userData._origIntensity) child.userData._origIntensity = child.intensity;
                    child.intensity = 0;
                }
            });
        } else {
            if (!statusChanged) {
                mesh.traverse(child => {
                    if (child.name === 'fan-rotor') child.rotation.y += 0.1;
                    if (child.name === 'fan-blades') child.rotation.y += 0.15;
                    if (child.name === 'light-lens') {
                        child.material.emissiveIntensity = 0.8 + Math.sin(now * 0.003) * 0.2;
                    }
                });
                continue;
            }
            mesh.traverse(child => {
                if (child.isMesh && child.material) {
                    if (child.userData._origEmissive !== undefined) {
                        child.material.emissive = new THREE.Color(child.userData._origEmissive);
                        child.material.emissiveIntensity = child.userData._origEmissiveIntensity;
                    }
                    if (child.name !== 'light-lens' && child.name !== 'water-level') {
                        child.material.opacity = 1;
                    }
                }
                if (child.name === 'light-lens') {
                    child.material.emissiveIntensity = 0.8 + Math.sin(now * 0.003) * 0.2;
                    child.material.emissive = new THREE.Color(child.userData._origEmissive || 0xfef08a);
                }
                if (child.name === 'point-light' || child.name === 'spotLight') {
                    child.intensity = child.userData._origIntensity || child.intensity;
                }
                if (child.name === 'fan-rotor') child.rotation.y += 0.1;
                if (child.name === 'fan-blades') child.rotation.y += 0.15;
            });
        }
    }
}

export { SYSTEM_COLORS, STATUS_EMISSIVE };
