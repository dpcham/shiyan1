const menuBtn = document.querySelector(".menu-btn");
const navLinks = document.querySelector(".nav-links");
const contactForm = document.getElementById("contactForm");
const formNote = document.getElementById("formNote");

menuBtn.addEventListener("click", () => {
  menuBtn.classList.toggle("active");
  navLinks.classList.toggle("open");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuBtn.classList.remove("active");
    navLinks.classList.remove("open");
  });
});

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  formNote.textContent = "感谢你的留言！（演示站点，消息未实际发送）";
  contactForm.reset();
  setTimeout(() => {
    formNote.textContent = "";
  }, 4000);
});

(function initPhoneRotation() {
  const scene = document.getElementById("phoneScene");
  const phone = document.getElementById("phone3d");
  if (!scene || !phone) return;

  let rotX = -8;
  let rotY = 25;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let autoRotate = true;
  let autoId = null;

  function applyRotation() {
    phone.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  }

  function startAutoRotate() {
    if (autoId) return;
    autoId = setInterval(() => {
      if (!dragging && autoRotate) {
        rotY += 0.4;
        applyRotation();
      }
    }, 30);
  }

  function stopAutoRotateTemporarily() {
    autoRotate = false;
    clearTimeout(stopAutoRotateTemporarily.timer);
    stopAutoRotateTemporarily.timer = setTimeout(() => {
      autoRotate = true;
    }, 3000);
  }
  stopAutoRotateTemporarily.timer = null;

  function onPointerDown(e) {
    dragging = true;
    scene.classList.add("is-dragging");
    lastX = e.clientX;
    lastY = e.clientY;
    stopAutoRotateTemporarily();
    scene.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    rotY += dx * 0.5;
    rotX -= dy * 0.4;
    rotX = Math.max(-60, Math.min(60, rotX));
    lastX = e.clientX;
    lastY = e.clientY;
    applyRotation();
  }

  function onPointerUp(e) {
    dragging = false;
    scene.classList.remove("is-dragging");
    scene.releasePointerCapture(e.pointerId);
  }

  scene.addEventListener("pointerdown", onPointerDown);
  scene.addEventListener("pointermove", onPointerMove);
  scene.addEventListener("pointerup", onPointerUp);
  scene.addEventListener("pointercancel", onPointerUp);

  scene.addEventListener("mousemove", (e) => {
    if (dragging) return;
    const rect = scene.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rotY = 25 + x * 50;
    rotX = -8 - y * 30;
    applyRotation();
  });

  applyRotation();
  startAutoRotate();
})();

(function initStarCarousel() {
  const track = document.getElementById("carouselTrack");
  const dotsWrap = document.getElementById("carouselDots");
  const prevBtn = document.querySelector(".carousel-btn--prev");
  const nextBtn = document.querySelector(".carousel-btn--next");
  if (!track || !dotsWrap) return;

  const slides = track.querySelectorAll(".star-slide");
  let current = 0;
  let autoTimer = null;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "carousel-dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", `第 ${i + 1} 位球星`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const dots = dotsWrap.querySelectorAll(".carousel-dot");

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle("active", i === current));
  }

  function next() {
    goTo(current + 1);
  }

  function prev() {
    goTo(current - 1);
  }

  function startAuto() {
    autoTimer = setInterval(next, 4500);
  }

  function resetAuto() {
    clearInterval(autoTimer);
    startAuto();
  }

  prevBtn.addEventListener("click", () => {
    prev();
    resetAuto();
  });

  nextBtn.addEventListener("click", () => {
    next();
    resetAuto();
  });

  startAuto();
})();

(function initRocketTrail() {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.id = "rocketCanvas";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  const rockets = [];
  let mouseX = -100;
  let mouseY = -100;
  let lastX = -100;
  let lastY = -100;
  let lastSpawn = 0;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  class Rocket {
    constructor(x, y, angle, speed) {
      this.x = x;
      this.y = y;
      this.angle = angle;
      this.speed = speed;
      this.life = 1;
      this.decay = 0.012 + Math.random() * 0.008;
      this.size = 12 + Math.random() * 8;
      this.particles = [];
    }

    update() {
      this.x += Math.cos(this.angle) * this.speed;
      this.y += Math.sin(this.angle) * this.speed;
      this.life -= this.decay;
      this.speed *= 0.97;

      if (Math.random() > 0.25) {
        this.particles.push({
          x: this.x - Math.cos(this.angle) * this.size * 0.7,
          y: this.y - Math.sin(this.angle) * this.size * 0.7,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          life: 1,
          size: 2 + Math.random() * 5,
        });
      }

      this.particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;
        p.size *= 0.94;
      });
      this.particles = this.particles.filter((p) => p.life > 0);
    }

    draw() {
      this.particles.forEach((p) => {
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        gradient.addColorStop(0, `rgba(110, 231, 183, ${p.life * 0.8})`);
        gradient.addColorStop(1, `rgba(16, 185, 129, 0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle + Math.PI / 2);
      ctx.globalAlpha = this.life;

      ctx.fillStyle = "#ecfdf5";
      ctx.beginPath();
      ctx.moveTo(0, -this.size);
      ctx.lineTo(this.size * 0.35, this.size * 0.15);
      ctx.lineTo(this.size * 0.2, this.size * 0.6);
      ctx.lineTo(-this.size * 0.2, this.size * 0.6);
      ctx.lineTo(-this.size * 0.35, this.size * 0.15);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.moveTo(0, -this.size * 1.1);
      ctx.lineTo(this.size * 0.22, -this.size * 0.45);
      ctx.lineTo(-this.size * 0.22, -this.size * 0.45);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#059669";
      ctx.fillRect(-this.size * 0.18, this.size * 0.1, this.size * 0.36, this.size * 0.35);

      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(-this.size * 0.25, this.size * 0.45);
      ctx.lineTo(0, this.size * 0.85);
      ctx.lineTo(this.size * 0.25, this.size * 0.45);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animate(time) {
    ctx.clearRect(0, 0, width, height);

    const dx = mouseX - lastX;
    const dy = mouseY - lastY;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const speed = Math.min(dist * 0.12, 7);

    if (dist > 4 && time - lastSpawn > 40) {
      rockets.push(new Rocket(lastX, lastY, angle, speed));
      lastSpawn = time;
    }

    lastX += (mouseX - lastX) * 0.35;
    lastY += (mouseY - lastY) * 0.35;

    for (let i = rockets.length - 1; i >= 0; i--) {
      rockets[i].update();
      rockets[i].draw();
      if (rockets[i].life <= 0) rockets.splice(i, 1);
    }

    if (rockets.length > 50) rockets.splice(0, rockets.length - 50);

    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(animate);
})();
