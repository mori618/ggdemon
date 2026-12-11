import { EFFECT_ICONS, CHARACTERS } from './constants.js';
import { charIconHtml, jumboBattleHtml, jumboBodyCount } from './charIcon.js';
import { sound } from './sounds.js';
import { gameState } from './utils.js';

export function renderChars(handleCharSelect) {
    const grid = document.getElementById('char-grid');
    grid.innerHTML = '';

    // コンテナのクラスを横長・多カラム向けに設定（スクロール維持）
    grid.className = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 overflow-y-auto pb-10 flex-1";

    // --- RANDOM CARD ---
    const rndDiv = document.createElement('div');
    // 横長にするため flex-row を採用
    rndDiv.className = "bg-slate-900 border-2 border-slate-700 p-4 rounded-2xl cursor-pointer hover:border-sky-500 hover:bg-slate-800/50 active:scale-[0.98] transition-all flex items-center gap-4 group";
    rndDiv.onclick = () => handleCharSelect('RANDOM');
    rndDiv.innerHTML = `
        <div class="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-sky-400 group-hover:rotate-12 transition-transform">
            <i data-lucide="shuffle" class="w-6 h-6"></i>
        </div>
        <div class="text-left">
            <div class="font-black text-sm uppercase font-orbitron text-white">Random Select</div>
            <div class="text-[10px] text-slate-500 font-bold italic uppercase">Surprise Me</div>
        </div>
    `;
    grid.appendChild(rndDiv);

    // --- CHARACTER CARDS ---
    CHARACTERS.forEach(c => {
        const stats = [
            { icon: 'heart', val: c.hp, style: c.hp >= 5 ? 'text-rose-500 fill-rose-500/20' : 'text-rose-400', label: 'HP' },
            { icon: 'sword', val: c.atk, style: c.atk >= 3 ? 'text-red-500 fill-red-500/20' : 'text-red-400', label: '攻撃' },
            { icon: 'zap', val: `+${c.chgE}`, style: c.chgE >= 2 ? 'text-yellow-400 fill-yellow-400/20' : 'text-yellow-400', label: 'ためる' },
            { icon: 'battery', val: c.startE, style: c.startE >= 3 ? 'text-emerald-400 fill-emerald-400/20' : 'text-emerald-400', label: 'はじめ' }
        ];

        const div = document.createElement('div');
        // w-fullで横幅いっぱいに使いつつ、内部をFlexで左右に分ける
        div.className = "bg-slate-900 border-2 border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-emerald-500 hover:bg-slate-800/40 active:scale-[0.98] transition-all flex flex-col sm:flex-row items-center sm:items-start gap-4 text-white";
        div.onclick = () => handleCharSelect(c.id);

        div.innerHTML = `
            <div class="flex flex-row sm:flex-col items-center gap-3 sm:w-1/3 border-b sm:border-b-0 sm:border-r border-slate-800/50 pb-3 sm:pb-0 sm:pr-4">
                <div class="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 shadow-inner">
                    ${charIconHtml(c, 'w-12 h-12')}
                </div>
                <div class="text-left sm:text-center">
                    <div class="font-black text-[10px] uppercase font-orbitron tracking-wider">${c.name}</div>
                    <!-- <div class="text-[9px] text-slate-500 font-bold italic line-clamp-1 uppercase mt-0.5">"${c.tagline}"</div> -->
                </div>
            </div>
            
            <div class="grid grid-cols-4 sm:grid-cols-2 gap-2 w-full sm:w-2/3 pt-1">
                ${stats.map(s => `
                    <div class="flex flex-col items-center justify-center bg-slate-950/50 rounded-lg py-1.5 border border-slate-800/30">
                        <div class="flex items-center gap-1 mb-0.5">
                            <i data-lucide="${s.icon}" class="w-3 h-3 ${s.style}"></i>
                            <span class="text-[8px] text-slate-500 font-bold uppercase">${s.label}</span>
                        </div>
                        <span class="text-[11px] font-black font-orbitron">${s.val}</span>
                    </div>
                `).join('')}
            </div>
        `;
        grid.appendChild(div);
    });

    lucide.createIcons();
}

