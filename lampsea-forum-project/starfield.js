/* ===== 灯海多元宇宙 · 星空引擎 ===== */
(function() {
    'use strict';

    const canvas = document.getElementById('starfield');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [], shootingStars = [], mouseStars = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    function createStars() {
        stars = [];
        const count = Math.floor((canvas.width * canvas.height) / 10000);
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                r: Math.random() * 1.2 + 0.3,
                a: Math.random() * 0.6 + 0.2,
                s: Math.random() * 0.02 + 0.005,
                p: Math.random() * Math.PI * 2
            });
        }
    }

    function draw(time) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 基础星星闪烁
        stars.forEach(star => {
            const t = Math.sin(time * star.s + star.p) * 0.3 + 0.7;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(180,200,230,${star.a * t})`;
            ctx.fill();
        });

        // 流星
        if (Math.random() < 0.003) {
            shootingStars.push({
                x: Math.random() * canvas.width, y: 0,
                len: Math.random() * 70 + 35,
                spd: Math.random() * 5 + 3,
                ang: Math.PI / 4 + Math.random() * 0.25,
                a: 1, d: Math.random() * 0.015 + 0.008
            });
        }
        shootingStars = shootingStars.filter(s => s.a > 0);
        shootingStars.forEach(s => {
            const ex = s.x - Math.cos(s.ang) * s.len;
            const ey = s.y - Math.sin(s.ang) * s.len;
            const g = ctx.createLinearGradient(s.x, s.y, ex, ey);
            g.addColorStop(0, `rgba(200,220,255,${s.a})`);
            g.addColorStop(1, 'rgba(200,220,255,0)');
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(ex, ey);
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.2;
            ctx.stroke();
            s.x += Math.cos(s.ang) * s.spd;
            s.y += Math.sin(s.ang) * s.spd;
            s.a -= s.d;
        });

        // 鼠标跟随星尘
        mouseStars.forEach(s => {
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(180,200,230,${s.a * s.life})`;
            ctx.fill();
            s.life -= s.decay;
        });
        for (let i = mouseStars.length - 1; i >= 0; i--) {
            if (mouseStars[i].life <= 0) mouseStars.splice(i, 1);
        }

        requestAnimationFrame(draw);
    }

    resize();
    createStars();
    requestAnimationFrame(draw);
    window.addEventListener('resize', () => { resize(); createStars(); });

    // 鼠标跟随
    document.addEventListener('mousemove', (e) => {
        if (Math.random() < 0.15) {
            mouseStars.push({
                x: e.clientX + (Math.random() - 0.5) * 60,
                y: e.clientY + (Math.random() - 0.5) * 60,
                r: Math.random() * 1.5 + 0.5,
                a: Math.random() * 0.4 + 0.2,
                life: 1,
                decay: Math.random() * 0.02 + 0.01
            });
        }
    });

    // 滚动进度条
    const progress = document.getElementById('scrollProgress');
    if (progress) {
        window.addEventListener('scroll', () => {
            const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
            progress.style.width = pct + '%';
        });
    }

    // 滚动渐入
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.scroll-reveal').forEach(el => observer.observe(el));
})();
