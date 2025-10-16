import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Material {
  id: string;
  name: string;
  category: string;
  common_use: string;
  base_price: number;
  current_price: number;
  location: string;
  quality: string;
  availability: string;
  unit: string;
  created_at: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  material_id: string;
  quantity: number;
  added_at: string;
  materials?: Material;
}

export interface PriceHistory {
  id: string;
  material_id: string;
  price: number;
  recorded_at: string;
}

export interface PriceAlert {
  id: string;
  user_id: string;
  material_id: string;
  threshold_price: number;
  email: string;
  is_active: boolean;
  created_at: string;
}
