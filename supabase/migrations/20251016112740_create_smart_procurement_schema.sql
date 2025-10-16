/*
  # Smart Procurement Database Schema

  ## Overview
  Creates the complete database schema for the Smart Procurement system including users, materials, cart, orders, and price alerts.

  ## New Tables

  ### 1. users_profile
    - `id` (uuid, primary key, references auth.users)
    - `username` (text, unique)
    - `email` (text, unique)
    - `created_at` (timestamptz)
    - Stores user profile information linked to Supabase auth

  ### 2. materials
    - `id` (uuid, primary key)
    - `name` (text)
    - `category` (text) - Metals, Oils, Polymers, Chemicals
    - `common_use` (text)
    - `base_price` (decimal)
    - `current_price` (decimal)
    - `location` (text)
    - `quality` (text)
    - `availability` (text)
    - `unit` (text) - kg, liters, etc.
    - `created_at` (timestamptz)
    - Stores all material information

  ### 3. price_history
    - `id` (uuid, primary key)
    - `material_id` (uuid, foreign key)
    - `price` (decimal)
    - `recorded_at` (timestamptz)
    - Tracks price changes over time for charts

  ### 4. cart_items
    - `id` (uuid, primary key)
    - `user_id` (uuid, foreign key)
    - `material_id` (uuid, foreign key)
    - `quantity` (decimal)
    - `added_at` (timestamptz)
    - Stores user cart items

  ### 5. orders
    - `id` (uuid, primary key)
    - `user_id` (uuid, foreign key)
    - `total_amount` (decimal)
    - `status` (text)
    - `created_at` (timestamptz)
    - Stores order information

  ### 6. order_items
    - `id` (uuid, primary key)
    - `order_id` (uuid, foreign key)
    - `material_id` (uuid, foreign key)
    - `quantity` (decimal)
    - `price` (decimal)
    - Stores individual items in orders

  ### 7. price_alerts
    - `id` (uuid, primary key)
    - `user_id` (uuid, foreign key)
    - `material_id` (uuid, foreign key)
    - `threshold_price` (decimal)
    - `email` (text)
    - `is_active` (boolean)
    - `created_at` (timestamptz)
    - Stores user price alert preferences

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated users to manage their own data
  - Public read access for materials and price history
*/

-- Users Profile Table
CREATE TABLE IF NOT EXISTS users_profile (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users_profile ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON users_profile FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users_profile FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users_profile FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Materials Table
CREATE TABLE IF NOT EXISTS materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  common_use text NOT NULL,
  base_price decimal(10,2) NOT NULL,
  current_price decimal(10,2) NOT NULL,
  location text NOT NULL,
  quality text NOT NULL,
  availability text NOT NULL,
  unit text NOT NULL DEFAULT 'kg',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view materials"
  ON materials FOR SELECT
  TO authenticated
  USING (true);

-- Price History Table
CREATE TABLE IF NOT EXISTS price_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  price decimal(10,2) NOT NULL,
  recorded_at timestamptz DEFAULT now()
);

ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view price history"
  ON price_history FOR SELECT
  TO authenticated
  USING (true);

-- Cart Items Table
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  material_id uuid NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  quantity decimal(10,2) NOT NULL,
  added_at timestamptz DEFAULT now(),
  UNIQUE(user_id, material_id)
);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own cart"
  ON cart_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert to own cart"
  ON cart_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart"
  ON cart_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete from own cart"
  ON cart_items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_amount decimal(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  material_id uuid NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  quantity decimal(10,2) NOT NULL,
  price decimal(10,2) NOT NULL
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create own order items"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Price Alerts Table
CREATE TABLE IF NOT EXISTS price_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  material_id uuid NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  threshold_price decimal(10,2) NOT NULL,
  email text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE price_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own alerts"
  ON price_alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own alerts"
  ON price_alerts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
  ON price_alerts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own alerts"
  ON price_alerts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_materials_category ON materials(category);
CREATE INDEX IF NOT EXISTS idx_price_history_material ON price_history(material_id, recorded_at);
CREATE INDEX IF NOT EXISTS idx_cart_items_user ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_price_alerts_user ON price_alerts(user_id, material_id);