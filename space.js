
import * as THREE from "three";

// =====================================
// 1. SCENE SETUP
// =====================================

const container = document.getElementById("universe-container");

if (!container) {
    throw new Error("Universe container not found.");
}

container.style.position = "relative";
container.style.overflow = "hidden";
container.style.backgroundColor = "#020307";

container.querySelectorAll("canvas").forEach(canvas => canvas.remove());

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020307);

const camera = new THREE.PerspectiveCamera(
    48,
    container.clientWidth / container.clientHeight,
    0.1,
    1500
);

camera.position.set(0, 22, 110);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

renderer.domElement.style.position = "absolute";
renderer.domElement.style.inset = "0";
renderer.domElement.style.width = "100%";
renderer.domElement.style.height = "100%";
renderer.domElement.style.zIndex = "1";
renderer.domElement.style.cursor = "grab";

container.appendChild(renderer.domElement);


// =====================================
// 2. CAMERA SETTINGS
// =====================================

const initialCameraPosition = new THREE.Vector3(0, 22, 110);
const initialLookAt = new THREE.Vector3(0, 28, -35);

const targetPosition = initialCameraPosition.clone();
const targetLookAt = initialLookAt.clone();
const currentLookAt = initialLookAt.clone();


// =====================================
// 3. LIGHTING
// =====================================

scene.add(new THREE.AmbientLight(0x8294b5, 0.65));

const mainLight = new THREE.DirectionalLight(0xffe6c8, 3);
mainLight.position.set(-45, 80, 65);
scene.add(mainLight);

const blueLight = new THREE.DirectionalLight(0x789dff, 1.1);
blueLight.position.set(60, 30, -80);
scene.add(blueLight);

const softLight = new THREE.PointLight(0xffd7ac, 100, 180);
softLight.position.set(-30, 60, 15);
scene.add(softLight);


// =====================================
// 4. TEXTURE LOADER
// =====================================

const textureLoader = new THREE.TextureLoader();

function loadTexture(path, onLoad) {
    const texture = textureLoader.load(
        path,
        onLoad,
        undefined,
        () => console.error("Texture failed to load:", path)
    );

    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

const textures = {
    earth: loadTexture("/textures/earth.jpg"),
    mars: loadTexture("/textures/mars.jpg"),
    jupiter: loadTexture("/textures/jupiter.jpg"),
    saturn: loadTexture("/textures/saturn.jpg"),
    neptune: loadTexture("/textures/neptune.jpg")
};


// =====================================
// 5. MOON IMAGE AS A 3D BACKGROUND
// =====================================

const moonBackgroundTexture = textureLoader.load(
    "/moon-landscape.png",
    () => fitMoonBackground(),
    undefined,
    () => console.error("Moon background failed to load.")
);

moonBackgroundTexture.colorSpace = THREE.SRGBColorSpace;

const moonBackground = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
        map: moonBackgroundTexture,
        depthWrite: false,
        toneMapped: false
    })
);

moonBackground.position.set(0, 28, -180);
moonBackground.renderOrder = -100;
scene.add(moonBackground);

function fitMoonBackground() {
    const image = moonBackgroundTexture.image;

    if (!image || !image.width || !image.height) return;

    const imageAspect = image.width / image.height;
    const backgroundDistance = 290;

    const visibleHeight =
        2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
        * backgroundDistance;

    const visibleWidth = visibleHeight * camera.aspect;

    let width = visibleWidth;
    let height = width / imageAspect;

    if (height < visibleHeight) {
        height = visibleHeight;
        width = height * imageAspect;
    }

    moonBackground.scale.set(width, height, 1);
}

fitMoonBackground();


// =====================================
// 6. PLANET INFORMATION
// =====================================

// Planets moved lower to create clear space for the heading.

const planetData = [

    {
        name: "About Me",
        description: "A little about my journey and who I am.",
        texture: textures.earth,
        size: 3.5,
        position: [-55, 40, -28],
        glow: "65,135,255"
    },

    {
        name: "Projects",
        description: "Things I have built and experimented with.",
        texture: textures.mars,
        size: 2.8,
        position: [-29, 49, -32],
        glow: "255,115,75"
    },

    {
        name: "Skills",
        description: "The technologies and skills I am learning.",
        texture: textures.jupiter,
        size: 4.5,
        position: [0, 54, -36],
        glow: "240,190,130"
    },

    {
        name: "Education",
        description: "My academic journey and learning.",
        texture: textures.saturn,
        size: 3.6,
        position: [30, 49, -32],
        glow: "220,185,130"
    },

    {
        name: "Contact",
        description: "Ways to get in touch with me.",
        texture: textures.neptune,
        size: 3.1,
        position: [57, 40, -27],
        glow: "80,135,255"
    }
];


// =====================================
// 7. PLANET GLOW
// =====================================

function createGlow(color, size) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;

    const ctx = canvas.getContext("2d");

    const gradient = ctx.createRadialGradient(
        128, 128, 5,
        128, 128, 128
    );

    gradient.addColorStop(0, `rgba(${color},0.5)`);
    gradient.addColorStop(0.25, `rgba(${color},0.2)`);
    gradient.addColorStop(1, `rgba(${color},0)`);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);

    const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );

    sprite.scale.set(size, size, 1);
    return sprite;
}


// =====================================
// 8. PLANET LABELS
// =====================================

function createPlanetLabel(name) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;

    const ctx = canvas.getContext("2d");

    ctx.font = "500 34px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f1f4fb";
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 9;

    ctx.fillText(name.toUpperCase(), 256, 75);

    const texture = new THREE.CanvasTexture(canvas);

    const label = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            depthWrite: false
        })
    );

    label.scale.set(8, 2, 1);
    return label;
}


