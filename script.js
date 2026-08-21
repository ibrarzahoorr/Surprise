// ===================================================
//  EMAIL CONFIG — FormSubmit (NO API KEY NEEDED!)
//  First submission sends a verification email to
//  Primelogicx@gmail.com — just click Confirm once!
//  After that, every confirmation email works automatically.
// ===================================================
const NOTIFY_EMAIL    = "Primelogicx@gmail.com";
const FORM_SUBMIT_URL = `https://formsubmit.co/ajax/${NOTIFY_EMAIL}`;

// ===================================================
//  STATE
// ===================================================
const state = {
    step:     1,
    total:    5,
    name:     '',
    date:     '',
    rawDate:  '',
    time:     '',
    activity: '',
    price:    '',
    payment:  ''
};

const taunts = [
    "Nice try... that button's not for you! 😏",
    "Come on, you know you want to say yes! 😂",
    "The ice cream will melt if you say no! 🍦",
    "I already made reservations, just saying! 😅",
    "Catch me if you can! 😤",
    "LMAO you can't even click it! 😂💕",
    "Just click YES already!! 🥺🥺",
    "That button is genuinely embarrassed for you... 😳",
    "Are you seriously still trying?! 😢",
    "Okay fine... 😤 *runs away again*",
    "You've tried so many times, I'm impressed! 😂",
    "The YES button is feeling lonely over there... 💘",
    "Look how cute I'm being, and still No? 🥺",
    "No ice cream AND no park?! Truly heartbreaking 😱",
    "Okay I'm going home... just kidding! 😂"
];

let noClickCount   = 0;
let noButtonPlaced = false;
let countdownTimer = null;
let finalTimer     = null;
let reasonIdx      = 0;
let reasonInterval = null;
let loveMeterDone  = false;
const REASON_COUNT = 3;

// ===================================================
//  INIT
// ===================================================
document.addEventListener('DOMContentLoaded', () => {
    initCursorDot();
    initCanvas();
    initEnvelope();
    initSound();
});

// ===================================================
//  CURSOR TRAIL (decorative only — real cursor stays)
// ===================================================
function initCursorDot() {
    // Only show trail on non-touch (desktop) devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const trail = [];
    const TRAIL = 8;
    for (let i = 0; i < TRAIL; i++) {
        const t = document.createElement('div');
        t.style.cssText = `
            position:fixed;
            width:${Math.max(2, 6 - i * 0.5)}px;
            height:${Math.max(2, 6 - i * 0.5)}px;
            border-radius:50%;
            pointer-events:none;
            z-index:999998;
            background:rgba(255,77,109,${Math.max(0.05, 0.55 - i * 0.07)});
            transform:translate(-50%,-50%);
            transition:left ${0.04 + i * 0.025}s ease, top ${0.04 + i * 0.025}s ease;
            mix-blend-mode:screen;
        `;
        document.body.appendChild(t);
        trail.push(t);
    }

    document.addEventListener('mousemove', e => {
        trail.forEach(t => {
            t.style.left = e.clientX + 'px';
            t.style.top  = e.clientY + 'px';
        });
    });
}

