import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import type { PlayerAccount } from '../types/account';
import { getPlayerRank, totalMedals } from '../engine/scoring';
import { ACCOUNT_COLORS, AVATAR_OPTIONS, earnedCoins } from '../services/storage';
import { Button, Coin, Modal } from './ui';

interface Profile {
  name: string;
  avatar: string;
  color: string;
}

interface PlayersModalProps {
  accounts: PlayerAccount[];
  activeId: string;
  onSelect: (id: string) => void;
  onAdd: (profile: Profile) => void;
  onEdit: (id: string, profile: Profile) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

type View = { kind: 'list' } | { kind: 'new' } | { kind: 'edit'; account: PlayerAccount };

export const PlayersModal: React.FC<PlayersModalProps> = ({ accounts, activeId, onSelect, onAdd, onEdit, onDelete, onClose }) => {
  const [view, setView] = useState<View>({ kind: 'list' });

  if (view.kind !== 'list') {
    const editing = view.kind === 'edit' ? view.account : null;
    const n = accounts.length;
    return (
      <Modal title={editing ? 'プレイヤーを なおす' : 'あたらしい プレイヤー'} onClose={onClose}>
        <ProfileForm
          initial={editing ?? { name: '', avatar: AVATAR_OPTIONS[n % AVATAR_OPTIONS.length], color: ACCOUNT_COLORS[n % ACCOUNT_COLORS.length] }}
          onCancel={() => setView({ kind: 'list' })}
          onSave={(p) => {
            if (editing) onEdit(editing.id, p);
            else onAdd(p);
            setView({ kind: 'list' });
          }}
          onDelete={editing && accounts.length > 1 ? () => { onDelete(editing.id); setView({ kind: 'list' }); } : undefined}
        />
      </Modal>
    );
  }

  return (
    <Modal title="だれが あそぶ？" onClose={onClose}>
      <ul className="players">
        {accounts.map((a) => (
          <li key={a.id} className={a.id === activeId ? 'is-on' : ''}>
            <button type="button" className="player" onClick={() => onSelect(a.id)}>
              <span className="avatar" style={{ background: a.color }}>{a.avatar}</span>
              <span className="player-name">
                <b>{a.name}</b>
                <small>{getPlayerRank(earnedCoins(a)).title}・メダル {totalMedals(a.stageRecords)}</small>
              </span>
              <span className="player-coins"><Coin size={20} /> {earnedCoins(a)}</span>
              {a.id === activeId && <Check size={26} strokeWidth={4} aria-label="いま えらんでいる" />}
            </button>
            <button type="button" className="icon-btn" aria-label={`${a.name}を なおす`} onClick={() => setView({ kind: 'edit', account: a })}>
              <Pencil size={20} />
            </button>
          </li>
        ))}
      </ul>
      <Button className="wide" onClick={() => setView({ kind: 'new' })}><Plus size={22} strokeWidth={3} /> プレイヤーを ふやす</Button>
    </Modal>
  );
};

const ProfileForm: React.FC<{
  initial: Profile;
  onSave: (p: Profile) => void;
  onCancel: () => void;
  onDelete?: () => void;
}> = ({ initial, onSave, onCancel, onDelete }) => {
  const [name, setName] = useState(initial.name);
  const [avatar, setAvatar] = useState(initial.avatar);
  const [color, setColor] = useState(initial.color);
  const [sure, setSure] = useState(false);

  if (sure && onDelete) {
    return (
      <div className="form">
        <p><b>{initial.name}</b> の きろくを この端末から けします。もとには もどせません。</p>
        <div className="form-actions">
          <Button onClick={() => setSure(false)}>やめる</Button>
          <Button tone="berry" onClick={onDelete}><Trash2 size={20} /> けす</Button>
        </div>
      </div>
    );
  }
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onSave({ name: name.trim(), avatar, color });
      }}
    >
      <label className="field">
        なまえ
        <input value={name} maxLength={12} onChange={(e) => setName(e.target.value)} placeholder="なまえを いれてね" autoComplete="off" />
      </label>
      <fieldset className="choices">
        <legend>アイコン</legend>
        {AVATAR_OPTIONS.map((a) => (
          <button key={a} type="button" aria-pressed={a === avatar} className={a === avatar ? 'is-on' : ''} onClick={() => setAvatar(a)}>{a}</button>
        ))}
      </fieldset>
      <fieldset className="choices is-colors">
        <legend>マントの いろ</legend>
        {ACCOUNT_COLORS.map((c, i) => (
          <button key={c} type="button" aria-label={`いろ ${i + 1}`} aria-pressed={c === color} className={c === color ? 'is-on' : ''} style={{ background: c }} onClick={() => setColor(c)} />
        ))}
      </fieldset>
      <div className="form-actions">
        {onDelete && <button type="button" className="text-btn" onClick={() => setSure(true)}>この プレイヤーを けす</button>}
        <Button onClick={onCancel}>もどる</Button>
        <Button tone="sun" type="submit" disabled={!name.trim()}>きめる</Button>
      </div>
    </form>
  );
};
