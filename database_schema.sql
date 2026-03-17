-- ==========================================
-- UKS MANAGEMENT SYSTEM - IDEMPOTENT SCHEMA
-- ==========================================

-- 1. Custom Types
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('admin', 'guru', 'siswa');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'visit_status') THEN
        CREATE TYPE visit_status AS ENUM ('handled', 'referred', 'pending');
    END IF;
END $$;

-- 2. Tables
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role user_role DEFAULT 'siswa'::user_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  nisn TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  class TEXT NOT NULL,
  gender TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  blood_type TEXT,
  allergies TEXT,
  medical_history TEXT,
  emergency_contact TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  min_threshold INTEGER NOT NULL DEFAULT 5,
  expiry_date DATE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
  handled_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  visit_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  complaint TEXT NOT NULL,
  temperature DECIMAL(4,1),
  diagnosis TEXT,
  action_taken TEXT,
  status visit_status DEFAULT 'handled'::visit_status NOT NULL,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS public.visit_medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID REFERENCES visits(id) ON DELETE CASCADE NOT NULL,
  medicine_id UUID REFERENCES medicines(id) ON DELETE CASCADE NOT NULL,
  quantity_used INTEGER NOT NULL DEFAULT 1
);

-- 3. Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE visit_medicines ENABLE ROW LEVEL SECURITY;

-- Utility to create policy safely
DO $$ 
BEGIN
    -- Profiles
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Profiles viewable by authenticated') THEN
        CREATE POLICY "Profiles viewable by authenticated" ON profiles FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users insert own profile') THEN
        CREATE POLICY "Users insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
    END IF;

    -- Students
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Students full access for admin/guru') THEN
        CREATE POLICY "Students full access for admin/guru" ON students FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru')));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Students read access for authenticated') THEN
        CREATE POLICY "Students read access for authenticated" ON students FOR SELECT USING (auth.role() = 'authenticated');
    END IF;

    -- Medicines
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Medicines full access for admin/guru') THEN
        CREATE POLICY "Medicines full access for admin/guru" ON medicines FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru')));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Medicines read access for authenticated') THEN
        CREATE POLICY "Medicines read access for authenticated" ON medicines FOR SELECT USING (auth.role() = 'authenticated');
    END IF;

    -- Visits
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visits full access for admin/guru') THEN
        CREATE POLICY "Visits full access for admin/guru" ON visits FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru')));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visits read for authenticated') THEN
        CREATE POLICY "Visits read for authenticated" ON visits FOR SELECT USING (auth.role() = 'authenticated');
    END IF;

    -- Visit Medicines
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visit medicines full access for admin/guru') THEN
        CREATE POLICY "Visit medicines full access for admin/guru" ON visit_medicines FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru')));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visit medicines read for authenticated') THEN
        CREATE POLICY "Visit medicines read for authenticated" ON visit_medicines FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
END $$;

-- 4. Triggers & Functions
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    new.id, 
    COALESCE(nullif(new.raw_user_meta_data->>'full_name', ''), new.email, 'User Baru'), 
    COALESCE(nullif(new.raw_user_meta_data->>'role', '')::user_role, 'siswa'::user_role)
  );
  RETURN new;
EXCEPTION WHEN OTHERS THEN
  -- Mencegah error database agar signup tetap berhasil meskipun profil gagal dibuat
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Re-setup trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
