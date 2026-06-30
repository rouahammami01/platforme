import { supabase } from './supabase';
import type { Database } from './supabase';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Subject = Database['public']['Tables']['subjects']['Row'];
type SoutenanceSession = Database['public']['Tables']['soutenance_sessions']['Row'];
type Notification = Database['public']['Tables']['notifications']['Row'];
type Grade = Database['public']['Tables']['grades']['Row'];
type Report = Database['public']['Tables']['reports']['Row'];

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signUp(email: string, password: string, profileData: Omit<Profile, 'id' | 'created_at'>) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  if (!data.user) throw new Error('Échec de la création du compte');

  const { error: profileError } = await supabase.from('profiles').insert({
    id: data.user.id,
    ...profileData,
  });
  if (profileError) throw profileError;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertProfile(profile: Database['public']['Tables']['profiles']['Insert']) {
  const { data, error } = await supabase
    .from('profiles')
    .upsert(profile)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getAllProfiles(role?: string): Promise<Profile[]> {
  let query = supabase.from('profiles').select('*').order('name');
  if (role) query = query.eq('role', role);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

// ─── Subjects ────────────────────────────────────────────────────────────────

export async function getSubjects(): Promise<Subject[]> {
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createSubject(subject: Omit<Subject, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('subjects')
    .insert(subject)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateSubject(id: string, updates: Partial<Subject>) {
  const { data, error } = await supabase
    .from('subjects')
    .update(updates)
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function deleteSubject(id: string) {
  const { error } = await supabase.from('subjects').delete().eq('id', id);
  if (error) throw error;
}

// ─── Soutenances ─────────────────────────────────────────────────────────────

export async function getSoutenances(): Promise<SoutenanceSession[]> {
  const { data, error } = await supabase
    .from('soutenance_sessions')
    .select('*')
    .order('date', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createSoutenance(session: Omit<SoutenanceSession, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('soutenance_sessions')
    .insert(session)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateSoutenanceStatus(id: string, status: SoutenanceSession['status']) {
  const { data, error } = await supabase
    .from('soutenance_sessions')
    .update({ status })
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function getNotifications(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function markNotificationRead(id: string) {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', id);
  if (error) throw error;
}

export async function markAllNotificationsRead(userId: string) {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', userId)
    .eq('read', false);
  if (error) throw error;
}

export async function deleteNotification(id: string) {
  const { error } = await supabase.from('notifications').delete().eq('id', id);
  if (error) throw error;
}

export async function createNotification(notif: Omit<Notification, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('notifications')
    .insert(notif)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── Reports ─────────────────────────────────────────────────────────────────

export async function getReports(studentId?: string): Promise<Report[]> {
  let query = supabase
    .from('reports')
    .select('*')
    .order('submitted_at', { ascending: false });
  if (studentId) query = query.eq('student_id', studentId);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function submitReport(report: Omit<Report, 'id' | 'submitted_at'>) {
  const { data, error } = await supabase
    .from('reports')
    .insert(report)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function evaluateReport(id: string, note: number, comment: string, status: Report['status']) {
  const { data, error } = await supabase
    .from('reports')
    .update({ note, comment, status })
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── Grades ──────────────────────────────────────────────────────────────────

export async function getGrades(studentId: string): Promise<Grade[]> {
  const { data, error } = await supabase
    .from('grades')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function addGrade(grade: Omit<Grade, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('grades')
    .insert(grade)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── Student-Subject assignments ─────────────────────────────────────────────

export async function applyToSubject(studentId: string, subjectId: string) {
  const { data, error } = await supabase
    .from('student_subjects')
    .insert({ student_id: studentId, subject_id: subjectId, status: 'pending' })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateApplicationStatus(id: string, status: 'accepted' | 'rejected') {
  const { data, error } = await supabase
    .from('student_subjects')
    .update({ status })
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getStudentAssignment(studentId: string) {
  const { data, error } = await supabase
    .from('student_subjects')
    .select('*, subjects(*)')
    .eq('student_id', studentId)
    .eq('status', 'accepted')
    .maybeSingle();
  if (error) throw error;
  return data;
}