// ===================================================
//  CANVAS — Shooting Stars + Floating Hearts
// ===================================================
function initCanvas() {
    const canvas = document.getElementById('bg-canvas');
    const ctx    = canvas.getContext('2d');
    let W, H;

    function resize() {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Floating particles
    const particles = Array.from({ length: 60 }, () => makeParticle(true));
    // Shooting stars
    const shooters  = Array.from({ length: 3 },  () => makeStar());

    function makeParticle(random) {
        return {
            x:    Math.random() * (W || 800),
            y:    random ? Math.random() * (H || 600) : (H || 600) + 20,
            size: Math.random() * 14 + 7,
            vy:   -(Math.random() * 0.6 + 0.25),
            vx:   (Math.random() - 0.5) * 0.3,
            op:   Math.random() * 0.4 + 0.1,
            type: Math.random() > 0.45 ? '💗' : (Math.random() > 0.5 ? '✦' : '✿'),
            rot:  Math.random() * Math.PI * 2,
            rs:   (Math.random() - 0.5) * 0.015
        };
    }
    function makeStar() {
        return {
            x:  Math.random() * (W || 800),
            y:  Math.random() * (H || 600) * 0.5,
            vx: (Math.random() * 6 + 4),
            vy: (Math.random() * 3 + 1.5),
            len: Math.random() * 120 + 60,
            op:  0,
            life: 0,
            maxLife: Math.random() * 80 + 60,
            active: false,
            next: Math.floor(Math.random() * 200)
        };
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);

        // Particles
        particles.forEach((p, i) => {
            p.y   += p.vy;
            p.x   += p.vx;
            p.rot += p.rs;
            if (p.y < -30) Object.assign(particles[i], makeParticle(false));

            ctx.save();
            ctx.globalAlpha = p.op;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.font = `${p.size}px serif`;
            ctx.fillText(p.type, -p.size / 2, p.size / 2);
            ctx.restore();
        });

        // Shooting stars
        shooters.forEach(s => {
            if (!s.active) {
                s.next--;
                if (s.next <= 0) {
                    s.x = Math.random() * W * 0.5;
                    s.y = Math.random() * H * 0.3;
                    s.vx = Math.random() * 7 + 4;
                    s.vy = Math.random() * 4 + 2;
                    s.len = Math.random() * 130 + 70;
                    s.life = 0;
                    s.maxLife = Math.random() * 70 + 50;
                    s.active = true;
                }
                return;
            }
            s.life++;
            s.x += s.vx;
            s.y += s.vy;
            const t = s.life / s.maxLife;
            s.op = t < 0.3 ? t / 0.3 : (t > 0.7 ? (1 - t) / 0.3 : 1);

            const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 8, s.y - s.vy * 8);
            grad.addColorStop(0, `rgba(255,255,255,${s.op})`);
            grad.addColorStop(0.5, `rgba(255,117,143,${s.op * 0.6})`);
            grad.addColorStop(1, 'rgba(255,77,109,0)');

            ctx.save();
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2.5;
            ctx.shadowColor = '#fff';
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8);
            ctx.stroke();
            ctx.restore();

            if (s.life >= s.maxLife) {
                s.active = false;
                s.next = Math.floor(Math.random() * 300 + 150);
            }
        });

        requestAnimationFrame(draw);
    }
    draw();
}

// ===================================================
//  ENVELOPE INTRO
// ===================================================
function initEnvelope() {
    const envelope = document.getElementById('envelope');
    const letter   = document.getElementById('letter');
    const flap     = document.getElementById('env-flap');
    const btnOpen  = document.getElementById('btn-open-letter');
    const screen   = document.getElementById('envelope-screen');
    let opened = false;

    // Typewriter the letter text
    const letterText = "I've been wanting to ask you this for a while now... Your company means the world to me. Would you spend a special day with me? 🌸";
    typewriteLetter(letterText);

    function typewriteLetter(text) {
        const el = document.getElementById('letter-body');
        let i = 0;
        el.textContent = '';
        // Don't start until letter is visible
        setTimeout(() => {
            const iv = setInterval(() => {
                if (i >= text.length) { clearInterval(iv); return; }
                el.textContent += text[i++];
            }, 40);
        }, 1500);
    }

    // Clicking ANYWHERE on the envelope screen opens it
    screen.addEventListener('click', (e) => {
        // Don't intercept the "Open the Surprise" button — it has its own handler
        if (e.target.closest('#btn-open-letter')) return;
        openEnvelope();
    });

    function openEnvelope() {
        if (opened) return;
        opened = true;

        // 1. Open flap
        envelope.classList.add('open');

        // 2. Slide letter up after flap animation
        setTimeout(() => {
            letter.classList.add('visible');
        }, 400);
    }

    btnOpen.addEventListener('click', () => {
        // Transition to main app
        screen.classList.add('closing');
        setTimeout(() => {
            screen.style.display = 'none';
            const app = document.getElementById('main-app');
            app.classList.remove('hidden');
            initMainApp();
        }, 800);
    });
}

// ===================================================
//  MAIN APP INIT (called after envelope)
// ===================================================
function initMainApp() {
    setTodayAsMinDate();
    initLoveMeter();
    initReasons();
    initStep1();
    initStep2();
    initStep3();
    initStep4();
}

