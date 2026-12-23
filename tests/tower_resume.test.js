import fs from 'fs';
import path from 'path';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { gameState, Deck, saveGameState, loadGameState } from '../js/utils.js';
import { generateTowerMap, resumeGame } from '../js/game.js';
import { CHARACTERS, BOSS_CHARACTERS } from '../js/constants.js';

global.lucide = { createIcons: vi.fn() };
vi.mock('../js/sounds.js', () => ({ sound: { playSE: vi.fn() } }));

describe('たいやきタワーのつづきから', () => {
    beforeEach(() => {
        const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
        document.body.innerHTML = html;
        localStorage.clear();
    });

    it('最初の地図で読み直しても、つづきからで地図が出る', () => {
        // タワーを始めて最初の地図を出したところ（まだ一度も戦っていない）
        const pChar = { ...CHARACTERS[0] };
        Object.assign(gameState, {
            gameMode: 'tower', floor: 1, gold: 0, lives: 2,
            pChar, player: { ...pChar, effects: [] }, pHP: pChar.hp,
            cpu: null, inBattle: false, pendingVictory: false, pendingTreasure: null,
            mobDeck: new Deck(CHARACTERS.map(c => c.id)),
            bossDeck: new Deck(BOSS_CHARACTERS.map(c => c.id)),
        });
        gameState.towerMap = generateTowerMap(7);
        gameState.currentMapNode = gameState.towerMap[0][0];
        saveGameState();

        // 読み直し: 状態を初期値に戻してから保存データを読む
        Object.assign(gameState, { player: null, cpu: null, towerMap: [], currentMapNode: null });
        expect(loadGameState()).toBe(true);

        expect(() => resumeGame()).not.toThrow();
        expect(document.getElementById('map-overlay').classList.contains('hidden')).toBe(false);
        expect(document.getElementById('map-choices-container').children.length).toBeGreaterThan(0);
    });
});