export function syncAudioUI() {
    const volPct = Math.round(sound.volume * 100);
    document.querySelectorAll('.sync-vol-slider').forEach(s => s.value = volPct);
    document.querySelectorAll('.sync-vol-text').forEach(t => t.innerText = `${volPct}%`);
    ['mute-icon', 'title-mute-icon'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.setAttribute('data-lucide', sound.isMuted ? 'volume-x' : 'volume-2');
    });
    ['sound-btn', 'title-sound-btn'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            if (!sound.isMuted) el.classList.add('border-sky-500', 'bg-sky-950/30');
            else el.classList.remove('border-sky-500', 'bg-sky-950/30');
        }
    });
    lucide.createIcons();
}

export function renderEffects(character, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    if (!character || !character.effects) return;

    character.effects.forEach(effect => {
        const effectInfo = EFFECT_ICONS[effect.type];
        if (effectInfo) {
            const effectEl = document.createElement('div');
            effectEl.className = 'relative flex items-center justify-center w-6 h-6 bg-slate-900 rounded-full border-2 border-slate-700';
            effectEl.innerHTML = `
                <i data-lucide="${effectInfo.icon}" class="w-3 h-3 ${effectInfo.color}"></i>
                <span class="absolute -bottom-1 -right-1 text-[8px] font-bold bg-slate-700 text-white rounded-full w-3 h-3 flex items-center justify-center font-orbitron">${effect.turns}</span>
            `;
            container.appendChild(effectEl);
        }
    });
    lucide.createIcons();
}

export function setMessage(m) {
    document.getElementById('game-message').innerText = m;
}

