// 自動生成した絵（/home/claude/tools/icons.py と同じもの）
export const ACT_ICONS = {
  "CHARGE": "<svg viewBox=\"0 0 48 48\" class=\"act-svg\" aria-hidden=\"true\"><circle cx=\"24\" cy=\"26\" r=\"17\" fill=\"#f5b532\" stroke=\"#2a1709\" stroke-width=\"3\"/><circle cx=\"24\" cy=\"26\" r=\"11\" fill=\"#fde68a\" opacity=\".55\"/><path d=\"M24 13 L34 25 H28 V36 H20 V25 H14 Z\" fill=\"#fff\" stroke=\"#2a1709\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M8 9 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z\" fill=\"#fff7e6\" stroke=\"#2a1709\" stroke-width=\"1.5\"/><path d=\"M40 6 l1.5 3 3 1.5 -3 1.5 -1.5 3 -1.5 -3 -3 -1.5 3 -1.5z\" fill=\"#fff7e6\" stroke=\"#2a1709\" stroke-width=\"1.5\"/></svg>",
  "ATTACK": "<svg viewBox=\"0 0 48 48\" class=\"act-svg\" aria-hidden=\"true\"><g transform=\"rotate(45 24 24)\"><path d=\"M24 2 L29 9 V30 H19 V9 Z\" fill=\"#f1f5f9\" stroke=\"#2a1709\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M24 6 V29\" stroke=\"#cbd5e1\" stroke-width=\"2\"/><rect x=\"13\" y=\"30\" width=\"22\" height=\"5\" rx=\"2\" fill=\"#e8a33a\" stroke=\"#2a1709\" stroke-width=\"3\"/><rect x=\"21\" y=\"35\" width=\"6\" height=\"8\" fill=\"#a8322a\" stroke=\"#2a1709\" stroke-width=\"3\"/><circle cx=\"24\" cy=\"45\" r=\"2.5\" fill=\"#e8a33a\" stroke=\"#2a1709\" stroke-width=\"2.5\"/></g></svg>",
  "GUARD": "<svg viewBox=\"0 0 48 48\" class=\"act-svg\" aria-hidden=\"true\"><path d=\"M24 3 L41 9 V23 C41 34 33 41 24 45 C15 41 7 34 7 23 V9 Z\" fill=\"#3b82c4\" stroke=\"#2a1709\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M24 8 L36 12.5 V23 C36 31 30.5 36.5 24 39.5 Z\" fill=\"#7cc0f0\"/><path d=\"M24 14 V34 M16 22 H32\" stroke=\"#fff7e6\" stroke-width=\"4\" stroke-linecap=\"round\"/></svg>",
  "SKILL": "<svg viewBox=\"0 0 48 48\" class=\"act-svg\" aria-hidden=\"true\"><path d=\"M24 3 L30 17 L45 18 L33.5 28 L37 43 L24 35 L11 43 L14.5 28 L3 18 L18 17 Z\" fill=\"#b57be0\" stroke=\"#2a1709\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M24 12 L27 20 L35 21 L29 26 L31 34 L24 30 Z\" fill=\"#e9d5ff\"/></svg>"
};

// たい焼きバトルの行動演出。カードが動き、当たった所に光や火花が出る。
// 位置は画面上の座標で計算して body に重ねるので、画面の作りが変わっても動く。

export const ACT_NAMES = { CHARGE: 'ためる', ATTACK: 'こうげき', GUARD: 'まもる', SKILL: 'わざ', SKIP: 'うごけない' };

// 「あなた: こうげき」「あいて: ためる」の札
export function revealHtml(pM, cM, pSkillName, cSkillName) {
    const pill = (side, who, m, skillName) => {
        const name = m === 'SKILL' && skillName ? skillName : (ACT_NAMES[m] || m);
        const icon = ACT_ICONS[m] || '';
        return `<div class="reveal-pill reveal-${side} reveal-${String(m).toLowerCase()}">
            <span class="reveal-icon">${icon}</span>
            <span class="reveal-text"><small>${who}</small><b>${name}</b></span>
        </div>`;
    };
    return `<div class="reveal-wrap">
        ${pill('opp', 'あいて', cM, cSkillName)}
        <div class="reveal-vs">VS</div>
        ${pill('you', 'あなた', pM, pSkillName)}
    </div>`;
}

const cardOf = (isPlayer) => document.getElementById(isPlayer ? 'player-card' : 'cpu-card');
const centerOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width || 100, h: r.height || 100 };
};

