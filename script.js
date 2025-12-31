const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');
const countElement = document.getElementById('count-number');
const greetingContainer = document.getElementById('greeting-container');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Resize canvas on window resize
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// --- Fireworks Engine ---

class Particle {
    constructor(x, y, color, velocity) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.velocity = velocity;
        this.alpha = 1;
        this.friction = 0.96;
        this.gravity = 0.04;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.velocity.x *= this.friction;
        this.velocity.y *= this.friction;
        this.velocity.y += this.gravity;
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.alpha -= 0.006; // Fade out speed
    }
}

class Firework {
    constructor(x, y, targetY) {
        this.x = x;
        this.y = y;
        this.targetY = targetY;
        this.color = `hsl(${Math.random() * 360}, 100%, 60%)`;
        this.velocity = { x: 0, y: - (Math.random() * 3 + 8) }; // Speed of launch
        this.particles = [];
        this.exploded = false;
        this.trail = [];
    }

    draw() {
        if (!this.exploded) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        this.particles.forEach(particle => particle.draw());
    }

    update() {
        if (!this.exploded) {
            this.y += this.velocity.y;
            this.velocity.y += 0.05; // Gravity on the rocket

            // Explode when reaching near target or slowing down
            if (this.velocity.y >= -1 || this.y <= this.targetY) {
                this.explode();
            }
        }

        this.particles.forEach((particle, index) => {
            particle.update();
            if (particle.alpha <= 0) {
                this.particles.splice(index, 1);
            }
        });
    }

    explode() {
        this.exploded = true;
        const particleCount = 100;
        const angleIncrement = (Math.PI * 2) / particleCount;
        const powerRel = Math.random() * 2 + 3;

        for (let i = 0; i < particleCount; i++) {
            // Randomize velocity for more natural explosion
            const speed = Math.random() * powerRel + 1;
            const angle = Math.random() * Math.PI * 2;
            const velocity = {
                x: Math.cos(angle) * speed,
                y: Math.sin(angle) * speed
            };
            this.particles.push(new Particle(this.x, this.y, this.color, velocity));
        }
    }
}

let fireworks = [];
let autoLaunch = false;

function animate() {
    requestAnimationFrame(animate);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'; // Trail effect
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    fireworks.forEach((firework, index) => {
        firework.update();
        firework.draw();

        // Remove finished fireworks
        if (firework.exploded && firework.particles.length === 0) {
            fireworks.splice(index, 1);
        }
    });

    if (autoLaunch && Math.random() < 0.05) { // 5% chance per frame to launch
        const x = Math.random() * canvas.width;
        // Launch from bottom
        const y = canvas.height;
        const targetY = Math.random() * (canvas.height / 2);
        fireworks.push(new Firework(x, y, targetY));
    }
}
animate();


// --- Logic Flow ---

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function startCountdown() {
    const sequence = [1, 2, 3];

    for (let num of sequence) {
        countElement.innerText = num;
        countElement.classList.add('show');
        await wait(900); // Hold for a bit
        countElement.classList.remove('show');
        await wait(300); // Fade out interval
    }

    // Sequence done
    document.getElementById('countdown-container').style.display = 'none';
    showCelebration();
}

const loveContainer = document.getElementById('love-container');

function showCelebration() {
    // Show Greeting
    greetingContainer.classList.add('visible');

    // Start Fireworks
    autoLaunch = true;

    // Launch a few initial burst fireworks immediately
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const x = Math.random() * canvas.width;
            const y = canvas.height;
            const targetY = Math.random() * (canvas.height / 2);
            fireworks.push(new Firework(x, y, targetY));
        }, i * 200);
    }

    // Switch to Love Message after 4 seconds
    setTimeout(async () => {
        greetingContainer.classList.remove('visible'); // Fade out
        await wait(2000); // Wait for fade out
        loveContainer.classList.add('visible'); // Fade in
    }, 4000);
}

// Start everything when the page loads
startCountdown();
