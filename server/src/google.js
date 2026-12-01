/**
 * Googleログイン（Sign in with Google）の IDトークンを検証する。
 * ブラウザで受け取った JWT が本当に Google が発行した、このゲーム宛てのものかを確かめる。
 */

const JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];
const CLOCK_SKEW_SEC = 60;

function b64urlToBytes(s) {
    const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
}

function b64urlToJson(s) {
    return JSON.parse(new TextDecoder().decode(b64urlToBytes(s)));
}

// Googleの公開鍵一覧（Cloudflareのキャッシュに1時間置く）
export async function fetchGoogleJwks() {
    const res = await fetch(JWKS_URL, { cf: { cacheTtl: 3600, cacheEverything: true } });
    if (!res.ok) throw new Error('jwks_unavailable');
    return (await res.json()).keys;
}

/**
 * IDトークンを検証して、中身（payload）を返す。不正なら null。
 * getKeys は公開鍵一覧を返す関数（テストで差し替えられるように引数にしている）
 */
export async function verifyGoogleIdToken(jwt, clientId, { getKeys = fetchGoogleJwks, now = Date.now() } = {}) {
    if (typeof jwt !== 'string' || !clientId) return null;
    const parts = jwt.split('.');
    if (parts.length !== 3) return null;

    let header, payload;
    try {
        header = b64urlToJson(parts[0]);
        payload = b64urlToJson(parts[1]);
    } catch { return null; }
    if (header.alg !== 'RS256' || !header.kid) return null;

    const jwk = (await getKeys()).find(k => k.kid === header.kid);
    if (!jwk) return null;

    const key = await crypto.subtle.importKey(
        'jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']
    );
    const ok = await crypto.subtle.verify(
        'RSASSA-PKCS1-v1_5', key, b64urlToBytes(parts[2]),
        new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
    );
    if (!ok) return null;

    const sec = Math.floor(now / 1000);
    if (!ISSUERS.includes(payload.iss)) return null;
    if (payload.aud !== clientId) return null;
    if (typeof payload.exp !== 'number' || payload.exp + CLOCK_SKEW_SEC < sec) return null;
    if (typeof payload.iat === 'number' && payload.iat - CLOCK_SKEW_SEC > sec) return null;
    if (typeof payload.sub !== 'string' || !payload.sub) return null;
    return payload;
}