// ===================================================
//  LOVE METER
// ===================================================
function initLoveMeter() {
    if (loveMeterDone) return;
    loveMeterDone = true;
    const fill = document.getElementById('love-fill');
    const pct  = document.getElementById('lm-pct');
    let val = 0;
    const iv = setInterval(() => {
        val += Math.random() * 3 + 1;
        if (val >= 100) {
            val = 100;
            clearInterval(iv);
            pct.style.color = '#ffd60a';
            pct.textContent = '100% 💯';
        } else {
            pct.textContent = Math.floor(val) + '%';
        }
        fill.style.width = val + '%';
    }, 40);
}

// ===================================================
//  REASONS CAROUSEL
// ===================================================
function initReasons() {
    const wrap  = document.getElementById('reasons-wrap');
    const dots  = document.getElementById('reason-dots');

    // Add tap hint
    const hint = document.createElement('span');
    hint.classList.add('reasons-tap-hint');
    hint.textContent = 'tap to see more →';
    wrap.appendChild(hint);

    function showReason(idx) {
        document.querySelectorAll('.reason-card').forEach((c, i) => {
            c.classList.toggle('active', i === idx);
        });
        document.querySelectorAll('.rdot').forEach((d, i) => {
            d.classList.toggle('active', i === idx);
        });
    }

    // Auto-advance
    reasonInterval = setInterval(() => {
        reasonIdx = (reasonIdx + 1) % REASON_COUNT;
        showReason(reasonIdx);
    }, 3000);

    // Tap to advance
    wrap.addEventListener('click', () => {
        clearInterval(reasonInterval);
        reasonIdx = (reasonIdx + 1) % REASON_COUNT;
        showReason(reasonIdx);
        reasonInterval = setInterval(() => {
            reasonIdx = (reasonIdx + 1) % REASON_COUNT;
            showReason(reasonIdx);
        }, 3000);
    });
}

