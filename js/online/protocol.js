/**
 * オンライン対戦の通信規約（クライアントとサーバーで共有）。
 * 互換性のない変更をしたら PROTOCOL_VERSION を上げる。
 */
export const PROTOCOL_VERSION = 2; // 2: 連戦（先取制）に対応

export const MATCH_MODES = {
    RANKED: 'ranked',
    CASUAL: 'casual',
    FRIEND: 'friend'
};

// 対戦の時間設定（ミリ秒）
export const TIMING = {
    TURN_MS: 30000,          // 1ターンの持ち時間
    ANIM_GRACE_MS: 4000,     // ターン演出ぶんの猶予（サーバー側の締切に上乗せ）
    CONNECT_MS: 20000,       // マッチ成立から両者が入室するまでの猶予
    DISCONNECT_GRACE_MS: 20000, // 切断から負け確定までの猶予
    MAX_TIMEOUTS: 2,         // 連続で時間切れするとこの回数で負け
    REMATCH_WAIT_MS: 60000   // 1本終了後、連戦するか選べる時間（演出の猶予に上乗せ）
};

// 連戦: 1本ごとに「連戦する / 抜ける」を選べる（同じ相手・同じキャラ）。
// 先にこの数だけ勝ったらシリーズ終了で、その相手とはいったん連戦できない
export const SERIES_WINS = 3;
// 引き分けが続いたときの上限（ここまでで決まらなければ勝ち数で判定、同数なら引き分け）
export const SERIES_MAX_GAMES = 9;

/**
 * 1本の結果を勝ち数に反映し、シリーズが決着したかを返す。
 * winner: 0 | 1 | -1(引き分け)。戻り値: null（続行）または シリーズの勝者 0 | 1 | -1
 */
export function applySeriesGame(series, winner, target = SERIES_WINS) {
    if (winner === 0 || winner === 1) series.wins[winner] += 1;
    series.game += 1;
    if (series.wins[0] >= target) return 0;
    if (series.wins[1] >= target) return 1;
    if (series.game > SERIES_MAX_GAMES) {
        return series.wins[0] === series.wins[1] ? -1 : (series.wins[0] > series.wins[1] ? 0 : 1);
    }
    return null;
}

export const newSeries = () => ({ wins: [0, 0], game: 1 });

// 試合結果（自分視点）
export const RESULTS = {
    WIN: 'WIN',
    LOSE: 'LOSE',
    DRAW: 'DRAW',
    VOID: 'VOID' // 無効試合（相手が入室しなかった等）。レート変動なし
};

// 決着理由
export const END_REASONS = {
    KO: 'ko',
    DOUBLE_KO: 'double_ko',
    CHARGE: 'charge',
    DOUBLE_CHARGE: 'double_charge',
    TURN_LIMIT: 'turn_limit',
    FORFEIT: 'forfeit',
    TIMEOUT: 'timeout',
    DISCONNECT: 'disconnect',
    NO_SHOW: 'no_show',
    DESYNC: 'desync'
};

export const NAME_MAX_LENGTH = 12;

// 表示名を正規化する。使えない場合は null
export function sanitizeName(raw) {
    if (typeof raw !== 'string') return null;
    // 制御文字・ゼロ幅文字・改行類を除去し、空白を詰める
    const name = raw
        .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
    const chars = Array.from(name);
    if (chars.length === 0) return null;
    return chars.slice(0, NAME_MAX_LENGTH).join('');
}

export function randomGuestName() {
    return `Player${Math.floor(1000 + Math.random() * 9000)}`;
}
