import * as THREE from 'three';

const sharedGeos = {};
const sharedMats = {};

function getGeo(key, factory) {
    if (!sharedGeos[key]) sharedGeos[key] = factory();
    return sharedGeos[key];
}

function getMat(key, factory) {
    if (!sharedMats[key]) sharedMats[key] = factory();
    return sharedMats[key];
}

function yieldFrame() {
    return new Promise(resolve => requestAnimationFrame(resolve));
}

export async function createVenue(scene, onProgress) {
    const venueGroup = new THREE.Group();
    venueGroup.name = 'venue';

    const mat = {
        floor: getMat('vFloor', () => new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8, metalness: 0.1 })),
        wall: getMat('vWall', () => new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.2, transparent: true, opacity: 0.6 })),
        roof: getMat('vRoof', () => new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.5, metalness: 0.4, transparent: true, opacity: 0.55 })),
        pillar: getMat('vPillar', () => new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.6 })),
        beam: getMat('vBeam', () => new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.5 })),
        glass: getMat('vGlass', () => new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.25 })),
        ground: getMat('vGround', () => new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0.0 })),
        accentLine: getMat('vAccent', () => new THREE.LineBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.5 })),
        duct: getMat('vDuct', () => new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.6, metalness: 0.3, transparent: true, opacity: 0.5 })),
        hotPipe: getMat('vHotPipe', () => new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.5 })),
        coldPipe: getMat('vColdPipe', () => new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4, metalness: 0.5 })),
        cableTray: getMat('vCable', () => new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.5, metalness: 0.4, transparent: true, opacity: 0.6 })),
        entrance: getMat('vEntrance', () => new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.4, metalness: 0.3 })),
        zone: getMat('vZone', () => new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.9, transparent: true, opacity: 0.06 })),
        ramp: getMat('vRamp', () => new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })),
    };

    if (onProgress) onProgress(0.05);

    const ground = new THREE.Mesh(
        getGeo('vGround', () => new THREE.PlaneGeometry(80, 80)),
        mat.ground
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    venueGroup.add(ground);

    const gridHelper = new THREE.GridHelper(80, 40, 0x1e3a5f, 0x0f172a);
    gridHelper.position.y = 0.01;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.4;
    venueGroup.add(gridHelper);

    await yieldFrame();
    if (onProgress) onProgress(0.15);

    const VW = 50, VD = 28, VH = 8, WT = 0.6;

    const floor = new THREE.Mesh(
        getGeo('vFloor', () => new THREE.BoxGeometry(VW, 0.3, VD)),
        mat.floor
    );
    floor.position.y = 0.15;
    floor.receiveShadow = true;
    venueGroup.add(floor);

    const floorLinesMat = new THREE.LineBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.15 });
    const floorLines = [];
    for (let i = -VD / 2; i <= VD / 2; i += 7) {
        floorLines.push(new THREE.Vector3(-VW / 2, 0.32, i), new THREE.Vector3(VW / 2, 0.32, i));
    }
    for (let i = -VW / 2; i <= VW / 2; i += 7) {
        floorLines.push(new THREE.Vector3(i, 0.32, -VD / 2), new THREE.Vector3(i, 0.32, VD / 2));
    }
    venueGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(floorLines), floorLinesMat));

    await yieldFrame();
    if (onProgress) onProgress(0.25);

    const wallGeo = getGeo('vWallBox', () => new THREE.BoxGeometry(VW, VH, WT));
    const wallSideGeo = getGeo('vWallSide', () => new THREE.BoxGeometry(WT, VH, VD));

    const wallFront = new THREE.Mesh(wallGeo, mat.wall);
    wallFront.position.set(0, VH / 2, -VD / 2);
    venueGroup.add(wallFront);

    const wallBack = new THREE.Mesh(wallGeo, mat.wall);
    wallBack.position.set(0, VH / 2, VD / 2);
    venueGroup.add(wallBack);

    const wallLeft = new THREE.Mesh(wallSideGeo, mat.wall);
    wallLeft.position.set(-VW / 2, VH / 2, 0);
    venueGroup.add(wallLeft);

    const wallRight = new THREE.Mesh(wallSideGeo, mat.wall);
    wallRight.position.set(VW / 2, VH / 2, 0);
    venueGroup.add(wallRight);

    const glassStripH = 2.5, glassY = 3.5;
    const glassFrontGeo = getGeo('vGlassFront', () => new THREE.PlaneGeometry(VW - 2, glassStripH));
    const glassSideGeo = getGeo('vGlassSide', () => new THREE.PlaneGeometry(VD - 2, glassStripH));

    const gf = new THREE.Mesh(glassFrontGeo, mat.glass);
    gf.position.set(0, glassY, -VD / 2 + 0.05);
    venueGroup.add(gf);

    const gb = new THREE.Mesh(glassFrontGeo, mat.glass);
    gb.position.set(0, glassY, VD / 2 - 0.05);
    gb.rotation.y = Math.PI;
    venueGroup.add(gb);

    const gl = new THREE.Mesh(glassSideGeo, mat.glass);
    gl.position.set(-VW / 2 + 0.05, glassY, 0);
    gl.rotation.y = Math.PI / 2;
    venueGroup.add(gl);

    const gr = new THREE.Mesh(glassSideGeo, mat.glass);
    gr.position.set(VW / 2 - 0.05, glassY, 0);
    gr.rotation.y = -Math.PI / 2;
    venueGroup.add(gr);

    await yieldFrame();
    if (onProgress) onProgress(0.4);

    const roofGeo = getGeo('vRoofBox', () => new THREE.BoxGeometry(VW + 1, 0.4, VD + 1));
    const roof = new THREE.Mesh(roofGeo, mat.roof);
    roof.position.y = VH + 0.2;
    roof.castShadow = true;
    venueGroup.add(roof);

    const roofEdge = new THREE.LineSegments(
        getGeo('vRoofEdge', () => new THREE.EdgesGeometry(roofGeo)),
        mat.accentLine
    );
    roofEdge.position.copy(roof.position);
    venueGroup.add(roofEdge);

    await yieldFrame();
    if (onProgress) onProgress(0.5);

    const pillarGeo = getGeo('vPillarBox', () => new THREE.BoxGeometry(0.6, VH, 0.6));
    const pillarPositions = [];
    for (let x = -VW / 2 + 5; x <= VW / 2 - 5; x += 10) {
        for (let z = -VD / 2 + 4; z <= VD / 2 - 4; z += 10) {
            pillarPositions.push({ x, z });
        }
    }
    for (const pp of pillarPositions) {
        const pillar = new THREE.Mesh(pillarGeo, mat.pillar);
        pillar.position.set(pp.x, VH / 2, pp.z);
        venueGroup.add(pillar);
    }

    const beamGeo = getGeo('vBeamBox', () => new THREE.BoxGeometry(VW - 2, 0.4, 0.4));
    for (let z = -VD / 2 + 4; z <= VD / 2 - 4; z += 10) {
        const beam = new THREE.Mesh(beamGeo, mat.beam);
        beam.position.set(0, VH - 0.2, z);
        venueGroup.add(beam);
    }

    const crossBeamGeo = getGeo('vCrossBeam', () => new THREE.BoxGeometry(0.3, 0.3, VD - 2));
    for (let x = -VW / 2 + 5; x <= VW / 2 - 5; x += 10) {
        const cbeam = new THREE.Mesh(crossBeamGeo, mat.beam);
        cbeam.position.set(x, VH - 0.1, 0);
        venueGroup.add(cbeam);
    }

    await yieldFrame();
    if (onProgress) onProgress(0.65);

    const ductGeo = getGeo('vDuctBox', () => new THREE.BoxGeometry(1.2, 0.8, 0.8));
    const ductRunGeo = getGeo('vDuctRun', () => new THREE.BoxGeometry(0.6, 0.5, VD - 8));
    for (let x = -VW / 2 + 5; x <= VW / 2 - 5; x += 10) {
        const duct = new THREE.Mesh(ductGeo, mat.duct);
        duct.position.set(x, VH - 1.2, -VD / 2 + 3);
        venueGroup.add(duct);

        const ductRun = new THREE.Mesh(ductRunGeo, mat.duct);
        ductRun.position.set(x, VH - 1.0, 0);
        venueGroup.add(ductRun);
    }

    const pipeGeo = getGeo('vPipe', () => new THREE.CylinderGeometry(0.12, 0.12, VW - 4, 6));
    const vPipeGeo = getGeo('vVPipe', () => new THREE.CylinderGeometry(0.1, 0.1, VH - 2, 6));

    const hotPipe = new THREE.Mesh(pipeGeo, mat.hotPipe);
    hotPipe.rotation.z = Math.PI / 2;
    hotPipe.position.set(0, VH - 1.8, VD / 2 - 3);
    venueGroup.add(hotPipe);

    const coldPipe = new THREE.Mesh(pipeGeo, mat.coldPipe);
    coldPipe.rotation.z = Math.PI / 2;
    coldPipe.position.set(0, VH - 2.1, VD / 2 - 3);
    venueGroup.add(coldPipe);

    for (let x = -VW / 2 + 5; x <= VW / 2 - 5; x += 10) {
        const vPipe = new THREE.Mesh(vPipeGeo, mat.coldPipe);
        vPipe.position.set(x + 0.3, VH / 2 - 0.5, VD / 2 - 3);
        venueGroup.add(vPipe);
    }

    await yieldFrame();
    if (onProgress) onProgress(0.8);

    const cableTrayGeo = getGeo('vCableTray', () => new THREE.BoxGeometry(VW - 4, 0.15, 0.8));
    const cableTray = new THREE.Mesh(cableTrayGeo, mat.cableTray);
    cableTray.position.set(0, VH - 2.5, -VD / 2 + 2);
    venueGroup.add(cableTray);

    const entrance = new THREE.Mesh(
        getGeo('vEntrance', () => new THREE.BoxGeometry(6, 4, 1)),
        mat.entrance
    );
    entrance.position.set(0, 2, -VD / 2 - 0.5);
    venueGroup.add(entrance);

    const entranceGlass = new THREE.Mesh(
        getGeo('vEGlass', () => new THREE.PlaneGeometry(5, 3.8)),
        mat.glass
    );
    entranceGlass.position.set(0, 2, -VD / 2 - 0.98);
    venueGroup.add(entranceGlass);

    for (let i = 0; i < 3; i++) {
        const zone = new THREE.Mesh(
            getGeo('vZone' + i, () => new THREE.PlaneGeometry(14, 24)),
            mat.zone
        );
        zone.rotation.x = -Math.PI / 2;
        zone.position.set(-14 + i * 14, 0.35, 0);
        venueGroup.add(zone);
    }

    const mezzFloorGeo = getGeo('vMezz', () => new THREE.BoxGeometry(8, 0.2, 10));
    const mezzanineLeft = new THREE.Mesh(mezzFloorGeo, mat.floor);
    mezzanineLeft.position.set(-VW / 2 + 4.5, 3, 0);
    venueGroup.add(mezzanineLeft);

    const mezzanineRight = new THREE.Mesh(mezzFloorGeo, mat.floor);
    mezzanineRight.position.set(VW / 2 - 4.5, 3, 0);
    venueGroup.add(mezzanineRight);

    const rampGeo = getGeo('vRamp', () => new THREE.BoxGeometry(3, 0.15, 5));
    const rampLeft = new THREE.Mesh(rampGeo, mat.ramp);
    rampLeft.position.set(-VW / 2 + 7, 1.5, 0);
    rampLeft.rotation.x = -0.3;
    venueGroup.add(rampLeft);

    const rampRight = new THREE.Mesh(rampGeo, mat.ramp);
    rampRight.position.set(VW / 2 - 7, 1.5, 0);
    rampRight.rotation.x = -0.3;
    venueGroup.add(rampRight);

    if (onProgress) onProgress(1.0);

    scene.add(venueGroup);
    return venueGroup;
}