export function updateUI() {
    const { player, cpu, pHP, cHP, pEnergy, cEnergy, turn, isProc, selectedCmd, playerSkill } = gameState;
    if (!player) return;

    const pAtk = player.atk + (player.tempAtk || 0);
    const cAtk = cpu.atk + (cpu.tempAtk || 0);
    const pGrdC = Math.max(0, player.grdC + (player.tempGrdC || 0));
    const pChgC = Math.max(0, (player.chgC || 0) + (player.tempChgC || 0));
    const pChgE = player.chgE + (player.tempChgE || 0);
    const cChgE = cpu.chgE + (cpu.tempChgE || 0);

    // プレイヤーアイコンの初期化・更新
    let playerIconHtml = charIconHtml(player, 'w-24 h-24 md:w-32 md:h-32', { lucideClass: 'text-blue-400', flip: true });
    if (gameState.gameMode === 'tower') {
        playerIconHtml += `<div class="absolute -top-2 -left-2 bg-emerald-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-black text-sm border-4 border-slate-900 z-10 shadow-lg">${gameState.lives}</div>`;
    }
    const pic = document.getElementById('player-icon-container');
    if (pic && pic.innerHTML !== playerIconHtml) {
        pic.innerHTML = playerIconHtml;
        const nameLabel = document.getElementById('player-name-label');
        if (nameLabel) nameLabel.innerText = player.name;
        if (window.lucide) window.lucide.createIcons();
    }

    // ジャンボたい焼き（ボス）はエネルギーが溜まるほど胴が伸びる
    if (cpu.jumbo) {
        const cic = document.getElementById('cpu-icon-container');
        const cur = cic && cic.querySelector('.jumbo-taiyaki');
        const n = jumboBodyCount(cEnergy, cpu.winE);
        const prev = cur ? Number(cur.dataset.body) : n;
        if (cic && (!cur || prev !== n)) cic.innerHTML = jumboBattleHtml(n, prev);
    }

    document.getElementById('player-hp-bar').style.width = `${(pHP / player.hp) * 100}%`;
    document.getElementById('cpu-hp-bar').style.width = `${(cHP / cpu.hp) * 100}%`;
    document.getElementById('player-hp-text').innerText = `体力 ${pHP} / ${player.hp}`;
    document.getElementById('cpu-hp-text').innerText = `体力 ${cHP} / ${cpu.hp}`;

    document.getElementById('player-chge-val').innerText = `+${pChgE}`;
    document.getElementById('player-atk-val').innerText = String(pAtk);
    document.getElementById('player-cost-val').innerText = String(player.atkC);

    document.getElementById('cpu-chge-val').innerText = `+${cChgE}`;
    document.getElementById('cpu-atk-val').innerText = String(cAtk);
    document.getElementById('cpu-cost-val').innerText = String(cpu.atkC);

    const pD = document.getElementById('player-energy-bar').children;
    for (let i = 0; i < pD.length; i++) pD[i].className = `energy-dot ${i < pEnergy ? 'energy-active' : ''}`;
    const cD = document.getElementById('cpu-energy-bar').children;
    for (let i = 0; i < cD.length; i++) cD[i].className = `energy-dot ${i < cEnergy ? 'energy-active' : ''}`;
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = String(v); };
    setTxt('player-energy-count', Math.min(pEnergy, player.winE)); setTxt('player-energy-goal', player.winE);
    setTxt('cpu-energy-count', Math.min(cEnergy, cpu.winE)); setTxt('cpu-energy-goal', cpu.winE);
    document.getElementById('turn-display').innerText = String(turn);

    const checkC = (id, cost) => {
        const el = document.getElementById(id);
        if (pEnergy < cost) el.classList.add('cost-insufficient');
        else el.classList.remove('cost-insufficient');
    };

    document.getElementById('badge-charge-val').innerText = String(pChgC);
    document.getElementById('badge-attack-val').innerText = String(player.atkC);
    document.getElementById('badge-guard-val').innerText = String(pGrdC);

    checkC('badge-charge-val', pChgC);
    checkC('badge-attack-val', player.atkC);
    checkC('badge-guard-val', pGrdC);

    const isChargeDisabled = pEnergy < pChgC || isProc;
    const isAttackDisabled = pEnergy < player.atkC || isProc;
    const isGuardDisabled = pEnergy < pGrdC || isProc || player.effects.some(e => e.type === 'GUARD_SEAL');
    let isSkillDisabled = true;

    // Check for Skill Seal
    const isSkillSealed = player.effects.some(e => e.type === 'SKILL_SEAL');
    const isSilenced = player.effects.some(e => e.type === 'SKILL_SEAL');

    document.getElementById('cmd-CHARGE').classList.toggle('is-disabled', isChargeDisabled);
    document.getElementById('cmd-ATTACK').classList.toggle('is-disabled', isAttackDisabled);
    document.getElementById('cmd-GUARD').classList.toggle('is-disabled', isGuardDisabled);

    document.getElementById('eff-charge').innerText = `ためる +${pChgE}`;
    document.getElementById('eff-attack').innerText = `こうげき ${pAtk}`;

    const skillBtn = document.getElementById('cmd-SKILL');
    if (playerSkill) {
        const pSkillCost = Math.max(0, playerSkill.cost + (gameState.pChar.skillCostBonus || 0));
        isSkillDisabled = pEnergy < pSkillCost || isProc || isSilenced;
        document.getElementById('badge-skill-val').innerText = String(pSkillCost);
        document.getElementById('eff-skill').innerText = playerSkill.name;
        checkC('badge-skill-val', pSkillCost);
    } else {
        isSkillDisabled = true;
        document.getElementById('badge-skill-val').innerText = '-';
        document.getElementById('eff-skill').innerText = 'わざなし';
    }

    const isBound = player.effects.some(e => e.type === 'BIND');
    let lastMove = null;
    if (gameState.playerHistory.length > 0) {
        lastMove = gameState.playerHistory[gameState.playerHistory.length - 1];
    }

    // 各アクションの実行可否を判定
    const canDoCharge = !isChargeDisabled && !(isBound && lastMove === 'CHARGE');
    const canDoAttack = !isAttackDisabled && !(isBound && lastMove === 'ATTACK');
    const canDoGuard = !isGuardDisabled && !(isBound && lastMove === 'GUARD');
    const canDoSkill = !isSkillDisabled && !(isBound && lastMove === 'SKILL');

    // ソフトロック判定: 全ての行動が不可能な場合
    let forceEnable = null;
    if (!canDoCharge && !canDoAttack && !canDoGuard && !canDoSkill && !isProc) {
        // ソフトロック回避: 直前の行動以外を強制許可（コスト無視）
        // CHARGEが可能(直前でない)ならCHARGE、そうでなければGUARD
        if (lastMove !== 'CHARGE') forceEnable = 'CHARGE';
        else forceEnable = 'GUARD';
    }

    skillBtn.classList.toggle('is-disabled', !canDoSkill && forceEnable !== 'SKILL');

    let canConfirm = false;
    if (selectedCmd && !isProc) {
        // 強制有効化されたコマンドなら許可
        if (selectedCmd === forceEnable) {
            canConfirm = true;
        } else {
            switch (selectedCmd) {
                case 'CHARGE': canConfirm = canDoCharge; break;
                case 'ATTACK': canConfirm = canDoAttack; break;
                case 'GUARD': canConfirm = canDoGuard; break;
                case 'SKILL': canConfirm = canDoSkill; break;
            }
        }
    }

    document.getElementById('btn-ready').disabled = !canConfirm;
    ['CHARGE', 'ATTACK', 'GUARD', 'SKILL'].forEach(c => {
        const b = document.getElementById(`cmd-${c}`);

        let isDisabled = false;
        if (c === 'CHARGE') isDisabled = !canDoCharge;
        if (c === 'ATTACK') isDisabled = !canDoAttack;
        if (c === 'GUARD') isDisabled = !canDoGuard;
        if (c === 'SKILL') isDisabled = !canDoSkill;

        // Force EnableならDisabled解除
        if (c === forceEnable) isDisabled = false;

        b.classList.toggle('is-disabled', isDisabled);
        if (selectedCmd === c) b.classList.add('selected');
        else b.classList.remove('selected');
    });

    renderEffects(player, 'player-effects-display');
    renderEffects(cpu, 'cpu-effects-display');
    lucide.createIcons();
}

