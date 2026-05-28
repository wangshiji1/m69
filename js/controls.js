import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let iotServiceInstance = null;

export function setIoTService(service) {
    iotServiceInstance = service;
}

export class SceneManager {
    constructor(camera, renderer, canvas) {
        this.camera = camera;
        this.renderer = renderer;
        this.canvas = canvas;

        this.orbitControls = new OrbitControls(camera, canvas);
        this.orbitControls.enableDamping = true;
        this.orbitControls.dampingFactor = 0.08;
        this.orbitControls.maxPolarAngle = Math.PI / 2.1;
        this.orbitControls.minDistance = 5;
        this.orbitControls.maxDistance = 80;
        this.orbitControls.target.set(0, 3, 0);

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        this.roamMode = false;
        this.roamVelocity = new THREE.Vector3();
        this.roamDirection = new THREE.Vector3();
        this.keys = { w: false, a: false, s: false, d: false, q: false, e: false };
        this.roamSpeed = 0.15;
        this.yaw = 0;
        this.pitch = 0;
        this.isPointerLocked = false;

        this.selectedDevice = null;
        this.hoveredDevice = null;
        this.onDeviceClick = null;
        this.onDeviceHover = null;

        this.faultHighlightRings = new Map();
        this.clock = new THREE.Clock();

        this._bindEvents();
    }

    _bindEvents() {
        this.canvas.addEventListener('click', (e) => this._onClick(e));
        this.canvas.addEventListener('mousemove', (e) => this._onMouseMove(e));
        document.addEventListener('keydown', (e) => this._onKeyDown(e));
        document.addEventListener('keyup', (e) => this._onKeyUp(e));
        document.addEventListener('pointerlockchange', () => this._onPointerLockChange());
    }

    _onClick(event) {
        if (this.roamMode && !this.isPointerLocked) {
            this.canvas.requestPointerLock();
            return;
        }
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }

    _onMouseMove(event) {
        if (this.roamMode && this.isPointerLocked) {
            const movementX = event.movementX || 0;
            const movementY = event.movementY || 0;
            this.yaw -= movementX * 0.002;
            this.pitch -= movementY * 0.002;
            this.pitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.pitch));
            return;
        }

        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }

    _onKeyDown(event) {
        const key = event.key.toLowerCase();
        if (key in this.keys) {
            this.keys[key] = true;
        }
        if (key === 'escape' && this.roamMode) {
            this.exitRoamMode();
        }
    }

    _onKeyUp(event) {
        const key = event.key.toLowerCase();
        if (key in this.keys) {
            this.keys[key] = false;
        }
    }

    _onPointerLockChange() {
        this.isPointerLocked = document.pointerLockElement === this.canvas;
        if (!this.isPointerLocked && this.roamMode) {
            Object.keys(this.keys).forEach(k => this.keys[k] = false);
        }
    }

    enterRoamMode() {
        this.roamMode = true;
        this.orbitControls.enabled = false;
        this.yaw = Math.atan2(-this.camera.getWorldDirection(new THREE.Vector3()).x, -this.camera.getWorldDirection(new THREE.Vector3()).z);
        this.pitch = Math.asin(this.camera.getWorldDirection(new THREE.Vector3()).y);
        this.canvas.requestPointerLock();
    }

    exitRoamMode() {
        this.roamMode = false;
        this.orbitControls.enabled = true;
        Object.keys(this.keys).forEach(k => this.keys[k] = false);
        if (document.pointerLockElement === this.canvas) {
            document.exitPointerLock();
        }
    }

    setOverview() {
        this.exitRoamMode();
        const targetPos = new THREE.Vector3(0, 40, 30);
        const targetLook = new THREE.Vector3(0, 0, 0);
        this._animateCameraTo(targetPos, targetLook);
    }

    setFreeView() {
        this.exitRoamMode();
        const targetPos = new THREE.Vector3(30, 20, 30);
        const targetLook = new THREE.Vector3(0, 3, 0);
        this._animateCameraTo(targetPos, targetLook);
    }

    focusOnDevice(deviceId, deviceMeshes) {
        const mesh = deviceMeshes.get(deviceId);
        if (!mesh) return;

        const worldPos = new THREE.Vector3();
        mesh.getWorldPosition(worldPos);

        const offset = new THREE.Vector3(8, 6, 8);
        const targetPos = worldPos.clone().add(offset);
        const targetLook = worldPos.clone();

        this._animateCameraTo(targetPos, targetLook);
    }

    _animateCameraTo(targetPos, targetLook) {
        const startPos = this.camera.position.clone();
        const startTarget = this.orbitControls.target.clone();
        const duration = 1200;
        const startTime = Date.now();

        const animateStep = () => {
            const elapsed = Date.now() - startTime;
            const t = Math.min(elapsed / duration, 1);
            const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

            this.camera.position.lerpVectors(startPos, targetPos, ease);
            this.orbitControls.target.lerpVectors(startTarget, targetLook, ease);
            this.orbitControls.update();

            if (t < 1) {
                requestAnimationFrame(animateStep);
            }
        };
        animateStep();
    }

    performRaycast(scene) {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(scene.children, true);

        for (const hit of intersects) {
            let obj = hit.object;
            while (obj && !obj.userData.isEquipment) {
                obj = obj.parent;
            }
            if (obj && obj.userData.isEquipment) {
                return obj.userData.deviceId;
            }
        }
        return null;
    }

    updateRoamMovement() {
        if (!this.roamMode) return;

        const forward = new THREE.Vector3(
            -Math.sin(this.yaw),
            0,
            -Math.cos(this.yaw)
        ).normalize();

        const right = new THREE.Vector3(
            Math.cos(this.yaw),
            0,
            -Math.sin(this.yaw)
        ).normalize();

        this.roamVelocity.set(0, 0, 0);

        if (this.keys.w) this.roamVelocity.add(forward);
        if (this.keys.s) this.roamVelocity.sub(forward);
        if (this.keys.d) this.roamVelocity.add(right);
        if (this.keys.a) this.roamVelocity.sub(right);
        if (this.keys.e) this.roamVelocity.y += 1;
        if (this.keys.q) this.roamVelocity.y -= 1;

        if (this.roamVelocity.length() > 0) {
            this.roamVelocity.normalize().multiplyScalar(this.roamSpeed);
        }

        this.camera.position.add(this.roamVelocity);

        this.camera.position.y = Math.max(1.5, this.camera.position.y);
        this.camera.position.y = Math.min(15, this.camera.position.y);

        const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
        this.camera.quaternion.setFromEuler(euler);
    }

    addFaultHighlight(deviceId, position, scene, index) {
        if (this.faultHighlightRings.has(deviceId)) return;

        const idx = index || 0;
        const heightOffset = idx * 1.8;
        const phaseOffset = idx * 1.2;

        const ringGroup = new THREE.Group();
        ringGroup.name = 'fault-highlight';

        const ringMat = new THREE.MeshBasicMaterial({
            color: 0xef4444,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide,
            depthWrite: false,
        });

        const ringGeo = new THREE.RingGeometry(1.0, 1.4, 24);
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.1;
        ring.renderOrder = 999;
        ringGroup.add(ring);

        const ringGeo2 = new THREE.RingGeometry(1.6, 1.8, 24);
        const ringMat2 = new THREE.MeshBasicMaterial({
            color: 0xef4444,
            transparent: true,
            opacity: 0.25,
            side: THREE.DoubleSide,
            depthWrite: false,
        });
        const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
        ring2.rotation.x = -Math.PI / 2;
        ring2.position.y = 0.1;
        ring2.renderOrder = 999;
        ringGroup.add(ring2);

        const beaconHeight = 6 + heightOffset;
        const beaconGeo = new THREE.ConeGeometry(0.3, 1.2, 6);
        const beaconMat = new THREE.MeshBasicMaterial({
            color: 0xef4444,
            transparent: true,
            opacity: 0.8,
            depthWrite: false,
        });
        const beacon = new THREE.Mesh(beaconGeo, beaconMat);
        beacon.position.y = beaconHeight;
        beacon.renderOrder = 1000;
        ringGroup.add(beacon);

        const lineGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0.1, 0),
            new THREE.Vector3(0, beaconHeight - 0.6, 0),
        ]);
        const lineMat = new THREE.LineBasicMaterial({
            color: 0xef4444,
            transparent: true,
            opacity: 0.4,
            depthWrite: false,
        });
        const line = new THREE.Line(lineGeo, lineMat);
        line.renderOrder = 998;
        ringGroup.add(line);

        const canvas2 = document.createElement('canvas');
        canvas2.width = 256;
        canvas2.height = 64;
        const ctx = canvas2.getContext('2d');
        ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.beginPath();
        ctx.roundRect(4, 4, 248, 56, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 200, 200, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(4, 4, 248, 56, 8);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const device = iotServiceInstance?.getDevice(deviceId);
        const label = device ? `⚠ ${device.name}` : deviceId;
        ctx.fillText(label, 128, 32);

        const texture = new THREE.CanvasTexture(canvas2);
        texture.needsUpdate = true;
        const spriteMat = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            depthWrite: false,
            depthTest: false,
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.position.y = beaconHeight + 1.2;
        sprite.scale.set(3.5, 0.9, 1);
        sprite.renderOrder = 1001;
        ringGroup.add(sprite);

        ringGroup.position.set(position.x, 0, position.z);

        scene.add(ringGroup);
        this.faultHighlightRings.set(deviceId, {
            group: ringGroup,
            rings: [ring, ring2],
            beacon,
            line,
            sprite,
            phaseOffset,
            heightOffset,
            texture,
        });
    }

    removeFaultHighlight(deviceId, scene) {
        const data = this.faultHighlightRings.get(deviceId);
        if (!data) return;
        scene.remove(data.group);
        data.group.traverse(child => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (child.material.map) child.material.map.dispose();
                child.material.dispose();
            }
        });
        if (data.texture) data.texture.dispose();
        this.faultHighlightRings.delete(deviceId);
    }

    updateFaultHighlights() {
        const time = Date.now() * 0.001;
        for (const [id, data] of this.faultHighlightRings) {
            const t = time + data.phaseOffset;
            const scale = 1 + Math.sin(t * 3) * 0.12;
            data.rings[0].scale.set(scale, scale, 1);
            data.rings[1].scale.set(1 / scale, 1 / scale, 1);
            data.rings[0].rotation.z = t * 0.5;
            data.rings[1].rotation.z = -t * 0.3;

            const opacity = 0.3 + Math.sin(t * 4) * 0.25;
            data.rings[0].material.opacity = opacity;
            data.rings[1].material.opacity = opacity * 0.5;

            data.beacon.position.y = (6 + data.heightOffset) + Math.sin(t * 2) * 0.3;
            data.beacon.material.opacity = 0.5 + Math.sin(t * 5) * 0.4;
            data.beacon.rotation.y = t * 1.5;

            data.sprite.position.y = data.beacon.position.y + 1.2;

            data.line.material.opacity = opacity * 0.5;
        }
    }

    getMouseNDC() {
        return this.mouse;
    }

    update() {
        if (this.roamMode) {
            this.updateRoamMovement();
        } else {
            this.orbitControls.update();
        }
        this.updateFaultHighlights();
    }

    dispose() {
        this.orbitControls.dispose();
    }
}