// ===================================================
//  STEP NAVIGATION — smooth slide transition
// ===================================================
function goToStep(n) {
    const fromEl = document.getElementById(`step-${state.step}`);
    const toEl   = document.getElementById(`step-${n}`);
    const isForward = n > state.step;

    // Slide out current step
    fromEl.style.transition = 'opacity 0.3s ease, transform 0.35s cubic-bezier(0.23,1,0.32,1)';
    fromEl.style.opacity    = '0';
    fromEl.style.transform  = isForward ? 'translateX(-40px)' : 'translateX(40px)';

    setTimeout(() => {
        fromEl.classList.remove('active');
        fromEl.classList.add('hidden');
        fromEl.style.transform  = '';
        fromEl.style.opacity    = '';
        fromEl.style.transition = '';

        state.step = n;

        // Slide in new step
        toEl.style.opacity   = '0';
        toEl.style.transform = isForward ? 'translateX(40px)' : 'translateX(-40px)';
        toEl.classList.remove('hidden');
        toEl.classList.add('active');

        requestAnimationFrame(() => {
            toEl.style.transition = 'opacity 0.35s ease, transform 0.4s cubic-bezier(0.23,1,0.32,1)';
            toEl.style.opacity    = '1';
            toEl.style.transform  = 'translateX(0)';

            setTimeout(() => {
                toEl.style.transition = '';
                toEl.style.opacity    = '';
                toEl.style.transform  = '';
            }, 450);
        });

        updateProgress(n);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 300);
}
function goBack(from) { goToStep(from - 1); }

function updateProgress(n) {
    document.getElementById('progress-bar').style.width = (n / state.total * 100) + '%';
    document.querySelectorAll('.p-step').forEach(el => {
        const s = +el.dataset.step;
        el.classList.remove('active', 'done');
        if (s === n) el.classList.add('active');
        else if (s < n) el.classList.add('done');
    });
}

// ===================================================
//  STEP 1 — Proposal & No-Button
// ===================================================
function initStep1() {
    const btnYes  = document.getElementById('btn-yes');
    const btnNo   = document.getElementById('btn-no');
    const taunt   = document.getElementById('no-taunt');
    const counter = document.getElementById('no-counter');

    btnYes.addEventListener('click', () => {
        launchHeartBurst();
        // Clean up the fixed No button before leaving
        resetNoButton();
        setTimeout(() => goToStep(2), 400);
    });

    // ---- Safe random position always inside viewport ----
    function getRandPos() {
        const PAD = 28;
        const bw  = btnNo.offsetWidth  || 110;
        const bh  = btnNo.offsetHeight || 48;
        const vw  = window.innerWidth;
        const vh  = window.innerHeight;
        // Keep well inside screen on all sides
        const x = PAD + Math.random() * Math.max(0, vw - bw - PAD * 2);
        const y = 80  + Math.random() * Math.max(0, vh - bh - 80 - PAD);
        return { x, y };
    }

    // ---- Place button in fixed position (first time only) ----
    function ensureFixed() {
        if (noButtonPlaced) return;
        const r = btnNo.getBoundingClientRect();
        btnNo.style.position = 'fixed';
        btnNo.style.left     = r.left + 'px';
        btnNo.style.top      = r.top  + 'px';
        btnNo.style.margin   = '0';
        btnNo.style.zIndex   = '9999';
        noButtonPlaced = true;
    }

    // ---- Move No button to new random spot ----
    function moveNoButton(cursorX, cursorY) {
        ensureFixed();

        const pos = getRandPos();
        btnNo.style.left = pos.x + 'px';
        btnNo.style.top  = pos.y + 'px';

        noClickCount++;

        // Shrinks a little but never below 60% — always visible
        const ns = Math.max(0.6, 1 - noClickCount * 0.04);
        btnNo.style.transform = `scale(${ns})`;
        btnNo.style.opacity   = '1'; // always fully visible

        // YES button grows
        const ys = Math.min(1.55, 1 + noClickCount * 0.07);
        btnYes.style.transform = `scale(${ys})`;
        btnYes.style.boxShadow = `0 0 ${10 + noClickCount * 6}px rgba(255,77,109,0.85)`;

        // Taunt message
        taunt.classList.remove('hidden');
        taunt.textContent = taunts[noClickCount % taunts.length];

        // Attempt counter
        counter.classList.remove('hidden');
        counter.textContent = `${noClickCount} attempt${noClickCount !== 1 ? 's' : ''} and still can't catch it 😂`;

        // Floating broken heart
        spawnFloatEmoji(cursorX, cursorY, '💔');

        // Wobble animation after several tries
        if (noClickCount >= 5) {
            btnNo.style.animation = 'wobbleNo 0.4s ease';
            setTimeout(() => { btnNo.style.animation = ''; }, 400);
        }
    }

    // ---- Reset No button to normal flow (used when YES is clicked) ----
    function resetNoButton() {
        btnNo.style.position  = '';
        btnNo.style.left      = '';
        btnNo.style.top       = '';
        btnNo.style.transform = '';
        btnNo.style.opacity   = '';
        btnNo.style.zIndex    = '';
        noButtonPlaced = false;
        noClickCount   = 0;
    }

    // =========================================================
    // DESKTOP: mousemove proximity detection
    // Moves when cursor comes within PROXIMITY_PX of the button
    // =========================================================
    const PROXIMITY_PX = 100; // px — how close before it runs
    let lastMoveTime = 0;
    const THROTTLE_MS = 80; // don't run more than ~12x per second

    document.addEventListener('mousemove', (e) => {
        const now = Date.now();
        if (now - lastMoveTime < THROTTLE_MS) return;
        lastMoveTime = now;

        if (!noButtonPlaced) {
            // Check proximity relative to initial layout position
            const r = btnNo.getBoundingClientRect();
            const cx = r.left + r.width  / 2;
            const cy = r.top  + r.height / 2;
            const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
            if (dist < PROXIMITY_PX) moveNoButton(e.clientX, e.clientY);
        } else {
            // After first move, button is fixed — check its current position
            const cx = parseFloat(btnNo.style.left) + (btnNo.offsetWidth  / 2);
            const cy = parseFloat(btnNo.style.top)  + (btnNo.offsetHeight / 2);
            const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
            if (dist < PROXIMITY_PX) moveNoButton(e.clientX, e.clientY);
        }
    });

    // =========================================================
    // MOBILE: touchstart on the No button moves it
    // (preventDefault stops click from firing)
    // =========================================================
    btnNo.addEventListener('touchstart', (e) => {
        e.preventDefault(); // block the click
        const touch = e.touches[0];
        moveNoButton(touch.clientX, touch.clientY);
    }, { passive: false });

    // Safety net: if click somehow fires (very fast tap), just move again
    btnNo.addEventListener('click', (e) => {
        e.preventDefault();
        moveNoButton(e.clientX, e.clientY);
    });
}

// ===================================================
//  STEP 2 — Date & Time
// ===================================================
function initStep2() {
    const datePick = document.getElementById('date-picker');
    const timePick = document.getElementById('time-picker');
    const cdv      = document.getElementById('countdown-preview');

    function updatePreview() {
        if (!datePick.value || !timePick.value) return;
        cdv.classList.remove('hidden');
        state.rawDate = `${datePick.value}T${timePick.value}`;
        startCountdownPreview(state.rawDate);
    }

    datePick.addEventListener('change', updatePreview);
    timePick.addEventListener('change', updatePreview);

    document.getElementById('btn-next-2').addEventListener('click', () => {
        if (!datePick.value || !timePick.value) {
            shake(document.getElementById('btn-next-2'));
            showToast('Please pick both a date and a time! ⏰', 'error');
            return;
        }
        state.date    = formatDate(datePick.value);
        state.time    = formatTime(timePick.value);
        state.rawDate = `${datePick.value}T${timePick.value}`;
        state.name    = document.getElementById('name-input').value.trim() || 'My Love';
        goToStep(3);
    });
}

function startCountdownPreview(rawDate) {
    if (countdownTimer) clearInterval(countdownTimer);
    function tick() {
        const diff = new Date(rawDate) - new Date();
        if (diff <= 0) {
            document.getElementById('cd-days').textContent  = '00';
            document.getElementById('cd-hours').textContent = '00';
            document.getElementById('cd-mins').textContent  = '00';
            document.getElementById('cd-secs').textContent  = '00';
            return;
        }
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000)  / 60000);
        const s = Math.floor((diff % 60000)    / 1000);
        document.getElementById('cd-days').textContent  = String(d).padStart(2,'0');
        document.getElementById('cd-hours').textContent = String(h).padStart(2,'0');
        document.getElementById('cd-mins').textContent  = String(m).padStart(2,'0');
        document.getElementById('cd-secs').textContent  = String(s).padStart(2,'0');
    }
    tick();
    countdownTimer = setInterval(tick, 1000);
}

