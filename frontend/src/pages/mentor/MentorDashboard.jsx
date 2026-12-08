import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { EmptyState } from '../../components/EmptyState';
import { BackLink } from '../../components/PageLayout';
import { ArrowRight, BookOpen, CalendarDays, Users } from 'lucide-react';
import { requireArrayResponse, unwrapArrayResponse } from '../../utils/arrayResponse';

const dateLabel = (value) => value ? new Date(value).toLocaleDateString() : '—';

export function MentorDashboard() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const cohortId = params.get('cohortId');
  const { data: cohortResponse = [], isLoading: cohortsLoading } = useQuery({
    queryKey: ['mentorCohorts'], queryFn: async () => requireArrayResponse((await api.get('/mentor/cohorts')).data, 'cohorts'),
  });
  const cohorts = unwrapArrayResponse(cohortResponse, 'cohorts') || [];
  const requestedCohort = cohorts.find((cohort) => cohort.id === cohortId);
  const selectedCohort = requestedCohort?.accessActive !== false ? requestedCohort : null;
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['mentorDashboard', cohortId],
    queryFn: async () => (await api.get('/mentor/dashboard', { params: { cohort_id: cohortId } })).data,
    enabled: !!cohortId && !!selectedCohort,
  });

  if (!cohortId) return <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
    <header className="app-page-header"><div><p className="app-page-eyebrow">Mentor workspace</p><h1 className="app-page-title">My Cohorts</h1><p className="app-page-description">{user?.name || 'Mentor'} · Select a cohort to open its trainees, plan, batches, and sessions.</p></div></header>
    {cohortsLoading ? <p className="py-10 text-center text-sm text-slate-500">Loading cohorts…</p> : cohorts.length ? <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Cohort</th><th className="px-4 py-3">Timeline</th><th className="px-4 py-3">Access</th><th className="px-4 py-3">Trainees</th><th className="px-4 py-3">Batches</th><th className="px-4 py-3" /></tr></thead><tbody className="divide-y divide-slate-100">{cohorts.map((cohort) => { const accessDeactivated = cohort.accessActive === false; return <tr key={cohort.id} className="hover:bg-slate-50"><td className="px-4 py-3"><span className="font-semibold text-slate-900">{cohort.name}</span></td><td className="px-4 py-3 text-slate-600">{dateLabel(cohort.startDate)} – {dateLabel(cohort.endDate)}</td><td className="px-4 py-3"><span className={`font-semibold ${accessDeactivated ? 'text-rose-700' : cohort.status === 'active' ? 'text-emerald-700' : 'text-slate-500'}`}>{accessDeactivated ? 'Access deactivated' : cohort.status}</span></td><td className="px-4 py-3">{cohort.traineeCount}</td><td className="px-4 py-3">{cohort.batchCount}</td><td className="px-4 py-3 text-right">{accessDeactivated ? <span className="text-xs text-rose-700">Unavailable</span> : <Link to={`/mentor/dashboard?cohortId=${cohort.id}`} className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:text-indigo-900">Open workspace <ArrowRight className="h-4 w-4" /></Link>}</td></tr>; })}</tbody></table></div> : <EmptyState icon={Users} title="No cohorts assigned" description="Cohorts assigned to your mentor account will appear here." />}
  </main>;

  if (!selectedCohort) return <main className="mx-auto max-w-7xl px-4 py-8"><EmptyState icon={Users} title={requestedCohort?.accessActive === false ? 'Cohort access deactivated' : 'Cohort is unavailable'} description={requestedCohort?.accessActive === false ? 'Your access to this cohort has been deactivated by the administrator. You can continue with your other active cohorts.' : 'This cohort is no longer assigned to your account.'} action={<Link to="/mentor/dashboard" className="font-semibold text-emerald-700">Back to My Cohorts</Link>} /></main>;

  const trainees = dashboardData?.trainees || [];
  const activeCount = dashboardData?.activeTrainees ?? 0;
  const droppedCount = dashboardData?.droppedOutTrainees ?? 0;
  const averageProgress = dashboardData?.avgProgress ?? 0;
  const cohortQuery = `?cohortId=${selectedCohort.id}`;

  return <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
    <BackLink to="/mentor/dashboard">Back to My Cohorts</BackLink>
    <header className="app-page-header"><div><p className="app-page-eyebrow">{selectedCohort.status}</p><h1 className="app-page-title">{selectedCohort.name}</h1><p className="app-page-description">{dateLabel(selectedCohort.startDate)} – {dateLabel(selectedCohort.endDate)}</p></div><nav aria-label="Cohort workspace" className="flex flex-wrap gap-2 text-sm">{[['Overview','/mentor/dashboard'],['Assignments','/mentor/assignments'],['Training Plan','/mentor/plan'],['Batches','/mentor/batches'],['Sessions','/mentor/sessions']].map(([label,path]) => <Link key={path} to={`${path}${cohortQuery}`} aria-current={path === '/mentor/dashboard' ? 'page' : undefined} className={`rounded-lg border px-3 py-2 font-semibold ${label === 'Overview' ? 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}>{label}</Link>)}</nav></header>
    <div className="flex flex-wrap gap-6 border-b border-slate-100 py-3 text-sm"><span><b className="text-slate-900">{activeCount}</b> active trainees</span><span><b className="text-rose-700">{droppedCount}</b> dropped out</span><span><b className="text-slate-900">{averageProgress}%</b> average progress</span><span><b className="text-slate-900">{trainees.reduce((sum, t) => sum + (t.feedbackCount || 0), 0)}</b> feedback reviews</span></div>
    <section><div className="flex items-center justify-between border-b border-slate-200 py-3"><h2 className="text-sm font-bold uppercase tracking-wide text-slate-600">Trainees</h2><span className="text-xs text-slate-500">{trainees.length} records</span></div>
      {isLoading ? <p className="py-8 text-center text-sm text-slate-500">Loading trainees…</p> : trainees.length ? <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Trainee</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Progress</th><th className="px-4 py-3">Feedback</th><th className="px-4 py-3">Status</th><th className="px-4 py-3" /></tr></thead><tbody className="divide-y divide-slate-100">{trainees.map((trainee) => <tr key={trainee.traineeId} className="hover:bg-slate-50"><td className="px-4 py-3"><Link to={`/mentor/trainees/${trainee.traineeId}${cohortQuery}`} className="font-semibold text-slate-900 hover:text-emerald-700">{trainee.name}</Link><div className="text-xs text-slate-500">{trainee.employeeId || '—'} · {trainee.email}</div></td><td className="px-4 py-3">{trainee.location || 'Not provided'}<div className="text-xs text-slate-400">{trainee.timezone || '—'}</div></td><td className="px-4 py-3">{trainee.percentComplete}%</td><td className="px-4 py-3">{trainee.feedbackCount || 0} / {trainee.totalWeeks || 4}</td><td className={`px-4 py-3 font-semibold ${trainee.status === 'dropped_out' ? 'text-rose-700' : 'text-emerald-700'}`}>{trainee.status === 'dropped_out' ? 'Dropped out' : 'Active'}</td><td className="px-4 py-3 text-right"><Link to={`/mentor/trainees/${trainee.traineeId}${cohortQuery}`} className="font-semibold text-indigo-700">Open →</Link></td></tr>)}</tbody></table></div> : <EmptyState icon={BookOpen} title="No trainees in this cohort" description="Trainees assigned to you within this cohort will appear here." />}
    </section>
  </main>;
}
