import { describe, it, expect, beforeAll } from 'vitest';
import { verifyGoogleIdToken } from '../server/src/google.js';

const CLIENT_ID = 'test-client.apps.googleusercontent.com';
const enc = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');

let keys, privateKey;

beforeAll(async () => {
    const pair = await crypto.subtle.generateKey(
        { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
        true, ['sign', 'verify']
    );
    privateKey = pair.privateKey;
    const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
    keys = [{ ...jwk, kid: 'k1' }];
});

async function makeToken(payload, { kid = 'k1', key = privateKey } = {}) {
    const head = enc({ alg: 'RS256', kid, typ: 'JWT' });
    const body = enc(payload);
    const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${head}.${body}`));
    return `${head}.${body}.${Buffer.from(sig).toString('base64url')}`;
}

const now = Date.now();
const good = () => ({ iss: 'https://accounts.google.com', aud: CLIENT_ID, sub: '12345', iat: Math.floor(now / 1000), exp: Math.floor(now / 1000) + 3600 });
const verify = (t) => verifyGoogleIdToken(t, CLIENT_ID, { getKeys: async () => keys, now });

describe('GoogleのIDトークン検証', () => {
    it('正しいトークンは受け付ける', async () => {
        expect((await verify(await makeToken(good())))?.sub).toBe('12345');
    });

    it('別のアプリ宛て・期限切れ・発行元違いは断る', async () => {
        expect(await verify(await makeToken({ ...good(), aud: 'other' }))).toBeNull();
        expect(await verify(await makeToken({ ...good(), exp: Math.floor(now / 1000) - 3600 }))).toBeNull();
        expect(await verify(await makeToken({ ...good(), iss: 'evil.example.com' }))).toBeNull();
    });

    it('署名の改ざん・知らない鍵は断る', async () => {
        const t = await makeToken(good());
        const [h, , s] = t.split('.');
        expect(await verify(`${h}.${enc({ ...good(), sub: 'attacker' })}.${s}`)).toBeNull();
        expect(await verify(await makeToken(good(), { kid: 'unknown' }))).toBeNull();
        expect(await verify('not-a-jwt')).toBeNull();
    });
});