// ===================================================
//  STEP 3 — Activity (with keyboard support)
// ===================================================
function initStep3() {
    const cards = document.querySelectorAll('.menu-card');
    cards.forEach(c => {
        // Click
        c.addEventListener('click', () => selectCard(c, cards));
        // Keyboard
        c.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectCard(c, cards); }
        });
    });

    function selectCard(c, cards) {
        cards.forEach(x => x.classList.remove('selected'));
        c.classList.add('selected');
        state.activity = c.dataset.activity;
        state.price    = '₨ ' + parseInt(c.dataset.price).toLocaleString();
        spawnFloatEmoji(
            c.getBoundingClientRect().left + c.offsetWidth / 2,
            c.getBoundingClientRect().top,
            c.querySelector('.menu-emoji').textContent
        );
    }

    document.getElementById('btn-next-3').addEventListener('click', () => {
        if (!state.activity) { shake(document.getElementById('btn-next-3')); showToast('Please pick an activity first! 🥺', 'error'); return; }
        goToStep(4);
    });
}

// ===================================================
//  STEP 4 — Payment
// ===================================================
function initStep4() {
    const payCards = document.querySelectorAll('.payment-card');
    payCards.forEach(c => c.addEventListener('click', () => {
        payCards.forEach(x => x.classList.remove('selected'));
        c.classList.add('selected');
        state.payment = c.dataset.payment;
    }));

    document.getElementById('btn-confirm').addEventListener('click', async () => {
        if (!state.payment) { shake(document.getElementById('btn-confirm')); showToast('Please select a payment method! 💳', 'error'); return; }

        const btn = document.getElementById('btn-confirm');
        btn.textContent = 'Sending confirmation... 💌';
        btn.disabled    = true;

        // Fill summary
        document.getElementById('s-name').textContent     = state.name;
        document.getElementById('s-date').textContent     = state.date;
        document.getElementById('s-time').textContent     = state.time;
        document.getElementById('s-activity').textContent = state.activity;
        document.getElementById('s-price').textContent    = state.price;
        document.getElementById('s-payment').textContent  = state.payment;

        // Fill polaroid
        document.getElementById('pol-activity').textContent  = state.activity.split(' ').slice(-1)[0] || '💕';
        document.getElementById('pol-date-label').textContent = state.date;
        document.getElementById('pol-caption').textContent    = `${state.name} 💕`;
        animatePolaroidHearts();

        await sendEmail();
        goToStep(5);

        // Start final live countdown
        if (state.rawDate) {
            startFinalCountdown(state.rawDate);
        }

        setTimeout(launchConfetti, 300);
        setTimeout(launchFireworks, 600);
    });
}

