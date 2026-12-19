
import * as THREE from "three";

// =====================================
// 1. SCENE SETUP
// =====================================

const container = document.getElementById("universe-container");

if (!container) {
    throw new Error("Universe container not found.");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030713);

const camera = new THREE.PerspectiveCamera(
    55,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

camera.position.set(0, 0, 18);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

container.appendChild(renderer.domElement);


// =====================================
// 2. LIGHTING
// =====================================

scene.add(new THREE.AmbientLight(0x8298c0, 1.1));

const sunlight = new THREE.DirectionalLight(0xffe5c2, 3.5);
sunlight.position.set(-8, 10, 12);
scene.add(sunlight);

const blueLight = new THREE.PointLight(0x477dff, 30, 40);
blueLight.position.set(8, 3, -5);
scene.add(blueLight);


// =====================================
// 3. TEXTURE LOADER
// =====================================

const textureLoader = new THREE.TextureLoader();

function loadTexture(url) {
    const texture = textureLoader.load(
        url,
        undefined,
        undefined,
        () => console.warn("Texture could not load:", url)
    );

    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}


// =====================================
// 4. STARS
// =====================================

const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 1800; i++) {
    starPositions.push(
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 75,
        (Math.random() - 0.5) * 70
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
        size: 0.075,
        transparent: true,
        opacity: 0.85
    })
);

scene.add(stars);


// =====================================
// 5. PLANET INFORMATION
// =====================================

const planetData = [
    {
        name: "About Me",
        description: "A little about my journey and who I am.",
        texture: "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg",
        x: -6,
        size: 0.85
    },
    {
        name: "Skills",
        description: "The technologies and skills I am learning.",
        texture: "https://threejs.org/examples/textures/planets/saturn.jpg",
        x: -3,
        size: 0.75
    },
    {
        name: "Projects",
        description: "Things I have built and experimented with.",
        texture: "https://threejs.org/examples/textures/planets/mars_1k_color.jpg",
        x: 0,
        size: 1
    },
    {
        name: "Education",
        description: "My academic journey and learning.",
        texture: "https://threejs.org/examples/textures/planets/neptune.jpg",
        x: 3,
        size: 0.85
    },
    {
        name: "Contact",
        description: "Ways to get in touch with me.",
        texture: "https://threejs.org/examples/textures/planets/moon_1024.jpg",
        x: 6,
        size: 0.9
    }
];


// =====================================
// 6. ATMOSPHERE EFFECT
// =====================================

function createAtmosphere(radius, color) {

    const geometry = new THREE.SphereGeometry(
        radius * 1.09,
        64,
        64
    );

    const material = new THREE.ShaderMaterial({

        uniforms: {
            glowColor: {
                value: new THREE.Color(color)
            }
        },

        vertexShader: `
            varying vec3 vNormal;

            void main() {
                vNormal = normalize(normalMatrix * normal);

                gl_Position = projectionMatrix *
                    modelViewMatrix *
                    vec4(position, 1.0);
            }
        `,

        fragmentShader: `
            uniform vec3 glowColor;
            varying vec3 vNormal;

            void main() {
                float intensity = pow(
                    0.75 - dot(vNormal, vec3(0.0, 0.0, 1.0)),
                    3.0
                );

                gl_FragColor = vec4(
                    glowColor,
                    intensity * 0.65
                );
            }
        `,

        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false
    });

    return new THREE.Mesh(geometry, material);
}


// =====================================
// 7. PLANET LABELS
// =====================================

function createPlanetLabel(name) {

    const canvas = document.createElement("canvas");

    canvas.width = 512;
    canvas.height = 128;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";

    ctx.fillText(name.toUpperCase(), 256, 75);

    const texture = new THREE.CanvasTexture(canvas);

    const label = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            depthWrite: false
        })
    );

    label.scale.set(2.5, 0.65, 1);

    return label;
}


// =====================================
// 8. CREATE PLANETS
// =====================================


const planets = [];

planetData.forEach((data) => {

    const colors = {
        "About Me": 0x2879c7,
        "Skills": 0xd6a46b,
        "Projects": 0xb94b32,
        "Education": 0x3159bd,
        "Contact": 0x99999d
    };

    const geometry = new THREE.SphereGeometry(
        data.size,
        96,
        96
    );

    // Earth uses unlit material to stay bright.
    const material = data.name === "About Me"
        ? new THREE.MeshBasicMaterial({ color: colors[data.name] })
        : new THREE.MeshStandardMaterial({
            color: colors[data.name],
            roughness: 0.9
        });

    const planet = new THREE.Mesh(geometry, material);

    planet.position.set(data.x, 1.1, 0);
    planet.userData = data;

    scene.add(planet);
    planets.push(planet);

    // Load Earth's local texture.
    if (data.name === "About Me") {
        textureLoader.load(
            "/textures/earth.jpg",
            (texture) => {
                texture.colorSpace = THREE.SRGBColorSpace;
                material.map = texture;
                material.color.set(0xffffff);
                material.needsUpdate = true;
                console.log("Earth texture loaded!");
            },
            undefined,
            (error) => {
                console.error("Earth texture failed to load:", error);
            }
        );
    }

    const label = createPlanetLabel(data.name);
    label.position.set(0, data.size + 0.8, 0);
    planet.add(label);

    const glowColors = {
        "About Me": 0x5599ff,
        "Skills": 0xe6c58b,
        "Projects": 0xff6633,
        "Education": 0x4488ff,
        "Contact": 0xaaaaaa
    };

    planet.add(createAtmosphere(data.size, glowColors[data.name]));

    if (data.name === "Skills") {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(1.05, 1.5, 128),
            new THREE.MeshStandardMaterial({
                color: 0xd6c29c,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.85
            })
        );

        ring.rotation.x = -0.35;
        planet.add(ring);
    }
});

