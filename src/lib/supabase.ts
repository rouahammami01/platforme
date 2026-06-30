import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          role: 'student' | 'teacher' | 'admin';
          department: string;
          year: string;
          avatar_url: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      subjects: {
        Row: {
          id: string;
          title: string;
          description: string;
          technologies: string[];
          supervisor_id: string | null;
          supervisor_name: string;
          status: 'available' | 'taken' | 'pending' | 'completed';
          type: 'PFE' | 'PFA';
          department: string;
          created_at: string;
        };
      };
      student_subjects: {
        Row: {
          id: string;
          student_id: string;
          subject_id: string;
          status: 'pending' | 'accepted' | 'rejected';
          applied_at: string;
        };
      };
      reports: {
        Row: {
          id: string;
          student_id: string;
          subject_id: string | null;
          student_name: string;
          type: 'preliminary' | 'midterm' | 'final';
          filename: string;
          size_bytes: number;
          status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
          note: number | null;
          comment: string;
          submitted_at: string;
        };
      };
      soutenance_sessions: {
        Row: {
          id: string;
          student_id: string | null;
          subject_id: string | null;
          supervisor_id: string | null;
          student_name: string;
          subject_title: string;
          supervisor_name: string;
          date: string;
          time: string;
          room: string;
          jury_names: string[];
          status: 'scheduled' | 'completed' | 'cancelled';
          created_at: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: 'success' | 'warning' | 'info' | 'error';
          title: string;
          message: string;
          read: boolean;
          created_at: string;
        };
      };
      grades: {
        Row: {
          id: string;
          student_id: string;
          evaluator_id: string | null;
          evaluator_name: string;
          phase: 'preliminary' | 'midterm' | 'final' | 'defense';
          note: number;
          max_note: number;
          comments: string[];
          created_at: string;
        };
      };
    };
  };
};