function layer(x, y, cls, html = '', life = 1100) {
    const el = document.createElement('div');
    el.className = `fx-layer ${cls}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.innerHTML = html;
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, life);
    return el;
}

function addClassFor(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
}

// 体当たり: 相手のほうへ少し出て戻る
function lunge(isPlayer, ratio = 0.38, cls = 'fx-lunge') {
    const me = cardOf(isPlayer), foe = cardOf(!isPlayer);
    if (!me || !foe) return;
    const a = centerOf(me), b = centerOf(foe);
    me.style.setProperty('--fx-dx', `${(b.x - a.x) * ratio}px`);
    me.style.setProperty('--fx-dy', `${(b.y - a.y) * ratio}px`);
    addClassFor(me, cls, 600);
}

function sparks(x, y, color, n = 10, dist = 70) {
    let html = '';
    for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
        const d = dist * (0.6 + Math.random() * 0.6);
        html += `<i class="fx-spark" style="--tx:${Math.cos(ang) * d}px;--ty:${Math.sin(ang) * d}px;--c:${color};animation-delay:${Math.random() * 60}ms"></i>`;
    }
    layer(x, y, 'fx-sparks', html, 900);
}

function word(x, y, text, cls) {
    layer(x, y, `fx-word ${cls}`, `<span>${text}</span>`, 1200);
}

function slash(target, heavy) {
    const c = centerOf(target);
    const svg = `<svg viewBox="-60 -60 120 120" class="fx-slash-svg">
        <path class="fx-slash-line" d="M-46 -34 Q0 -6 46 34" />
        ${heavy ? '<path class="fx-slash-line fx-slash-2" d="M-46 30 Q0 6 46 -36" />' : ''}
    </svg>`;
    layer(c.x, c.y, heavy ? 'fx-slash fx-slash-heavy' : 'fx-slash', svg, 700);
    layer(c.x, c.y, 'fx-flash', '', 500);
    sparks(c.x, c.y, heavy ? '#ffd35a' : '#fff7e6', heavy ? 14 : 9, heavy ? 85 : 60);
    addClassFor(target, 'fx-hit', 500);
    if (heavy) word(c.x, c.y - c.h * 0.55, 'ヒット！', 'fx-word-hit');
}

function shield(isPlayer, strong) {
    const me = cardOf(isPlayer), foe = cardOf(!isPlayer);
    if (!me) return;
    const a = centerOf(me);
    let x = a.x, y = a.y;
    if (strong && foe) {
        const b = centerOf(foe);
        x = a.x + (b.x - a.x) * 0.22;
        y = a.y + (b.y - a.y) * 0.22;
    }
    const svg = `<svg viewBox="0 0 100 110" class="fx-shield-svg"><path d="M50 4 L92 18 V52 C92 78 72 96 50 106 C28 96 8 78 8 52 V18 Z" /></svg>`;
    layer(x, y, strong ? 'fx-shield fx-shield-strong' : 'fx-shield', svg, 1000);
    if (strong) {
        layer(x, y, 'fx-ring', '', 700);
        sparks(x, y, '#bfe3ff', 10, 70);
        word(x, y - a.h * 0.6, 'ふせいだ！', 'fx-word-guard');
    }
}

function charge(isPlayer) {
    const me = cardOf(isPlayer);
    if (!me) return;
    const a = centerOf(me);
    const bar = document.getElementById(isPlayer ? 'player-energy-bar' : 'cpu-energy-bar');
    const b = bar ? centerOf(bar) : { x: a.x, y: a.y - 80 };
    let html = '';
    for (let i = 0; i < 5; i++) {
        const sx = (Math.random() - 0.5) * a.w * 0.9;
        const sy = a.h * 0.25 + Math.random() * a.h * 0.2;
        html += `<i class="fx-anko" style="--sx:${sx}px;--sy:${sy}px;--ex:${b.x - a.x}px;--ey:${b.y - a.y}px;animation-delay:${i * 70}ms"></i>`;
    }
    layer(a.x, a.y, 'fx-charge', html, 1300);
    layer(a.x, a.y, 'fx-glow', '', 900);
    addClassFor(me, 'fx-powerup', 700);
    if (bar) setTimeout(() => addClassFor(bar, 'fx-bar-flash', 500), 650);
}

function skill(isPlayer) {
    const me = cardOf(isPlayer);
    if (!me) return;
    const a = centerOf(me);
    layer(a.x, a.y, 'fx-star', ACT_ICONS.SKILL, 1000);
    sparks(a.x, a.y, '#e9d5ff', 12, 80);
    addClassFor(me, 'fx-powerup', 700);
}

// anim: game.js の演出の種類。isPlayer: その行動をしたのが自分か
export function playActionFx(anim, isPlayer) {
    try {
        const foe = cardOf(!isPlayer);
        switch (anim) {
            case 'ATTACK':
            case 'ATTACK_HEAVY':
                lunge(isPlayer);
                setTimeout(() => foe && slash(foe, anim === 'ATTACK_HEAVY'), 200);
                break;
            case 'CLASH': {
                lunge(isPlayer, 0.3);
                if (isPlayer) {
                    const a = centerOf(cardOf(true)), b = centerOf(cardOf(false));
                    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
                    setTimeout(() => {
                        layer(mx, my, 'fx-flash fx-flash-big', '', 500);
                        sparks(mx, my, '#ffd35a', 16, 90);
                        word(mx, my - 40, 'あいうち', 'fx-word-clash');
                    }, 200);
                }
                break;
            }
            case 'BLOCK':
            case 'BLOCK_HEAVY':
                // 守った側が isPlayer。あいてが体当たりして、はね返される
                lunge(!isPlayer, 0.3, 'fx-lunge-bounce');
                setTimeout(() => shield(isPlayer, true), 160);
                break;
            case 'GUARD':
            case 'GUARD_WEAK':
                shield(isPlayer, false);
                break;
            case 'CHARGE':
                charge(isPlayer);
                break;
            case 'SKILL':
                skill(isPlayer);
                break;
            default:
                break;
        }
    } catch (e) {
        // 演出が失敗しても対戦は止めない
    }
}