// ===================================================
//  FINAL COUNTDOWN (live on step 5)
// ===================================================
function startFinalCountdown(rawDate) {
    if (finalTimer) clearInterval(finalTimer);
    function tick() {
        const diff = new Date(rawDate) - new Date();
        if (diff <= 0) {
            document.getElementById('fcd-days').textContent  = 'TODAY';
            document.getElementById('fcd-hours').textContent = 'IS';
            document.getElementById('fcd-mins').textContent  = '🎉';
            document.getElementById('fcd-secs').textContent  = '!!';
            clearInterval(finalTimer);
            return;
        }
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000)  / 60000);
        const s = Math.floor((diff % 60000)    / 1000);
        document.getElementById('fcd-days').textContent  = String(d).padStart(2,'0');
        document.getElementById('fcd-hours').textContent = String(h).padStart(2,'0');
        document.getElementById('fcd-mins').textContent  = String(m).padStart(2,'0');
        document.getElementById('fcd-secs').textContent  = String(s).padStart(2,'0');
    }
    tick();
    finalTimer = setInterval(tick, 1000);
}

// ===================================================
//  POLAROID HEARTS ANIMATION
// ===================================================
function animatePolaroidHearts() {
    const container = document.getElementById('pol-hearts');
    const emojis = ['💕','💗','💖','✨','🌸'];
    for (let i = 0; i < 12; i++) {
        setTimeout(() => {
            const h = document.createElement('div');
            h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            h.style.cssText = `
                position:absolute; font-size:${Math.random()*10+8}px;
                left:${Math.random()*90}%; top:${Math.random()*90}%;
                opacity:0; animation:polHeart 2s ease ${Math.random()*1.5}s infinite;
                pointer-events:none;
            `;
            container.appendChild(h);
        }, i * 200);
    }

    if (!document.getElementById('polheart-style')) {
        const s = document.createElement('style');
        s.id = 'polheart-style';
        s.textContent = `
            @keyframes polHeart {
                0%   { opacity:0; transform:translateY(10px) scale(0.5); }
                40%  { opacity:1; }
                100% { opacity:0; transform:translateY(-30px) scale(1.2); }
            }
        `;
        document.head.appendChild(s);
    }
}

// ===================================================
//  EMAIL — FormSubmit.co (No API key needed!)
// ===================================================
async function sendEmail() {
    showToast('💌 Sending confirmation email...', 'info');
    try {
        const res = await fetch(FORM_SUBMIT_URL, {
            method:  'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept':       'application/json'
            },
            body: JSON.stringify({
                _subject:  `💌 Date Confirmed! — ${state.name} accepted the invitation!`,
                _template: 'table',
                _captcha:  'false',
                Name:      state.name,
                Date:      state.date,
                Time:      state.time,
                Activity:  state.activity,
                Price:     state.price,
                Payment:   state.payment
            })
        });
        const data = await res.json();
        if (data.success === 'true' || data.success === true) {
            showToast('✅ Confirmation email sent to Primelogicx@gmail.com!', 'success');
        } else {
            // First time — FormSubmit sends a verification email
            showToast('📬 Check your inbox: a verification email has been sent!', 'warning');
        }
    } catch(e) {
        console.warn('Email error:', e);
        showToast('⚠️ Email could not be sent — check your connection', 'error');
    }
}

// ===================================================
//  WHATSAPP SHARE
// ===================================================
function shareWhatsApp() {
    const msg = `🎉 *It's a Date!* 💖\n\n` +
        `👤 Name: ${state.name}\n` +
        `📅 Date: ${state.date}\n` +
        `⏰ Time: ${state.time}\n` +
        `✨ Activity: ${state.activity}\n` +
        `💰 Price: ${state.price}\n` +
        `💳 Payment: ${state.payment}\n\n` +
        `Can't wait to see you! 🥰`;
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
}

