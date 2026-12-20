import React, { useMemo, useState } from 'react';
import type { PlayerAccount } from '../types/account';
import { FINGER_META, KEYBOARD_ROWS, type FingerId } from '../data/keyboard';
import { LEVEL_STAGES } from '../data/levels';
import { totalMedals } from '../engine/scoring';
import { shiftDateKey } from '../services/dates';
import { BADGE_DEFINITIONS, DAILY_TASKS, practiceStreak } from '../services/progress';

interface RecordScreenProps {
  account: PlayerAccount;
  today: string;
}

const shortDate = (key: string) => {
  const [, m, d] = key.split('-').map(Number);
  return `${m}/${d}`;
};

export const RecordScreen: React.FC<RecordScreenProps> = ({ account, today }) => {
  const days = Object.values(account.daily);
  const keys = days.reduce((s, d) => s + d.keys, 0);
  const minutes = Math.round(days.reduce((s, d) => s + d.sec, 0) / 60);
  return (
    <div className="page record">
      <ul className="tiles">
        <li><b>{practiceStreak(account, today)}<small>日</small></b><span>つづけた</span></li>
        <li><b>{totalMedals(account.stageRecords)}<small> / {LEVEL_STAGES.length * 3}</small></b><span>メダル</span></li>
        <li><b>{keys.toLocaleString()}<small>打</small></b><span>うった かず</span></li>
        <li><b>{minutes}<small>ぷん</small></b><span>れんしゅう じかん</span></li>
      </ul>
      <SpeedChart account={account} />
      <Calendar account={account} today={today} />
      <FingerChart account={account} />
      <section className="panel badges">
        <h2>バッジ <small>{account.badges.length} / {BADGE_DEFINITIONS.length}</small></h2>
        <ul>
          {BADGE_DEFINITIONS.map((b) => {
            const on = account.badges.includes(b.id);
            return (
              <li key={b.id} className={on ? 'is-on' : ''}>
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <path d="M20 3 l5 4 6 0 2 6 5 4 -2 6 2 6 -6 3 -3 6 -6 -1 -3 2 -3 -2 -6 1 -3 -6 -6 -3 2 -6 -2 -6 5 -4 2 -6 6 0 Z" fill={on ? '#ffd23f' : '#e6ebf1'} stroke="#233046" strokeOpacity={on ? 1 : 0.3} strokeWidth="2.6" strokeLinejoin="round" />
                  <path d="M13 20.5 l5 5 9 -10" fill="none" stroke="#233046" strokeOpacity={on ? 1 : 0.2} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div><b>{b.title}</b><span>{b.description}</span></div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};

const W = 640;
const H = 230;
const PAD = { l: 44, r: 18, t: 16, b: 30 };

/** 日ごとの いちばん速かった記録。1系列なので 凡例は おかない */
const SpeedChart: React.FC<{ account: PlayerAccount }> = ({ account }) => {
  const [hover, setHover] = useState<number | null>(null);
  const points = useMemo(
    () =>
      Object.entries(account.daily)
        .filter(([, d]) => d.best > 0)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-30)
        .map(([day, d]) => ({ day, best: d.best })),
    [account.daily]
  );

  if (points.length < 2) {
    return (
      <section className="panel chart">
        <h2>はやさの のび</h2>
        <p className="empty">
          {points.length === 0
            ? 'れんしゅうすると、ここに グラフが できるよ。'
            : `きょうの さいこうは 1ぷんに ${points[0].best}打。あしたも うつと せんが つながるよ。`}
        </p>
      </section>
    );
  }

  const top = Math.max(...points.map((p) => p.best));
  const step = top <= 40 ? 10 : top <= 100 ? 25 : 50;
  const max = Math.ceil((top * 1.08) / step) * step;
  const x = (i: number) => PAD.l + (i * (W - PAD.l - PAD.r)) / (points.length - 1);
  const y = (v: number) => H - PAD.b - (v / max) * (H - PAD.t - PAD.b);
  const ticks = Array.from({ length: max / step + 1 }, (_, i) => i * step);
  const labelEvery = Math.ceil(points.length / 6);
  const h = hover === null ? null : points[hover];

  return (
    <section className="panel chart">
      <h2>はやさの のび <small>1ぷんに うった かず（その日の さいこう）</small></h2>
      <div className="chart-box">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`はやさの折れ線グラフ。${shortDate(points[0].day)}は${points[0].best}打、${shortDate(points[points.length - 1].day)}は${points[points.length - 1].best}打`}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const px = ((e.clientX - r.left) / r.width) * W;
            const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (points.length - 1));
            setHover(Math.max(0, Math.min(points.length - 1, i)));
          }}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="grid" />
              <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end">{t}</text>
            </g>
          ))}
          {points.map((p, i) =>
            i % labelEvery === 0 || i === points.length - 1 ? (
              <text key={p.day} x={x(i)} y={H - 8} textAnchor="middle">{shortDate(p.day)}</text>
            ) : null
          )}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} className="cross" />}
          <polyline points={points.map((p, i) => `${x(i)},${y(p.best)}`).join(' ')} className="line" />
          {points.map((p, i) => (
            <circle key={p.day} cx={x(i)} cy={y(p.best)} r={hover === i ? 7 : 5} className="dot" />
          ))}
          {hover === null && (
            <text x={x(points.length - 1)} y={y(points[points.length - 1].best) - 13} textAnchor="end" className="last">
              {points[points.length - 1].best}打
            </text>
          )}
        </svg>
        {h && hover !== null && (
          <div className="tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(h.best) / H) * 100}%` }}>
            {shortDate(h.day)} <b>{h.best}打</b>
          </div>
        )}
      </div>
      <details>
        <summary>ひょうで みる</summary>
        <table>
          <thead><tr><th>ひづけ</th><th>1ぷんに うった かず</th></tr></thead>
          <tbody>{[...points].reverse().map((p) => <tr key={p.day}><td>{shortDate(p.day)}</td><td>{p.best}</td></tr>)}</tbody>
        </table>
      </details>
    </section>
  );
};

