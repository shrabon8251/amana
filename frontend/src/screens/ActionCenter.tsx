// AMANA — Action Center (F8, UC-08, UC-15).
// Scenario checklists: owner unavailable / hospitalisation / death.
// Each task has an assignee, a status and notes. Completing a task
// updates progress for everyone.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { Checklist, ScenarioId, TaskStatus } from '../lib/types';

const SCENARIOS: ScenarioId[] = ['UNAVAILABLE', 'HOSPITAL', 'DEATH'];

export default function ActionCenter() {
  const { api, lang, params, toast } = useApp();
  const [scenarios, setScenarios] = useState<Awaited<ReturnType<typeof api.listScenarios>>>([]);
  const [active, setActive] = useState<ScenarioId>(
    (params.scenarioId as ScenarioId) ?? 'UNAVAILABLE',
  );
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .listScenarios()
      .then(setScenarios)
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

  const cycleStatus = async (taskId: string, current: TaskStatus) => {
    const next: TaskStatus = current === 'TODO' ? 'DOING' : current === 'DOING' ? 'DONE' : 'TODO';
    try {
      const updated = await api.updateTask(active, taskId, { status: next });
      setChecklist(updated);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Update failed.', 'error');
    }
  };

  const statusChip = (s: TaskStatus) =>
    s === 'DONE'
      ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200'
      : s === 'DOING'
        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200'
        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t(lang, 'actionCenter')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'মালিক অনুপস্থিত থাকলে এরপর কী করবেন — ধাপে ধাপে। এই তালিকা আইনি বা আর্থিক পরামর্শের বিকল্প নয়।'
            : 'What to do next when the owner is unavailable — step by step. This checklist does not replace professional legal or financial advice.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((id) => {
          const s = scenarios.find((x) => x.id === id);
          if (!s) return null;
          return (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                active === id
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {lang === 'bn' ? s.titleBn : s.titleEn}
            </button>
          );
        })}
      </div>

      {loading || !checklist ? (
        <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>
      ) : (
        <div className="card p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? checklist.scenario.descriptionBn : checklist.scenario.descriptionEn}
          </p>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${checklist.progress}%` }} />
            </div>
            <span className="text-sm font-semibold">{checklist.progress}%</span>
          </div>
          <ul className="mt-4 space-y-3">
            {checklist.tasks.map((task) => (
              <li
                key={task.id}
                className={`flex items-start gap-3 rounded-xl border p-4 ${
                  task.status === 'DONE'
                    ? 'border-green-200 bg-green-50/60 dark:border-green-900 dark:bg-green-950/30'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <button
                  onClick={() => void cycleStatus(task.id, task.status)}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-sm ${
                    task.status === 'DONE'
                      ? 'border-green-600 bg-green-600 text-white'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                  aria-label="Toggle task status"
                >
                  {task.status === 'DONE' ? '✓' : ''}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-medium ${task.status === 'DONE' ? 'text-slate-500 line-through' : 'text-slate-900 dark:text-white'}`}>
                    {lang === 'bn' ? task.titleBn : task.titleEn}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'bn' ? task.detailBn : task.detailEn}
                  </p>
                  {task.assigneeName && (
                    <p className="mt-1 text-xs text-slate-500">
                      👤 {task.assigneeName}
                      {task.dueDate ? ` · due ${task.dueDate}` : ''}
                    </p>
                  )}
                </div>
                <span className={`chip shrink-0 ${statusChip(task.status)}`}>{task.status}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-slate-500">
            {lang === 'bn'
              ? 'কোনো ধাপে আটকে গেলে সংশ্লিষ্ট রেকর্ডটি খুলুন — অনুমতি না থাকলে অ্যাক্সেস চাইতে পারেন।'
              : 'Stuck on a step? Open the related record — or request access if you do not have it.'}
          </p>
        </div>
      )}
    </div>
  );
}
