/*
# Plateforme PFE/PFA — Schéma de base de données

## Description
Création de la base de données complète pour la plateforme de gestion des Projets de Fin d'Études (PFE)
et Projets de Fin d'Année (PFA) de l'Institut Supérieur d'Informatique du Kef (ISI Kef).

## Nouvelles tables

### 1. profiles
Extension de auth.users avec les informations de profil :
- `id` (uuid) — clé primaire liée à auth.users
- `name` (text) — nom complet de l'utilisateur
- `email` (text) — adresse email
- `role` (text) — rôle : 'student', 'teacher', ou 'admin'
- `department` (text) — département/filière
- `year` (text) — niveau d'études (pour les étudiants)
- `avatar_url` (text) — URL de l'avatar
- `created_at` (timestamptz)

### 2. subjects
Sujets PFE/PFA proposés par les enseignants :
- `id` (uuid) — clé primaire
- `title` (text) — titre du sujet
- `description` (text) — description détaillée
- `technologies` (text[]) — technologies utilisées
- `supervisor_id` (uuid) — référence au profil de l'encadrant
- `supervisor_name` (text) — nom de l'encadrant (dénormalisé)
- `status` (text) — 'available', 'taken', 'pending', 'completed'
- `type` (text) — 'PFE' ou 'PFA'
- `department` (text) — département concerné
- `created_at` (timestamptz)

### 3. student_subjects
Candidatures et affectations étudiants-sujets :
- `id` (uuid) — clé primaire
- `student_id` (uuid) — référence à l'étudiant
- `subject_id` (uuid) — référence au sujet
- `status` (text) — 'pending', 'accepted', 'rejected'
- `applied_at` (timestamptz)

### 4. reports
Soumissions de rapports par les étudiants :
- `id` (uuid) — clé primaire
- `student_id` (uuid) — référence à l'étudiant
- `subject_id` (uuid) — référence au sujet
- `type` (text) — 'preliminary', 'midterm', 'final'
- `filename` (text) — nom du fichier
- `size_bytes` (bigint) — taille du fichier
- `status` (text) — 'pending', 'reviewed', 'accepted', 'rejected'
- `note` (numeric) — note obtenue /20
- `comment` (text) — commentaire de l'encadrant
- `submitted_at` (timestamptz)

### 5. soutenance_sessions
Sessions de soutenance planifiées :
- `id` (uuid) — clé primaire
- `student_id` (uuid) — étudiant soutenant
- `subject_id` (uuid) — sujet du projet
- `supervisor_id` (uuid) — encadrant
- `student_name` (text) — nom de l'étudiant (dénormalisé)
- `subject_title` (text) — titre du sujet (dénormalisé)
- `supervisor_name` (text) — nom de l'encadrant (dénormalisé)
- `date` (date) — date de soutenance
- `time` (time) — heure de soutenance
- `room` (text) — salle
- `jury_names` (text[]) — membres du jury
- `status` (text) — 'scheduled', 'completed', 'cancelled'
- `created_at` (timestamptz)

### 6. notifications
Notifications destinées aux utilisateurs :
- `id` (uuid) — clé primaire
- `user_id` (uuid) — destinataire
- `type` (text) — 'success', 'warning', 'info', 'error'
- `title` (text) — titre de la notification
- `message` (text) — contenu
- `read` (boolean) — lu ou non
- `created_at` (timestamptz)

### 7. grades
Notes et évaluations par phase de projet :
- `id` (uuid) — clé primaire
- `student_id` (uuid) — étudiant évalué
- `evaluator_id` (uuid) — évaluateur
- `evaluator_name` (text) — nom de l'évaluateur (dénormalisé)
- `phase` (text) — 'preliminary', 'midterm', 'final', 'defense'
- `note` (numeric) — note /20
- `max_note` (numeric) — note maximale (défaut 20)
- `comments` (text[]) — commentaires
- `created_at` (timestamptz)

## Sécurité (RLS)
- Toutes les tables ont RLS activé.
- Les utilisateurs authentifiés peuvent lire la plupart des données institutionnelles.
- Les écritures sont restreintes par rôle (via sous-requête sur la table profiles).
- Les notifications sont privées (lecture/mise à jour/suppression par le destinataire uniquement).
- Les grades sont visibles par l'étudiant concerné et les enseignants/admins.

## Notes importantes
1. Cette base de données supporte l'authentification Supabase (email/password).
2. Les profils sont créés automatiquement lors de la première connexion.
3. La table `profiles` est liée à `auth.users` via ON DELETE CASCADE.
4. Les colonnes dénormalisées (ex: supervisor_name) améliorent les performances en évitant les JOINs.
*/

-- ================================================
-- PROFILES
-- ================================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')),
  department text DEFAULT '',
  year text DEFAULT '',
  avatar_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_all_profiles" ON profiles;
CREATE POLICY "select_all_profiles" ON profiles FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
TO authenticated WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
TO authenticated USING (id = auth.uid());

-- ================================================
-- SUBJECTS
-- ================================================
CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  technologies text[] DEFAULT '{}',
  supervisor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  supervisor_name text DEFAULT '',
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'taken', 'pending', 'completed')),
  type text NOT NULL DEFAULT 'PFE' CHECK (type IN ('PFE', 'PFA')),
  department text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subjects_status ON subjects(status);
CREATE INDEX IF NOT EXISTS idx_subjects_type ON subjects(type);
CREATE INDEX IF NOT EXISTS idx_subjects_supervisor_id ON subjects(supervisor_id);

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_all_subjects" ON subjects;
CREATE POLICY "select_all_subjects" ON subjects FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_subjects_teacher_admin" ON subjects;
CREATE POLICY "insert_subjects_teacher_admin" ON subjects FOR INSERT
TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
);

