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
    if (char && char.img) {
        const flip = opt.flip ? ' -scale-x-100' : '';
        return `<img src="${taiyakiSrc(char.img)}" alt="${char.name || ''}" draggable="false" class="taiyaki-icon ${sizeClass} object-contain select-none pointer-events-none${flip}">`;
    }
    const icon = (char && char.icon) || 'user';
    return `<i data-lucide="${icon}" class="${sizeClass} ${opt.lucideClass || ''}"></i>`;
}