// ===================================================
//  CONFETTI
// ===================================================
function launchConfetti() {
    const colors = ['#ff4d6d','#c77dff','#ffd60a','#9b5de5','#ff758f','#06d6a0','#fff'];
    const emojis = ['💕','🌸','✨','💖','🎊'];
    const c      = document.getElementById('confetti-container');

    for (let i = 0; i < 130; i++) {
        setTimeout(() => {
            const useEmoji = Math.random() > 0.7;
            const p = document.createElement('div');
            p.classList.add('confetti-piece');
            p.style.left = Math.random() * 100 + 'vw';
            if (useEmoji) {
                p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                p.style.fontSize = (Math.random() * 14 + 12) + 'px';
                p.style.background = 'transparent';
            } else {
                p.style.width  = (Math.random() * 10 + 6) + 'px';
                p.style.height = (Math.random() * 10 + 6) + 'px';
                p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                p.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            }
            const dur = (Math.random() * 2.5 + 2) + 's';
            p.style.animationDuration = dur;
            p.style.setProperty('--sway', (Math.random() * 240 - 120) + 'px');
            c.appendChild(p);
            setTimeout(() => p.remove(), parseFloat(dur) * 1000 + 200);
        }, i * 25);
    }
}

// ===================================================
//  CANVAS FIREWORKS on YES / CONFIRM
// ===================================================
function launchFireworks() {
    const canvas = document.getElementById('bg-canvas');
    const ctx    = canvas.getContext('2d');
    const colors = ['#ff4d6d','#ffd60a','#c77dff','#fff','#06d6a0','#ff758f'];

    function burst(x, y, color) {
        const particles = [];
        for (let i = 0; i < 60; i++) {
            const angle = (Math.PI * 2 / 60) * i;
            const speed = Math.random() * 6 + 3;
            particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 3 + 1.5
            });
        }

        function animate() {
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.08;
                p.vx *= 0.98;
                p.alpha -= 0.018;
                ctx.save();
                ctx.globalAlpha = Math.max(0, p.alpha);
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            });
            if (particles.some(p => p.alpha > 0)) requestAnimationFrame(animate);
        }
        animate();
    }

    // 5 bursts at random positions
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            burst(
                Math.random() * canvas.width * 0.8 + canvas.width * 0.1,
                Math.random() * canvas.height * 0.5 + 50,
                colors[i]
            );
        }, i * 300);
    }
}

function launchHeartBurst() {
    const canvas = document.getElementById('bg-canvas');
    const ctx    = canvas.getContext('2d');
    const cx     = canvas.width / 2, cy = canvas.height / 2;
    const emojis = ['💖','💗','💕','🌸','✨'];

    const particles = Array.from({ length: 20 }, (_, i) => {
        const angle = (Math.PI * 2 / 20) * i;
        const speed = Math.random() * 8 + 4;
        return { x: cx, y: cy, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed,
                 emoji: emojis[Math.floor(Math.random()*emojis.length)], alpha: 1, size: Math.random()*18+12 };
    });

    function draw() {
        particles.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.vx *= 0.99; p.alpha -= 0.02;
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.font = `${p.size}px serif`;
            ctx.fillText(p.emoji, p.x, p.y);
            ctx.restore();
        });
        if (particles.some(p => p.alpha > 0)) requestAnimationFrame(draw);
    }
    draw();
}

// ===================================================
//  FLOATING EMOJI
// ===================================================
function spawnFloatEmoji(x, y, emoji) {
    const el = document.createElement('div');
    el.textContent = emoji;
    el.style.cssText = `
        position:fixed; left:${x}px; top:${y}px; font-size:1.6rem;
        pointer-events:none; z-index:99999;
        transform:translate(-50%,-50%);
        animation:floatUpFade 1s ease forwards;
        user-select:none;
    `;
    document.body.appendChild(el);
    if (!document.getElementById('float-up-style')) {
        const s = document.createElement('style');
        s.id = 'float-up-style';
        s.textContent = `
            @keyframes floatUpFade {
                0%   { opacity:1; transform:translate(-50%,-50%) scale(1); }
                100% { opacity:0; transform:translate(-50%,-300%) scale(1.8); }
            }
            @keyframes wobbleNo {
                0%,100% { rotate:0deg; }
                25%      { rotate:-10deg; }
                75%      { rotate:10deg; }
            }
        `;
        document.head.appendChild(s);
    }
    setTimeout(() => el.remove(), 1000);
}

