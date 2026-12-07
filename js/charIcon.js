// キャラクターのアイコン描画（たい焼き画像。画像がないキャラは従来の Lucide アイコン）
// 画像は public/taiyaki/t{番号}.webp（番号は元画像 Taiyaki-{番号}.png と同じ）

export const taiyakiSrc = (n) => `./taiyaki/t${n}.webp`;

/**
 * キャラのアイコンHTMLを返す
 * @param {object} char  キャラクター（img: たい焼き画像番号, icon: Lucide名）
 * @param {string} sizeClass  サイズ用クラス（例: 'w-16 h-16'）
 * @param {object} [opt]
 * @param {string} [opt.lucideClass]  画像がないときの Lucide 用追加クラス（色など）
 * @param {boolean} [opt.flip]  左右反転（たい焼きは左向きなので、右向きにしたいときに使う）
 */
export function charIconHtml(char, sizeClass, opt = {}) {
    if (char && char.jumbo) {
        // 小さい枠では 頭・胴1つ・しっぽ を枠に収めて表示
        return `<div class="${sizeClass} flex items-center justify-center select-none pointer-events-none">${jumboPartsHtml(1, 'jumbo-seg-mini')}</div>`;
    }
    if (char && char.img) {
        const flip = opt.flip ? ' -scale-x-100' : '';
        return `<img src="${taiyakiSrc(char.img)}" alt="${char.name || ''}" draggable="false" class="taiyaki-icon ${sizeClass} object-contain select-none pointer-events-none${flip}">`;
    }
    const icon = (char && char.icon) || 'user';
    return `<i data-lucide="${icon}" class="${sizeClass} ${opt.lucideClass || ''}"></i>`;
}

// ---------------------------------------------------------------------------
// ジャンボたい焼き（頭・胴・しっぽ）。胴は何個でもつなげられる
// ---------------------------------------------------------------------------
export const JUMBO_PARTS = { head: 25, body: 26, tail: 27 };
export const JUMBO_MAX_BODY = 4;

function jumboPartsHtml(bodyCount, segClass, newIndex = -1) {
    const seg = (n, extra = '') => `<img src="${taiyakiSrc(n)}" alt="" draggable="false" class="${segClass} object-contain block shrink-0 ${extra}">`;
    let html = seg(JUMBO_PARTS.head);
    for (let i = 0; i < bodyCount; i++) html += seg(JUMBO_PARTS.body, i === newIndex ? 'jumbo-seg-new' : '');
    html += seg(JUMBO_PARTS.tail);
    return html;
}

/** エネルギーの溜まり具合から胴の数を決める（1〜JUMBO_MAX_BODY） */
export function jumboBodyCount(energy, winE) {
    if (!winE || winE <= 0) return 1;
    const ratio = Math.max(0, Math.min(1, energy / winE));
    return 1 + Math.floor(ratio * (JUMBO_MAX_BODY - 1) + 1e-9);
}

/**
 * バトル画面用のジャンボたい焼き。カードの右端を基準に、左（相手側）へ伸びていく
 * @param {number} bodyCount 胴の数
 * @param {number} prevCount 直前の胴の数（増えた胴にだけ登場アニメをつける）
 */
export function jumboBattleHtml(bodyCount, prevCount = bodyCount) {
    const newIndex = bodyCount > prevCount ? bodyCount - 1 : -1;
    return `<div class="jumbo-taiyaki" data-body="${bodyCount}">${jumboPartsHtml(bodyCount, 'jumbo-seg', newIndex)}</div>`;
}