export function showCommandDetail(command) {
    const detailView = document.getElementById('command-detail-view');
    const currentContent = detailView.firstElementChild;

    if (currentContent && currentContent.dataset.command !== command) {
        currentContent.style.animation = 'detailPopIn 0.2s reverse forwards';
        setTimeout(() => {
            detailView.innerHTML = '';
            if (command) showCommandDetail(command);
        }, 200);
        return;
    }

    if (!currentContent && !command) return;
    if (currentContent && currentContent.dataset.command === command) return;

    if (!command) {
        if (currentContent) {
            currentContent.style.animation = 'detailPopIn 0.2s reverse forwards';
            setTimeout(() => { detailView.innerHTML = ''; }, 200);
        }
        return;
    }

    const { player, playerSkill } = gameState;
    const pAtk = player.atk + (player.tempAtk || 0);
    const pChgE = player.chgE + (player.tempChgE || 0);
    let title = '', description = '', icon = '', color = 'text-white';

    switch (command) {
        case 'CHARGE':
            title = 'ためる';
            description = `あんこを <span class="text-yellow-400 font-bold">${pChgE}</span> 獲得する`;
            icon = 'zap';
            color = 'text-yellow-400';
            break;
        case 'ATTACK':
            title = 'こうげき';
            description = `敵に <span class="text-rose-400 font-bold">${pAtk}</span> ダメージを与える`;
            icon = 'sword';
            color = 'text-rose-400';
            break;
        case 'GUARD':
            title = 'まもる';
            description = 'あいての攻撃をふせぐ';
            icon = 'shield';
            color = 'text-sky-400';
            break;
        case 'SKILL':
            if (playerSkill) {
                title = playerSkill.name;
                description = playerSkill.description;
                icon = 'star';

                // Set color based on rarity
                switch (playerSkill.rarity) {
                    case 'COMMON': color = 'text-slate-400'; break;
                    case 'RARE': color = 'text-blue-400'; break;
                    case 'EPIC': color = 'text-purple-400'; break;
                    case 'LEGENDARY': color = 'text-amber-400'; break;
                    default: color = 'text-purple-400'; break;
                }
            }
            break;
    }

    if (title) {
        detailView.innerHTML = `
            <div data-command="${command}" class="text-center bg-slate-900/80 p-4 rounded-2xl border-2 border-slate-700 backdrop-blur-sm animate-detailPopIn shadow-2xl">
                <div class="flex items-center justify-center gap-2 mb-2">
                    <i data-lucide="${icon}" class="w-5 h-5 ${color}"></i>
                    <h3 class="font-orbitron text-lg font-bold ${color} uppercase">${title}</h3>
                </div>
                <p class="text-xs text-slate-300 font-bold max-w-[220px] leading-relaxed">${description}</p>
            </div>
        `;
        lucide.createIcons();
    }
}

export function initEnergy() {
    const { player, cpu, pEnergy, cEnergy } = gameState;
    const pb = document.getElementById('player-energy-bar'); pb.innerHTML = '';
    for (let i = 0; i < player.winE; i++) pb.innerHTML += '<div class="energy-dot"></div>';
    const cb = document.getElementById('cpu-energy-bar'); cb.innerHTML = '';
    const cLimit = cpu.winE;
    for (let i = 0; i < cLimit; i++) cb.innerHTML += '<div class="energy-dot"></div>';
}