// =====================================
// 9. CREATE PLANETS
// =====================================

const planets = [];

planetData.forEach((data) => {
    const planet = new THREE.Mesh(
        new THREE.SphereGeometry(data.size, 96, 96),
        new THREE.MeshStandardMaterial({
            map: data.texture,
            roughness: 0.86,
            metalness: 0
        })
    );

    planet.position.set(
        data.position[0],
        data.position[1],
        data.position[2]
    );

    planet.userData = data;

    scene.add(planet);
    planets.push(planet);

    planet.add(createGlow(data.glow, data.size * 4.5));

    const label = createPlanetLabel(data.name);

    label.position.set(0, data.size + 2.2, 0);
    planet.add(label);

    if (data.name === "Education") {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(
                data.size * 1.35,
                data.size * 2.15,
                160
            ),
            new THREE.MeshStandardMaterial({
                color: 0xcbb58f,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.85,
                roughness: 1
            })
        );

        ring.rotation.x = -1.15;
        ring.rotation.y = 0.15;

        planet.add(ring);
    }
});


// =====================================
// 10. STARS
// =====================================

const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 180; i++) {
    starPositions.push(
        (Math.random() - 0.5) * 230,
        30 + Math.random() * 100,
        -Math.random() * 100
    );
}

starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.12,
        transparent: true,
        opacity: 0.65
    })
);

scene.add(stars);


// =====================================
// 11. INFORMATION PANEL
// =====================================

const oldPanel = document.getElementById("planet-info-panel");

if (oldPanel) oldPanel.remove();

const panel = document.createElement("div");
panel.id = "planet-info-panel";

panel.style.cssText = `
    position: absolute;
    right: 30px;
    bottom: 30px;
    width: min(340px, calc(100% - 40px));
    padding: 25px;
    background: rgba(5, 9, 19, 0.94);
    border: 1px solid rgba(255,255,255,0.18);
    border-radius: 16px;
    color: white;
    z-index: 10;
    display: none;
    backdrop-filter: blur(18px);
    box-sizing: border-box;
    box-shadow: 0 15px 60px rgba(0,0,0,0.55);
`;

panel.innerHTML = `
    <p style="
        color:#9bb8e5;
        font-size:10px;
        letter-spacing:4px;
        margin:0;
    ">DISCOVER</p>

    <h2 id="planet-title" style="
        margin:13px 0;
        font-size:28px;
        font-weight:500;
    ">Planet</h2>

    <p id="planet-description" style="
        color:#c4ccdc;
        line-height:1.8;
        font-size:14px;
    "></p>

    <button id="planet-back" style="
        margin-top:15px;
        padding:11px 19px;
        border-radius:30px;
        border:1px solid rgba(255,255,255,0.4);
        background:transparent;
        color:white;
        cursor:pointer;
        font-size:12px;
        letter-spacing:1px;
    ">← BACK TO UNIVERSE</button>
`;

container.appendChild(panel);


// =====================================
// 12. CAMERA RESET
// =====================================

let selectedPlanet = null;

function resetUniverse() {
    targetPosition.copy(initialCameraPosition);
    targetLookAt.copy(initialLookAt);

    selectedPlanet = null;
    panel.style.display = "none";

    renderer.domElement.style.cursor = "grab";
}

window.addEventListener("universe:enter", resetUniverse);


// =====================================
// 13. RAYCASTER
// =====================================

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function updateMouse(event) {
    const rect = renderer.domElement.getBoundingClientRect();

    mouse.x =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

    mouse.y =
        -((event.clientY - rect.top) / rect.height) * 2 + 1;
}


// =====================================
// 14. HOVER INTERACTION
// =====================================

renderer.domElement.addEventListener("pointermove", (event) => {
    updateMouse(event);
    raycaster.setFromCamera(mouse, camera);

    const hits = raycaster.intersectObjects(planets, false);

    renderer.domElement.style.cursor =
        hits.length > 0 ? "pointer" : "grab";
});


// =====================================
// 15. CLICK INTERACTION
// =====================================

renderer.domElement.addEventListener("click", (event) => {
    updateMouse(event);
    raycaster.setFromCamera(mouse, camera);

    const hits = raycaster.intersectObjects(planets, false);

    if (hits.length === 0) return;

    selectedPlanet = hits[0].object;

    const data = selectedPlanet.userData;
    const worldPosition = new THREE.Vector3();

    selectedPlanet.getWorldPosition(worldPosition);

    targetPosition.set(
        worldPosition.x,
        worldPosition.y + 2,
        worldPosition.z + data.size * 4 + 12
    );

    targetLookAt.copy(worldPosition);

    document.getElementById("planet-title").textContent = data.name;
    document.getElementById("planet-description").textContent = data.description;

    panel.style.display = "block";
});


// =====================================
// 16. BACK BUTTON
// =====================================

document.getElementById("planet-back").addEventListener(
    "click",
    resetUniverse
);


// =====================================
// 17. ANIMATION
// =====================================

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    planets.forEach((planet) => {
        planet.rotation.y += 0.001;
    });

    stars.rotation.y += 0.000015;

    camera.position.lerp(targetPosition, 0.035);
    currentLookAt.lerp(targetLookAt, 0.04);

    camera.lookAt(currentLookAt);

    renderer.render(scene, camera);
}

animate();


// =====================================
// 18. RESPONSIVE SCREEN
// =====================================

window.addEventListener("resize", () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (width === 0 || height === 0) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.5)
    );

    fitMoonBackground();
});