// =====================================
// 9. MOON
// =====================================

const moonGeometry = new THREE.SphereGeometry(
    4.2,
    96,
    96
);

const moonMaterial = new THREE.MeshStandardMaterial({
    map: loadTexture(
        "https://threejs.org/examples/textures/planets/moon_1024.jpg"
    ),
    roughness: 1
});

const moon = new THREE.Mesh(
    moonGeometry,
    moonMaterial
);

moon.position.set(0, -6.5, -1.5);

scene.add(moon);


// =====================================
// 10. CAMERA SETTINGS
// =====================================

const targetPosition = new THREE.Vector3(0, 0, 18);

const targetLookAt = new THREE.Vector3(0, 0, 0);

const currentLookAt = new THREE.Vector3(0, 0, 0);

let selectedPlanet = null;

// =====================================
// CINEMATIC CAMERA ENTRANCE
// =====================================

window.addEventListener("universe:enter", () => {

    // Start farther away from the planets
    camera.position.set(0, 0, 42);

    // Final camera position
    targetPosition.set(0, 0, 18);

    targetLookAt.set(0, 0, 0);
    currentLookAt.set(0, 0, 0);

    selectedPlanet = null;

    panel.style.display = "none";
});



// =====================================
// 11. INFORMATION PANEL
// =====================================

const panel = document.createElement("div");

panel.style.cssText = `
    position: absolute;
    right: 35px;
    bottom: 35px;
    width: min(340px, calc(100% - 40px));
    padding: 25px;
    background: rgba(12, 20, 38, 0.94);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 18px;
    color: white;
    z-index: 10;
    display: none;
    backdrop-filter: blur(15px);
    box-sizing: border-box;
`;

panel.innerHTML = `
    <p style="
        color:#9eacc8;
        font-size:11px;
        letter-spacing:3px;
    ">
        DISCOVER
    </p>

    <h2 id="planet-title" style="
        margin:12px 0;
        font-size:28px;
    ">
        Planet
    </h2>

    <p id="planet-description" style="
        color:#c0c8d8;
        line-height:1.7;
    "></p>

    <button id="planet-back" style="
        margin-top:20px;
        padding:11px 18px;
        border-radius:25px;
        border:1px solid #8794ad;
        background:transparent;
        color:white;
        cursor:pointer;
    ">
        ← Back to planets
    </button>
`;

container.appendChild(panel);


// =====================================
// 12. PLANET CLICK INTERACTION
// =====================================

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener("click", (event) => {

    const rect = renderer.domElement.getBoundingClientRect();

    mouse.x =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

    mouse.y =
        -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const hits = raycaster.intersectObjects(planets);

    if (hits.length === 0) return;

    selectedPlanet = hits[0].object;

    const data = selectedPlanet.userData;

    targetPosition.set(
        selectedPlanet.position.x,
        selectedPlanet.position.y + 0.5,
        selectedPlanet.position.z + 5
    );

    targetLookAt.copy(selectedPlanet.position);

    document.getElementById("planet-title").textContent =
        data.name;

    document.getElementById("planet-description").textContent =
        data.description;

    panel.style.display = "block";
});


// =====================================
// 13. BACK TO PLANETS
// =====================================

document.getElementById("planet-back").addEventListener("click", () => {

    selectedPlanet = null;

    targetPosition.set(0, 0, 18);

    targetLookAt.set(0, 0, 0);

    panel.style.display = "none";
});


// =====================================
// 14. ANIMATION
// =====================================

function animate() {

    requestAnimationFrame(animate);

    planets.forEach((planet) => {

        if (planet !== selectedPlanet) {
            planet.rotation.y += 0.002;
        }
    });

    moon.rotation.y += 0.0003;

    stars.rotation.y += 0.00008;

    // Smooth camera movement

    camera.position.lerp(targetPosition, 0.035);

    currentLookAt.lerp(targetLookAt, 0.05);

    camera.lookAt(currentLookAt);

    renderer.render(scene, camera);
}

animate();


// =====================================
// 15. RESPONSIVE SCREEN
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
});