export function showPassiveAlert(name, desc) {
    const overlay = document.createElement('div');
    overlay.className = 'fixed top-24 left-1/2 transform -translate-x-1/2 z-[200] flex flex-col items-center justify-center pointer-events-none animate-bounce-in';
    overlay.innerHTML = `
        <div class="bg-slate-900/90 border-2 border-purple-500 rounded-xl p-4 shadow-2xl flex items-center gap-4 backdrop-blur-md min-w-[300px]">
            <div class="w-12 h-12 bg-purple-900/50 rounded-full flex items-center justify-center border border-purple-400">
                <i data-lucide="zap" class="w-6 h-6 text-purple-300"></i>
            </div>
            <div class="flex-1">
                <div class="text-[10px] font-orbitron font-bold text-purple-300 tracking-widest uppercase mb-1">Enemy Passive</div>
                <div class="text-xl font-orbitron font-black text-white italic mb-1">${name}</div>
                <div class="text-xs text-slate-300 font-bold">${desc}</div>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
    lucide.createIcons();

    setTimeout(() => {
        overlay.style.transition = 'all 0.5s ease-out';
        overlay.style.opacity = '0';
        overlay.style.transform = 'translate(-50%, -20px)';
        setTimeout(() => document.body.removeChild(overlay), 500);
    }, 2500);
}

export function showDamageNumber(targetId, amount, type = 'DAMAGE') {
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    // Position calculation
    const rect = targetEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 3; // Upper part

    const dmgEl = document.createElement('div');
    dmgEl.className = 'damage-number';
    dmgEl.style.left = `${centerX}px`;
    dmgEl.style.top = `${centerY}px`;
    dmgEl.innerText = amount;

    if (type === 'HEAL') {
        dmgEl.style.color = '#34d399';
        dmgEl.innerText = `+${amount}`;
        dmgEl.style.textShadow = '0 0 5px #059669';
    }

    document.body.appendChild(dmgEl);

    setTimeout(() => {
        if (dmgEl.parentNode) document.body.removeChild(dmgEl);
    }, 1000);
}

export function showActionAnim(targetId, type) {
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    const overlay = document.createElement('div');
    overlay.className = 'anim-overlay';

    // Position relative to target
    const rect = targetEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    overlay.style.left = `${centerX}px`;
    overlay.style.top = `${centerY}px`;

    let icon = '', animClass = '';

    if (type === 'ATTACK') {
        icon = 'sword';
        animClass = 'effect-slash';
        overlay.innerHTML = `<i data-lucide="${icon}" class="${animClass} text-white"></i>`;
    } else if (type === 'GUARD') {
        icon = 'shield';
        animClass = 'effect-shield';
        overlay.innerHTML = `<i data-lucide="${icon}" class="${animClass}"></i>`;
    } else if (type === 'CHARGE') {
        icon = 'zap';
        animClass = 'effect-charge';
        overlay.innerHTML = `<i data-lucide="${icon}" class="${animClass}"></i>`;
    } else if (type === 'CLASH') {
        icon = 'sparkles'; // or 'zap-off'?? 'crosshair'?
        animClass = 'effect-clash';
        overlay.innerHTML = `<i data-lucide="${icon}" class="${animClass} text-white"></i>`;
    } else if (type === 'BLOCK') {
        icon = 'shield';
        animClass = 'effect-block';
        overlay.innerHTML = `<i data-lucide="${icon}" class="${animClass}"></i>`;
    } else if (type === 'ATTACK_HEAVY') {
        icon = 'sword';
        animClass = 'effect-slash-heavy';
        overlay.innerHTML = `<i data-lucide="${icon}" class="${animClass} text-rose-500"></i>`;
    } else if (type === 'ATTACK_BLOCKED') {
        icon = 'sword';
        animClass = 'effect-slash-blocked';
        overlay.innerHTML = `<i data-lucide="${icon}" class="${animClass} text-slate-400"></i>`;
    } else if (type === 'GUARD_WEAK') {
        icon = 'shield';
        animClass = 'effect-guard-weak';
        overlay.innerHTML = `<i data-lucide="${icon}" class="${animClass}"></i>`;
    } else if (type === 'BLOCK_HEAVY') {
        icon = 'shield';
        animClass = 'effect-block';
        // Reuse block but maybe add a class to make it brighter/bigger if needed?
        // For now standard block is fine or we can add a modifier
        overlay.innerHTML = `<i data-lucide="${icon}" class="${animClass} drop-shadow-[0_0_15px_rgba(56,189,248,1)]"></i>`;
    }

    document.body.appendChild(overlay);
    lucide.createIcons();

    setTimeout(() => {
        if (overlay.parentNode) document.body.removeChild(overlay);
    }, 1000);
}
