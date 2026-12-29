// AMANA — Action Center.
// "'What do we do next?' — scenario checklists with assignees and
// progress. Guidance, not a substitute for legal or financial advice."
// Scenario tabs default Hospitalisation. Progress card "Progress —
// {done}/{total} done" + % bar. Task cards: numbered title (struck
// through when done), detail, status chip, Due chip, assignee avatar +
// select, "Start" (todo→doing), round check toggles done↔todo, delete.
// "+ Add task" modal. Empty scenario → "Create template checklist".
// Add / delete / template-load are Demo-only until the contract gains
// endpoints — in Live mode the controls are hidden, so no enabled
// control can end in the Demo-only error.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { Avatar, EmptyState, Modal, Spinner } from '../components/bits';
import type { Checklist, FamilyMember, ScenarioId, TaskStatus } from '../lib/types';

const SCENARIOS: ScenarioId[] = ['UNAVAILABLE', 'HOSPITAL', 'DEATH'];

export default function ActionCenter() {
  const { api, lang, params, toast, mode } = useApp();
  // Add / delete / template-load have no Live backend endpoint yet, so
  // their controls only render in Demo mode.
  const isDemo = mode === 'demo';
  const [scenarios, setScenarios] = useState<Awaited<ReturnType<typeof api.listScenarios>>>([]);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [active, setActive] = useState<ScenarioId>((params.scenarioId as ScenarioId) ?? 'HOSPITAL');
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newAssignee, setNewAssignee] = useState('');
  const [newDue, setNewDue] = useState('');

  useEffect(() => {
    Promise.all([api.listScenarios(), api.listFamily()])
      .then(([s, m]) => {
        setScenarios(s);
        setMembers(m);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .getChecklist(active)
      .then((c) => alive && setChecklist(c))
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, active]);

  const update = async (taskId: string, patch: { status?: TaskStatus; assigneeId?: string }) => {
    try {
      const updated = await api.updateTask(active, taskId, patch);
      setChecklist(updated);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Update failed.', 'error');
    }
  };

  const addTask = async () => {
    if (!newTitle.trim()) {
      toast(lang === 'bn' ? 'কাজের নাম দিন।' : 'Give the task a title.', 'error');
      return;
    }
    try {
      const updated = await api.createTask(active, {
        titleEn: newTitle.trim(),
        titleBn: newTitle.trim(),
        detailEn: newDetail.trim(),
        detailBn: newDetail.trim(),
        assigneeId: newAssignee || undefined,
        dueDate: newDue || undefined,
      });
      setChecklist(updated);
      setShowAdd(false);
      setNewTitle('');
      setNewDetail('');
      setNewAssignee('');
      setNewDue('');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Add failed.', 'error');
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!window.confirm(lang === 'bn' ? 'কাজটি মুছে ফেলবেন?' : 'Delete this task?')) return;
    try {
      const updated = await api.deleteTask(active, taskId);
      setChecklist(updated);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Delete failed.', 'error');
    }
  };

  const loadTemplate = async () => {
    try {
      const updated = await api.loadScenarioTemplate(active);
      setChecklist(updated);
      toast(lang === 'bn' ? 'চেকলিস্ট তৈরি হয়েছে।' : 'Template checklist created.');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Failed.', 'error');
    }
  };

  const statusChip = (s: TaskStatus) =>
    s === 'DONE'
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
      : s === 'DOING'
        ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300'
        : 'bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-200';

  const statusLabel = (s: TaskStatus) =>
    s === 'DONE'
      ? lang === 'bn'
        ? 'সম্পন্ন'
        : 'Done'
      : s === 'DOING'
        ? lang === 'bn'
          ? 'চলছে'
          : 'In progress'
        : lang === 'bn'
          ? 'করতে হবে'
          : 'To do';

  const doneCount = checklist?.tasks.filter((t) => t.status === 'DONE').length ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t(lang, 'actionCenter')}</h1>
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? '“এরপর কী করব?” — দায়িত্বপ্রাপ্ত ও অগ্রগতিসহ পরিস্থিতির চেকলিস্ট। এটা নির্দেশনা, আইনি বা আর্থিক পরামর্শের বিকল্প নয়।'
              : '“What do we do next?” — scenario checklists with assignees and progress. Guidance, not a substitute for legal or financial advice.'}
          </p>
        </div>
        {isDemo && (
          <button type="button" onClick={() => setShowAdd(true)} className="btn-primary">
            + {lang === 'bn' ? 'কাজ যোগ করুন' : 'Add task'}
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((id) => {
          const s = scenarios.find((x) => x.id === id);
          if (!s) return null;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActive(id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                active === id
                  ? 'bg-[#2457d6] text-white dark:bg-[#60a5fa] dark:text-[#0b1120]'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200'
              }`}
            >
              {lang === 'bn' ? s.titleBn : s.titleEn}
            </button>
          );
        })}
      </div>

      {loading || !checklist ? (
        <Spinner />
      ) : checklist.tasks.length === 0 ? (
        <EmptyState>
          {lang === 'bn'
            ? 'এই পরিস্থিতির চেকলিস্ট এখনো তৈরি হয়নি।'
            : 'This scenario checklist has not been created yet.'}
          <br />
          {isDemo && (
            <button type="button" onClick={() => void loadTemplate()} className="btn-primary mt-3">
              {lang === 'bn' ? 'টেমপ্লেট চেকলিস্ট তৈরি করুন' : 'Create template checklist'}
            </button>
          )}
        </EmptyState>
      ) : (
        <div className="space-y-4">
          <div className="card p-4">
            <p className="text-sm font-semibold">
              {lang === 'bn'
                ? `অগ্রগতি — ${doneCount}/${checklist.tasks.length}টি সম্পন্ন`
                : `Progress — ${doneCount}/${checklist.tasks.length} done`}
            </p>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-[#2457d6] dark:bg-[#60a5fa]"
                  style={{ width: `${checklist.progress}%` }}
                />
              </div>
              <span className="text-sm font-semibold">{checklist.progress}%</span>
            </div>
          </div>

          <ol className="space-y-3">
            {checklist.tasks.map((task, i) => (
              <li
                key={task.id}
                className={`card flex items-start gap-3 p-4 ${
                  task.status === 'DONE' ? 'opacity-80' : ''
                }`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#dfe9ff] text-sm font-bold text-[#2457d6] dark:bg-[#1b3268] dark:text-[#93c5fd]">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-medium ${task.status === 'DONE' ? 'text-[#52627a] line-through dark:text-[#a8b3c7]' : ''}`}>
                    {lang === 'bn' ? task.titleBn : task.titleEn}
                  </p>
                  <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">
                    {lang === 'bn' ? task.detailBn : task.detailEn}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={`chip ${statusChip(task.status)}`}>{statusLabel(task.status)}</span>
                    {task.dueDate && (
                      <span className="chip bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-200">
                        {lang === 'bn' ? 'শেষ: ' : 'Due '}
                        {task.dueDate}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      {task.assigneeName && <Avatar name={task.assigneeName} size={22} />}
                      <select
                        className="rounded-full border border-[#d7deea] bg-white px-2 py-1 text-xs dark:border-slate-600 dark:bg-[#121c31]"
                        value={task.assigneeId ?? ''}
                        onChange={(e) => void update(task.id, { assigneeId: e.target.value || undefined })}
                        aria-label="Assignee"
                      >
                        <option value="">{lang === 'bn' ? 'দায়িত্ব নেই' : 'Unassigned'}</option>
                        {members
                          .filter((m) => m.status === 'ACTIVE')
                          .map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                      </select>
                    </span>
                  </div>
                </div>
                <span className="flex shrink-0 flex-col items-end gap-2">
                  {task.status === 'TODO' && (
                    <button
                      type="button"
                      onClick={() => void update(task.id, { status: 'DOING' })}
                      className="btn-ghost !px-3 !py-1 text-xs"
                    >
                      {lang === 'bn' ? 'শুরু করুন' : 'Start'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      void update(task.id, { status: task.status === 'DONE' ? 'TODO' : 'DONE' })
                    }
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-sm ${
                      task.status === 'DONE'
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                    aria-label={task.status === 'DONE' ? 'Mark as not done' : 'Mark as done'}
                  >
                    {task.status === 'DONE' ? '✓' : ''}
                  </button>
                  {isDemo && (
                    <button
                      type="button"
                      onClick={() => void deleteTask(task.id)}
                      className="text-xs text-red-600 hover:underline dark:text-red-400"
                      aria-label="Delete task"
                    >
                      {t(lang, 'delete')}
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {showAdd && (
        <Modal title={lang === 'bn' ? 'কাজ যোগ করুন' : 'Add task'} onClose={() => setShowAdd(false)}>
          <div className="space-y-4">
            <div>
              <label className="label">{lang === 'bn' ? 'কাজ' : 'Task'}</label>
              <input className="input" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
            </div>
            <div>
              <label className="label">{lang === 'bn' ? 'বিস্তারিত' : 'Detail'}</label>
              <textarea className="input min-h-16" value={newDetail} onChange={(e) => setNewDetail(e.target.value)} />
            </div>
            <div>
              <label className="label">{lang === 'bn' ? 'দায়িত্বপ্রাপ্ত' : 'Assignee'}</label>
              <select className="input" value={newAssignee} onChange={(e) => setNewAssignee(e.target.value)}>
                <option value="">{lang === 'bn' ? 'দায়িত্ব নেই' : 'Unassigned'}</option>
                {members
                  .filter((m) => m.status === 'ACTIVE')
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.relationship})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="label">{lang === 'bn' ? 'শেষ তারিখ' : 'Due date'}</label>
              <input type="date" className="input" value={newDue} onChange={(e) => setNewDue(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => void addTask()} className="btn-primary flex-1">
                {lang === 'bn' ? 'যোগ করুন' : 'Add task'}
              </button>
              <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost">
                {t(lang, 'cancel')}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