// ===================================================
//  SOUND (Web Audio API — no external file needed!)
// ===================================================
function initSound() {
    const btn = document.getElementById('sound-toggle');
    let playing = false;
    let ctx2, osc, gain;

    function startAmbient() {
        ctx2 = new (window.AudioContext || window.webkitAudioContext)();
        // Generate a gentle ambient chord
        const notes = [261.63, 329.63, 392.00, 523.25]; // C major chord
        gain = ctx2.createGain();
        gain.gain.value = 0.04;
        gain.connect(ctx2.destination);

        notes.forEach((freq, i) => {
            const o = ctx2.createOscillator();
            o.type = 'sine';
            o.frequency.value = freq;
            const g = ctx2.createGain();
            g.gain.value = 0.01;
            o.connect(g);
            g.connect(ctx2.destination);

            // LFO for gentle swell
            const lfo = ctx2.createOscillator();
            lfo.frequency.value = 0.2 + i * 0.05;
            const lfoGain = ctx2.createGain();
            lfoGain.gain.value = 0.008;
            lfo.connect(lfoGain);
            lfoGain.connect(g.gain);
            lfo.start();
            o.start();
        });
    }

    btn.addEventListener('click', () => {
        if (!playing) {
            startAmbient();
            btn.textContent = '🔇';
        } else {
            ctx2 && ctx2.close();
            btn.textContent = '🎵';
        }
        playing = !playing;
    });
}

// ===================================================
//  UTILITIES
// ===================================================
function setTodayAsMinDate() {
    document.getElementById('date-picker').min = new Date().toISOString().split('T')[0];
}

function formatDate(str) {
    return new Date(str + 'T00:00:00').toLocaleDateString('en-US',
        { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}

function formatTime(str) {
    const [h, m] = str.split(':');
    const ampm = +h >= 12 ? 'PM' : 'AM';
    return `${(+h % 12) || 12}:${m} ${ampm}`;
}

function shake(el) {
    el.style.animation = 'none';
    el.offsetHeight;
    el.style.animation = 'shake 0.4s ease';
    if (!document.getElementById('shake-style')) {
        const s = document.createElement('style');
        s.id = 'shake-style';
        s.textContent = `@keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }`;
        document.head.appendChild(s);
    }
}

// ===================================================
//  TOAST NOTIFICATIONS
// ===================================================
function showToast(message, type = 'info') {
    // Remove existing toasts
    document.querySelectorAll('.toast-notif').forEach(t => t.remove());

    const colors = {
        info:    { bg: 'rgba(155,93,229,0.95)', icon: 'ℹ️' },
        success: { bg: 'rgba(6,214,160,0.95)',  icon: '✅' },
        warning: { bg: 'rgba(255,193,7,0.95)',  icon: '📬' },
        error:   { bg: 'rgba(255,77,109,0.95)', icon: '⚠️' }
    };
    const { bg } = colors[type] || colors.info;

    const toast = document.createElement('div');
    toast.className = 'toast-notif';
    toast.innerHTML = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 2rem; left: 50%;
        transform: translateX(-50%) translateY(100px);
        background: ${bg};
        color: white;
        padding: 14px 28px;
        border-radius: 50px;
        font-family: 'Outfit', sans-serif;
        font-size: 0.95rem;
        font-weight: 600;
        z-index: 999999;
        backdrop-filter: blur(10px);
        box-shadow: 0 10px 40px rgba(0,0,0,0.4);
        border: 1px solid rgba(255,255,255,0.2);
        transition: transform 0.4s cubic-bezier(0.23,1,0.32,1), opacity 0.4s ease;
        white-space: nowrap;
        max-width: 90vw;
        text-align: center;
    `;
    document.body.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
        toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    // Animate out
    setTimeout(() => {
        toast.style.transform = 'translateX(-50%) translateY(100px)';
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 400);
    }, type === 'success' ? 4000 : 3000);
}
