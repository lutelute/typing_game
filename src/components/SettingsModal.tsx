import React from 'react';
import type { GuideMode, KeySoundType, RomajiStyle, TypingSettings } from '../types/game';
import { soundEngine } from '../engine/sound';
import { Modal, Segmented } from './ui';

interface SettingsModalProps {
  settings: TypingSettings;
  onChange: (next: Partial<TypingSettings>) => void;
  onClose: () => void;
}

const GUIDE_NOTE: Record<GuideMode, string> = {
  auto: 'うまく うてるように なったキーほど、ヒントが おそく でるよ',
  full: 'つぎに うつキーが いつも ひかるよ',
  hint: 'ローマ字は つぎの 1もじだけ みえるよ',
  off: 'ヒントは でないよ。なんども まちがえたら おしえるね',
};

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onChange, onClose }) => (
  <Modal title="せってい" onClose={onClose}>
    <div className="settings">
      <section>
        <h3>ヒント</h3>
        <Segmented<GuideMode>
          label="ヒント"
          value={settings.guideMode}
          onChange={(guideMode) => onChange({ guideMode })}
          options={[
            { value: 'auto', label: 'そだつと へる' },
            { value: 'full', label: 'いつも' },
            { value: 'hint', label: '1もじ' },
            { value: 'off', label: 'なし' },
          ]}
        />
        <p className="note">{GUIDE_NOTE[settings.guideMode]}</p>
      </section>
      <section>
        <h3>ローマ字</h3>
        <Segmented<RomajiStyle>
          label="ローマ字"
          value={settings.romajiStyle}
          onChange={(romajiStyle) => onChange({ romajiStyle })}
          options={[
            { value: 'kunrei', label: 'SI・TI・TU' },
            { value: 'hepburn', label: 'SHI・CHI・TSU' },
          ]}
        />
        <p className="note">どちらの うちかたでも せいかいに なるよ</p>
      </section>
      <section>
        <h3>がめん</h3>
        <Toggle label="キーボードを だす" on={settings.showKeyboard} onChange={(showKeyboard) => onChange({ showKeyboard })} />
        <Toggle label="てを だす" on={settings.showHandGuide} onChange={(showHandGuide) => onChange({ showHandGuide })} />
        <Toggle label="ゆびの いろを つける" on={settings.showFingerColors} onChange={(showFingerColors) => onChange({ showFingerColors })} />
      </section>
      <section>
        <h3>あそびかた</h3>
        <Toggle label="2まいの カードから えらぶ" on={settings.cardChoice} onChange={(cardChoice) => onChange({ cardChoice })} />
        <Toggle label="ステージを ぜんぶ ひらく" on={settings.unlockAllLevels} onChange={(unlockAllLevels) => onChange({ unlockAllLevels })} />
      </section>
      <section>
        <h3>おと</h3>
        <Toggle label="おとを だす" on={settings.soundEnabled} onChange={(soundEnabled) => onChange({ soundEnabled })} />
        <Toggle label="うった ことばを よむ" on={settings.speechEnabled} onChange={(speechEnabled) => onChange({ speechEnabled })} />
        <Segmented<KeySoundType>
          label="キーの おと"
          value={settings.keySoundType}
          onChange={(keySoundType) => {
            onChange({ keySoundType });
            soundEngine.unlock();
            soundEngine.setKeySoundType(keySoundType);
            soundEngine.playKeyHit();
          }}
          options={[
            { value: 'typing', label: 'カタカタ' },
            { value: 'laser', label: 'ピュンピュン' },
          ]}
        />
      </section>
    </div>
  </Modal>
);

export const Toggle: React.FC<{ label: string; on: boolean; onChange: (on: boolean) => void }> = ({ label, on, onChange }) => (
  <label className="switch is-row">
    <span>{label}</span>
    <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
    <i aria-hidden="true" />
  </label>
);
