import { supabase } from '../lib/supabase';
import bcrypt from 'bcryptjs';

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  is_super_admin: boolean;
  is_active: boolean;
}

// Hasher le mot de passe avec bcrypt
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

// Comparaison sécurisée avec bcrypt
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function loginAdmin(formData: FormData): Promise<AdminUser> {
  const email = formData.get('login') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    throw new Error('Veuillez remplir tous les champs.');
  }

  // Recherche de l'admin dans la table 'admins'
  const { data, error } = await supabase
    .from('admins')
    .select('*')
    .eq('email', email.toLowerCase())
    .maybeSingle();

  if (error) {
    throw new Error(`Erreur de base de données: ${error.message}`);
  }

  if (!data) {
    // Pour éviter l'énumération des utilisateurs, on pourrait simuler un délai ici
    // mais dans un contexte admin c'est moins critique.
    throw new Error('Identifiants incorrects');
  }

  // Vérifier si l'admin est actif
  if (data.is_active === false) {
    throw new Error('Compte désactivé');
  }

  // Vérification du mot de passe avec bcrypt
  // Note: Si l'ancien mot de passe était en SHA256, cela échouera.
  // Il faut regénérer le hash.
  const isValid = await comparePassword(password, data.password_hash);
  
  if (!isValid) {
    throw new Error('Identifiants incorrects');
  }

  return {
    id: data.id,
    email: data.email,
    full_name: data.full_name,
    is_super_admin: data.is_super_admin,
    is_active: data.is_active,
  };
}