const Calendar: React.FC<{ account: PlayerAccount; today: string }> = ({ account, today }) => {
  const [y, m, d] = today.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).getDay();
  const first = shiftDateKey(today, -weekday - 28);
  const cells = Array.from({ length: 35 }, (_, i) => shiftDateKey(first, i));
  return (
    <section className="panel calendar">
      <h2>れんしゅう スタンプ</h2>
      <div className="cal-grid">
        {['にち', 'げつ', 'か', 'すい', 'もく', 'きん', 'ど'].map((w) => <span key={w} className="cal-head">{w}</span>)}
        {cells.map((day) => {
          const log = account.daily[day];
          const all = (log?.done.length ?? 0) >= DAILY_TASKS.length;
          const played = Boolean(log && (log.keys > 0 || log.stages > 0));
          return (
            <span key={day} className={`cal-day ${day === today ? 'is-today' : ''} ${day > today ? 'is-future' : ''}`} aria-label={`${shortDate(day)} ${all ? '3つ ぜんぶ' : played ? 'れんしゅうした' : ''}`}>
              <small>{Number(day.slice(8))}</small>
              {played && (
                <svg viewBox="-20 -20 40 40" aria-hidden="true">
                  {[0, 72, 144, 216, 288].map((r) => (
                    <circle key={r} transform={`rotate(${r})`} cx="0" cy="-8" r="6.4" fill={all ? '#ffd23f' : '#ffb3c8'} stroke="#233046" strokeWidth="1.8" />
                  ))}
                  <circle r="5" fill="#fff" stroke="#233046" strokeWidth="1.8" />
                </svg>
              )}
            </span>
          );
        })}
      </div>
      <p className="note">ピンクは れんしゅうした日、きいろは きょうの 3つを ぜんぶ できた日</p>
    </section>
  );
};

const FINGERS: FingerId[] = [
  'left-pinky', 'left-ring', 'left-middle', 'left-index',
  'right-index', 'right-middle', 'right-ring', 'right-pinky',
];

const FingerChart: React.FC<{ account: PlayerAccount }> = ({ account }) => {
  const rows = FINGERS.map((id) => {
    let ok = 0;
    let all = 0;
    for (const def of KEYBOARD_ROWS.flat()) {
      if (def.finger !== id) continue;
      const s = account.keyStats[def.code];
      if (!s) continue;
      ok += s.n;
      all += s.n + s.m;
    }
    return { id, label: FINGER_META[id].label, color: FINGER_META[id].color, rate: all >= 5 ? Math.round((ok / all) * 100) : null };
  });
  return (
    <section className="panel fingers">
      <h2>ゆびごとの せいかくさ</h2>
      <ul>
        {rows.map((r) => (
          <li key={r.id}>
            <span><i style={{ background: r.color }} />{r.label}</span>
            <div className="finger-bar"><i style={{ width: `${r.rate ?? 0}%` }} /></div>
            <b>{r.rate === null ? '―' : `${r.rate}%`}</b>
          </li>
        ))}
      </ul>
    </section>
  );
};
