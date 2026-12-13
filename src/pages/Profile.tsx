import { ChevronRight, Download, Gift, Smartphone, Trash2, Upload } from 'lucide-react';
import { InviteSheet } from '../components/Invite';
import { useRef, useState } from 'react';
import { AppFooter } from '../components/Footer';
import { Field, Row, Segmented, Toggle, inputClass } from '../components/ui';
import { CURRENCIES, currencyLabel, formatMoney } from '../lib/format';
import { useInstall } from '../lib/hooks';
import type { Key } from '../lib/i18n';
import { ratePerMinute, validatePay } from '../lib/salary';
import { saveFile, useCanSave } from '../lib/save';
import { HOSTED } from '../lib/env';
import { useStore } from '../state/store';
import { AVATARS } from './Onboarding';

function backupName() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `looloot-backup-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`;
}

export function Profile() {
  const { data, t, actions, locale, pushToast } = useStore();
  const profile = data.profile!;
  const settings = data.settings;
  const install = useInstall();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);

  const [pay, setPay] = useState({
    monthlySalary: profile.monthlySalary ? String(profile.monthlySalary) : '',
    hoursPerDay: String(profile.hoursPerDay),
    daysPerWeek: String(profile.daysPerWeek),
    currency: profile.currency,
  });
  const parsed = {
    monthlySalary: Number(pay.monthlySalary.replace(',', '.')),
    hoursPerDay: Number(pay.hoursPerDay.replace(',', '.')),
    daysPerWeek: Number(pay.daysPerWeek),
  };
  const v = validatePay(parsed);
  const dirty =
    parsed.monthlySalary !== profile.monthlySalary ||
    parsed.hoursPerDay !== profile.hoursPerDay ||
    parsed.daysPerWeek !== profile.daysPerWeek ||
    pay.currency !== profile.currency;

  const savePay = () => {
    if (!v.ok) return;
    actions.updateProfile({ ...parsed, currency: pay.currency });
    pushToast({ kind: 'info', text: t('saved') });
  };

  const exportData = () => {
    void saveFile(JSON.stringify(data, null, 2), backupName());
  };

  const importData = async (file: File) => {
    try {
      const ok = actions.importData(JSON.parse(await file.text()));
      pushToast({ kind: 'info', text: ok ? t('importOk') : t('importFail') });
    } catch {
      pushToast({ kind: 'info', text: t('importFail') });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{t('profileTitle')}</h1>

      <section className="panel rounded-[32px] p-5">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-3xl bg-surface-2 text-4xl">{profile.avatar}</span>
          <div className="min-w-0">
            <div className="truncate font-display text-xl font-bold">{profile.name || t('colleague')}</div>
            <div className="truncate text-sm text-muted">{profile.jobTitle || t('jobTitlePlaceholder')}</div>
          </div>
        </div>
        <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5" role="radiogroup" aria-label={t('avatar')}>
          {AVATARS.map((a) => (
            <button
              key={a}
              role="radio"
              aria-checked={profile.avatar === a}
              onClick={() => actions.updateProfile({ avatar: a })}
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-2xl transition ${
                profile.avatar === a ? 'bg-money/20 ring-2 ring-money' : 'bg-surface-2'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-4">
          <Field label={t('name')}>
            {(id) => (
              <input
                id={id}
                className={inputClass}
                value={profile.name}
                maxLength={40}
                onChange={(e) => actions.updateProfile({ name: e.target.value })}
              />
            )}
          </Field>
          <Field label={t('jobTitle')}>
            {(id) => (
              <input
                id={id}
                className={inputClass}
                value={profile.jobTitle}
                maxLength={50}
                placeholder={t('jobTitlePlaceholder')}
                onChange={(e) => actions.updateProfile({ jobTitle: e.target.value })}
              />
            )}
          </Field>
        </div>
      </section>

      <section className="panel rounded-[32px] p-5">
        <h2 className="font-display text-lg font-bold">{t('pay')}</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Field label={t('monthlySalary')} error={v.errors.monthlySalary && t(v.errors.monthlySalary as Key)}>
            {(id) => (
              <input
                id={id}
                className={`${inputClass} num`}
                inputMode="decimal"
                value={pay.monthlySalary}
                onChange={(e) => setPay({ ...pay, monthlySalary: e.target.value.replace(/[^\d.,]/g, '') })}
              />
            )}
          </Field>
          <Field label={t('currency')}>
            {(id) => (
              <select id={id} className={inputClass} value={pay.currency} onChange={(e) => setPay({ ...pay, currency: e.target.value })}>
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {currencyLabel(c, locale)}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label={t('hoursPerDay')} error={v.errors.hoursPerDay && t(v.errors.hoursPerDay as Key)}>
            {(id) => (
              <input
                id={id}
                className={`${inputClass} num`}
                inputMode="decimal"
                value={pay.hoursPerDay}
                onChange={(e) => setPay({ ...pay, hoursPerDay: e.target.value.replace(/[^\d.,]/g, '') })}
              />
            )}
          </Field>
          <Field label={t('daysPerWeek')}>
            {(id) => (
              <select id={id} className={inputClass} value={pay.daysPerWeek} onChange={(e) => setPay({ ...pay, daysPerWeek: e.target.value })}>
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            )}
          </Field>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-sm text-muted">
            {v.ok && (
              <>
                <span className="num font-bold text-money">{formatMoney(ratePerMinute(parsed), pay.currency, locale)}</span> / min
              </>
            )}
          </span>
          <button
            disabled={!dirty || !v.ok}
            onClick={savePay}
            className="btn-money rounded-full px-5 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
          >
            {dirty ? t('saveChanges') : t('saved')}
          </button>
        </div>
        <p className="mt-3 text-xs text-muted">{t('rateLocked')}</p>
        {pay.currency !== profile.currency && <p className="mt-1 text-xs text-gold">{t('currencyNote')}</p>}
      </section>

      <section className="panel rounded-[32px] px-5 py-2">
        <h2 className="pt-3 font-display text-lg font-bold">{t('preferences')}</h2>
        <div className="divide-y divide-line">
          <div className="py-3.5">
            <div className="mb-2 text-sm text-muted">{t('theme')}</div>
            <Segmented
              label={t('theme')}
              value={settings.theme}
              onChange={(theme) => actions.updateSettings({ theme })}
              options={[
                { value: 'dark', label: t('dark') },
                { value: 'light', label: t('light') },
                { value: 'system', label: t('system') },
              ]}
            />
          </div>
          <div className="py-3.5">
            <div className="mb-2 text-sm text-muted">{t('language')}</div>
            <Segmented
              label={t('language')}
              value={settings.lang}
              onChange={(lang) => actions.updateSettings({ lang })}
              options={[
                { value: 'en', label: 'English' },
                { value: 'sl', label: 'Slovenščina' },
              ]}
            />
          </div>
          <Row>
            <span className="font-medium">{t('sound')}</span>
            <Toggle label={t('sound')} checked={settings.sound} onChange={(sound) => actions.updateSettings({ sound })} />
          </Row>
        </div>
      </section>

      <button onClick={() => setInviteOpen(true)} className="panel flex items-center gap-3 rounded-[32px] p-5 text-left">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-money/15 text-money">
          <Gift size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display font-bold">{t('inviteTitle')}</span>
          <span className="block text-sm text-muted">{t('inviteCardBody')}</span>
        </span>
        <ChevronRight size={18} className="text-muted" />
      </button>
      <InviteSheet open={inviteOpen} onClose={() => setInviteOpen(false)} />


      {!HOSTED && !install.installed && (install.canInstall || install.ios) && (
        <section className="panel flex items-center gap-4 rounded-[32px] p-5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-money/15 text-money">
            <Smartphone size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-display font-bold">{t('installApp')}</div>
            {install.ios && !install.canInstall && <div className="text-sm text-muted">{t('iosInstall')}</div>}
          </div>
          {install.canInstall && (
            <button onClick={() => void install.install()} className="btn-money rounded-full px-4 py-2 text-sm font-bold">
              {t('installApp')}
            </button>
          )}
        </section>
      )}

      <section className="panel rounded-[32px] px-5 py-2">
        <h2 className="pt-3 font-display text-lg font-bold">{t('data')}</h2>
        <p className="text-xs text-muted">{t('storageNote')}</p>
        <div className="divide-y divide-line">
          {HOSTED ? (
            <BackupBox />
          ) : (
            <>
          <button onClick={exportData} className="flex w-full items-center gap-3 py-3.5 text-left font-medium">
            <Download size={18} className="text-muted" /> {t('exportData')}
          </button>
          <button onClick={() => fileRef.current?.click()} className="flex w-full items-center gap-3 py-3.5 text-left font-medium">
            <Upload size={18} className="text-muted" /> {t('importData')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void importData(f);
              e.target.value = '';
            }}
          />
            </>
          )}
          {confirmReset ? (
            <div className="py-3.5">
              <p className="text-sm">{t('resetConfirm')}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={actions.reset} className="rounded-full bg-danger px-4 py-2 text-sm font-bold text-white">
                  {t('resetData')}
                </button>
                <button onClick={() => setConfirmReset(false)} className="rounded-full bg-surface-2 px-4 py-2 text-sm font-semibold">
                  {t('cancel')}
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => setConfirmReset(true)} className="flex w-full items-center gap-3 py-3.5 text-left font-medium text-danger">
              <Trash2 size={18} /> {t('resetData')}
            </button>
          )}
        </div>
      </section>

      <AppFooter />
    </div>
  );
}

/** Copy/paste backup for the hosted build, where file downloads are blocked. */
function BackupBox() {
  const { data, t, actions, pushToast } = useStore();
  const canSave = useCanSave();
  const json = JSON.stringify(data);
  const [text, setText] = useState(json);
  const ref = useRef<HTMLTextAreaElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setText(json);
      pushToast({ kind: 'info', text: t('copied') });
    } catch {
      setText(json);
      ref.current?.select();
      pushToast({ kind: 'info', text: t('copyFailed') });
    }
  };
  const restore = () => {
    try {
      const ok = text.trim() !== json && actions.importData(JSON.parse(text));
      pushToast({ kind: 'info', text: ok ? t('importOk') : t('importFail') });
    } catch {
      pushToast({ kind: 'info', text: t('importFail') });
    }
  };
  return (
    <div className="py-3.5">
      <label htmlFor="backup-text" className="text-sm font-medium">
        {t('backupBox')}
      </label>
      <p className="mt-0.5 text-xs text-muted">{t('backupBoxHint')}</p>
      <textarea
        id="backup-text"
        ref={ref}
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        className="mt-2 h-24 w-full resize-y rounded-2xl border border-line bg-surface-2 p-3 font-mono text-xs text-ink outline-none focus:border-money"
      />
      <div className="mt-2 flex gap-2">
        {canSave && (
          <button
            onClick={() => void saveFile(JSON.stringify(data, null, 2), backupName())}
            className="flex items-center gap-2 rounded-full bg-surface-2 px-4 py-2 text-sm font-semibold"
          >
            <Download size={16} /> .json
          </button>
        )}
        <button onClick={() => void copy()} className="flex items-center gap-2 rounded-full bg-surface-2 px-4 py-2 text-sm font-semibold">
          {t('copy')}
        </button>
        <button onClick={restore} className="flex items-center gap-2 rounded-full bg-surface-2 px-4 py-2 text-sm font-semibold">
          <Upload size={16} /> {t('importText')}
        </button>
      </div>
    </div>
  );
}
