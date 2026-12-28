// AMANA — upload evidence modal (shared by Record detail and Vault).
// Evidence title, file (optional), expiry/renewal date (optional),
// classification suggestion chip guessed from the file name — the user
// confirms, nothing is auto-filed. An uploaded file is never labelled
// "legally verified".

import { useRef, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { Modal } from './bits';

function guessCategory(filename: string): string | null {
  const f = filename.toLowerCase();
  if (/deed|khatian|mutation|land|plot|dag/.test(f)) return 'Land & Property';
  if (/policy|bima|insurance|premium/.test(f)) return 'Insurance';
  if (/nid|passport|certificate/.test(f)) return 'Identity & Legal';
  if (/bank|statement|dps|account/.test(f)) return 'Financial References';
  if (/loan|emi|sanction/.test(f)) return 'Debts & Loans';
  if (/contact/.test(f)) return 'Important Contacts';
  return null;
}

export default function UploadEvidenceModal({
  recordId,
  recordTitle,
  onClose,
  onUploaded,
}: {
  recordId: string;
  recordTitle: string;
  onClose: () => void;
  onUploaded: () => void;
}) {
  const { lang, api, toast } = useApp();
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [expiryDate, setExpiryDate] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const suggestion = file ? guessCategory(file.name) : null;

  const upload = async () => {
    if (!title.trim() && !file) {
      toast(lang === 'bn' ? 'শিরোনাম বা ফাইল দিন।' : 'Give an evidence title or a file.', 'error');
      return;
    }
    const f =
      file ??
      new File([title.trim()], `${title.trim() || 'evidence'}.pdf`, { type: 'application/pdf' });
    setUploading(true);
    try {
      await api.uploadDocument(recordId, f, {
        title: title.trim() || undefined,
        filename: f.name,
        mimeType: f.type || 'application/octet-stream',
        sizeBytes: f.size,
        expiryDate: expiryDate || undefined,
      });
      toast(lang === 'bn' ? 'প্রমাণ আপলোড হয়েছে।' : 'Evidence uploaded.');
      onUploaded();
      onClose();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal title={lang === 'bn' ? 'প্রমাণ আপলোড করুন' : 'Upload evidence'} onClose={onClose}>
      <p className="mb-4 text-sm text-[#52627a] dark:text-[#a8b3c7]">
        {lang === 'bn' ? 'রেকর্ড: ' : 'Record: '}
        <span className="font-semibold text-[#172033] dark:text-[#f1f5f9]">{recordTitle}</span>
      </p>
      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="ev-title">
            {lang === 'bn' ? 'প্রমাণের শিরোনাম' : 'Evidence title'}
          </label>
          <input
            id="ev-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={lang === 'bn' ? 'যেমন: দলিলের স্ক্যান কপি' : 'e.g. Registered deed scan'}
          />
        </div>
        <div>
          <span className="label">{lang === 'bn' ? 'ফাইল (ঐচ্ছিক)' : 'File (optional)'}</span>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                if (!title.trim()) setTitle(f.name.replace(/\.[^.]+$/, ''));
              }
              e.target.value = '';
            }}
          />
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-ghost w-full">
            {file ? file.name : lang === 'bn' ? 'ফাইল বাছুন' : 'Choose a file'}
          </button>
          {suggestion && (
            <p className="mt-2">
              <span className="chip bg-[#dfe9ff] text-[#2457d6] dark:bg-[#1b3268] dark:text-[#93c5fd]">
                {lang === 'bn'
                  ? `শ্রেণিবিন্যাসের পরামর্শ: ${suggestion} — ফাইলের নাম থেকে অনুমান; আপনিই নিশ্চিত করবেন, কিছুই নিজে থেকে সাজানো হয় না।`
                  : `Classification suggestion: ${suggestion} — guessed from the file name; you confirm, nothing is auto-filed.`}
              </span>
            </p>
          )}
        </div>
        <div>
          <label className="label" htmlFor="ev-expiry">
            {lang === 'bn' ? 'মেয়াদ / নবায়ন তারিখ (ঐচ্ছিক)' : 'Expiry / renewal date (optional)'}
          </label>
          <input
            id="ev-expiry"
            type="date"
            className="input"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
        </div>
        <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">
          {lang === 'bn'
            ? 'আপলোড করা ফাইলকে কখনো “আইনত যাচাইকৃত” বলা হয় না।'
            : 'An uploaded file is never labelled “legally verified”.'}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => void upload()} disabled={uploading} className="btn-primary flex-1">
            {uploading ? t(lang, 'loading') : t(lang, 'upload')}
          </button>
          <button type="button" onClick={onClose} className="btn-ghost">
            {t(lang, 'cancel')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
