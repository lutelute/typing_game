import React from 'react';
import { Heart, Lock } from 'lucide-react';
import type { PlayerAccount } from '../types/account';
import { ALL_COMPANIONS, ALL_MONSTERS, ADVENTURE_AREAS, bondLevel, bondToNext } from '../data/adventure';
import { isWeaponUnlocked, WEAPONS, type WeaponId } from '../data/weapons';
import { totalMedals } from '../engine/scoring';
import { soundEngine } from '../engine/sound';
import { CharacterArt, HeroArt } from './GameArt';

interface FriendsScreenProps {
  account: PlayerAccount;
  onCompanion: (id: string) => void;
  onWeapon: (id: WeaponId) => void;
}

export const FriendsScreen: React.FC<FriendsScreenProps> = ({ account, onCompanion, onWeapon }) => {
  const medals = totalMedals(account.stageRecords);
  const found = ALL_MONSTERS.filter((m) => account.zukan[m.id]).length;
  const pick = (fn: () => void) => {
    soundEngine.playTap();
    fn();
  };
  return (
    <div className="page friends">
      <section>
        <header className="section-head"><h1>いっしょに いく なかま</h1><p>ボスを たおすと なかまに なるよ</p></header>
        <ul className="friend-grid">
          {ALL_COMPANIONS.map((c, i) => {
            const own = account.companions.includes(c.id);
            const battles = account.bond[c.id] ?? 0;
            const on = account.selectedCompanionId === c.id;
            const next = bondToNext(battles);
            return (
              <li key={c.id}>
                <button type="button" className={`friend ${on ? 'is-on' : ''}`} disabled={!own} aria-pressed={on} onClick={() => pick(() => onCompanion(c.id))}>
                  <span className={own ? '' : 'shadow-art'}><CharacterArt artId={c.artId} size={96} /></span>
                  <strong>{own ? c.name : '？？？'}</strong>
                  {own ? (
                    <>
                      <span className="bond" aria-label={`なかよし レベル ${bondLevel(battles)}`}>
                        {[1, 2, 3, 4, 5].map((n) => <Heart key={n} size={16} strokeWidth={2.6} className={n <= bondLevel(battles) ? 'is-full' : ''} />)}
                      </span>
                      <b>{c.skillName}</b>
                      <span>{c.skillDesc}</span>
                      {next !== null && <small>あと {next}かいで もっと なかよし</small>}
                    </>
                  ) : (
                    <span><Lock size={14} /> {ADVENTURE_AREAS[i].areaName}の ボスを たおそう</span>
                  )}
                  {on && <em>いっしょ</em>}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <header className="section-head"><h1>ぶき</h1><p>メダルを あつめると ふえるよ（いま {medals}こ）</p></header>
        <ul className="weapon-grid">
          {WEAPONS.map((w) => {
            const own = isWeaponUnlocked(w, medals, account.ownedWeapons);
            const on = account.selectedWeaponId === w.id;
            return (
              <li key={w.id}>
                <button type="button" className={`friend ${on ? 'is-on' : ''}`} disabled={!own} aria-pressed={on} onClick={() => pick(() => onWeapon(w.id))}>
                  <span className={own ? '' : 'shadow-art'}><HeroArt color={account.color} weaponId={w.id} size={96} /></span>
                  <strong>{w.name}</strong>
                  <span>{own ? `ひっさつ「${w.specialName}」` : `メダル ${w.requiredStars}こで もらえる`}</span>
                  {on && <em>そうび中</em>}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <header className="section-head"><h1>モンスターずかん</h1><p>{found} / {ALL_MONSTERS.length}</p></header>
        <ul className="zukan">
          {ALL_MONSTERS.map((m) => {
            const z = account.zukan[m.id];
            return (
              <li key={m.id} className={z ? '' : 'is-unknown'}>
                <span className={z ? '' : 'shadow-art'}><CharacterArt artId={m.artId} size={72} /></span>
                <b>{z ? m.name : '？？？'}</b>
                {z && <small>{z.n}かい{z.shiny > 0 && ' ✨'}</small>}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
