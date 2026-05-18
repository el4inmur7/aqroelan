import { supabase } from './supabase';

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
}

export async function getProjects() {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Project[];
}

export async function createProject(project: Pick<Project, 'name' | 'description' | 'status' | 'priority'>) {
  const { data, error } = await supabase
    .from('projects')
    .insert(project)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data as Project;
}

export async function updateProject(id: string, updates: Partial<Pick<Project, 'name' | 'description' | 'status' | 'priority'>>) {
  const { data, error } = await supabase
    .from('projects')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data as Project;
}

export async function deleteProject(id: string) {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