DROP POLICY IF EXISTS "update_subjects_teacher_admin" ON subjects;
CREATE POLICY "update_subjects_teacher_admin" ON subjects FOR UPDATE
TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
) WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
);

DROP POLICY IF EXISTS "delete_subjects_admin" ON subjects;
CREATE POLICY "delete_subjects_admin" ON subjects FOR DELETE
TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ================================================
-- STUDENT_SUBJECTS
-- ================================================
CREATE TABLE IF NOT EXISTS student_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  applied_at timestamptz DEFAULT now(),
  UNIQUE(student_id, subject_id)
);

CREATE INDEX IF NOT EXISTS idx_student_subjects_student ON student_subjects(student_id);
CREATE INDEX IF NOT EXISTS idx_student_subjects_subject ON student_subjects(subject_id);

ALTER TABLE student_subjects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_student_subjects" ON student_subjects;
CREATE POLICY "select_student_subjects" ON student_subjects FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_student_subjects" ON student_subjects;
CREATE POLICY "insert_student_subjects" ON student_subjects FOR INSERT
TO authenticated WITH CHECK (
  student_id = auth.uid() OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "update_student_subjects" ON student_subjects;
CREATE POLICY "update_student_subjects" ON student_subjects FOR UPDATE
TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
) WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
);

DROP POLICY IF EXISTS "delete_student_subjects" ON student_subjects;
CREATE POLICY "delete_student_subjects" ON student_subjects FOR DELETE
TO authenticated USING (
  student_id = auth.uid() OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ================================================
-- REPORTS
-- ================================================
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  student_name text DEFAULT '',
  type text NOT NULL CHECK (type IN ('preliminary', 'midterm', 'final')),
  filename text NOT NULL,
  size_bytes bigint DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'accepted', 'rejected')),
  note numeric(4,2),
  comment text DEFAULT '',
  submitted_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reports_student_id ON reports(student_id);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_reports" ON reports;
CREATE POLICY "select_reports" ON reports FOR SELECT
TO authenticated USING (
  student_id = auth.uid() OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
);

DROP POLICY IF EXISTS "insert_reports" ON reports;
CREATE POLICY "insert_reports" ON reports FOR INSERT
TO authenticated WITH CHECK (
  student_id = auth.uid()
);

DROP POLICY IF EXISTS "update_reports_teacher_admin" ON reports;
CREATE POLICY "update_reports_teacher_admin" ON reports FOR UPDATE
TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
) WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
);

DROP POLICY IF EXISTS "delete_reports" ON reports;
CREATE POLICY "delete_reports" ON reports FOR DELETE
TO authenticated USING (
  student_id = auth.uid() OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ================================================
-- SOUTENANCE_SESSIONS
-- ================================================
CREATE TABLE IF NOT EXISTS soutenance_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  supervisor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  student_name text NOT NULL DEFAULT '',
  subject_title text NOT NULL DEFAULT '',
  supervisor_name text NOT NULL DEFAULT '',
  date date NOT NULL,
  time time NOT NULL,
  room text NOT NULL DEFAULT '',
  jury_names text[] DEFAULT '{}',
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_soutenance_date ON soutenance_sessions(date);

ALTER TABLE soutenance_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_all_soutenances" ON soutenance_sessions;
CREATE POLICY "select_all_soutenances" ON soutenance_sessions FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_soutenances_admin" ON soutenance_sessions;
CREATE POLICY "insert_soutenances_admin" ON soutenance_sessions FOR INSERT
TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
);

DROP POLICY IF EXISTS "update_soutenances_admin" ON soutenance_sessions;
CREATE POLICY "update_soutenances_admin" ON soutenance_sessions FOR UPDATE
TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
) WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
);

DROP POLICY IF EXISTS "delete_soutenances_admin" ON soutenance_sessions;
CREATE POLICY "delete_soutenances_admin" ON soutenance_sessions FOR DELETE
TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ================================================
-- NOTIFICATIONS
-- ================================================
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'info' CHECK (type IN ('success', 'warning', 'info', 'error')),
  title text NOT NULL,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT
TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "insert_notifications_admin" ON notifications;
CREATE POLICY "insert_notifications_admin" ON notifications FOR INSERT
TO authenticated WITH CHECK (
  user_id = auth.uid() OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE
TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "delete_own_notifications" ON notifications;
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE
TO authenticated USING (user_id = auth.uid());

-- ================================================
-- GRADES
-- ================================================
CREATE TABLE IF NOT EXISTS grades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  evaluator_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  evaluator_name text DEFAULT '',
  phase text NOT NULL CHECK (phase IN ('preliminary', 'midterm', 'final', 'defense')),
  note numeric(4,2) NOT NULL CHECK (note >= 0 AND note <= 20),
  max_note numeric(4,2) NOT NULL DEFAULT 20,
  comments text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_grades_student_id ON grades(student_id);

ALTER TABLE grades ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_grades" ON grades;
CREATE POLICY "select_grades" ON grades FOR SELECT
TO authenticated USING (
  student_id = auth.uid() OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
);

DROP POLICY IF EXISTS "insert_grades_teacher_admin" ON grades;
CREATE POLICY "insert_grades_teacher_admin" ON grades FOR INSERT
TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
);

DROP POLICY IF EXISTS "update_grades_teacher_admin" ON grades;
CREATE POLICY "update_grades_teacher_admin" ON grades FOR UPDATE
TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
) WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
);

DROP POLICY IF EXISTS "delete_grades_admin" ON grades;
CREATE POLICY "delete_grades_admin" ON grades FOR DELETE
TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
