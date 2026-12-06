-- ==========================================
-- UKS MANAGEMENT SYSTEM - IDEMPOTENT SCHEMA
-- ==========================================

-- 1. Custom Types
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('admin', 'guru', 'siswa', 'tamu');
    ELSE
        IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumtypid = 'user_role'::regtype AND enumlabel = 'tamu') THEN
            ALTER TYPE user_role ADD VALUE 'tamu';
        END IF;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'visit_status') THEN
        CREATE TYPE visit_status AS ENUM ('handled', 'referred', 'pending');
    END IF;
END $$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $func$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'guru')
  );
$func$ LANGUAGE sql SECURITY DEFINER;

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
  parent_phone TEXT,
  emergency_contact TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  min_threshold INTEGER NOT NULL DEFAULT 5 CHECK (min_threshold >= 0),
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
  batch_id UUID,  -- references medicine_batches, added below after table creation
  quantity_used INTEGER NOT NULL DEFAULT 1 CHECK (quantity_used > 0)
);

-- =====================
-- NEW TABLES
-- =====================

-- Audit Log: track all sensitive data access and changes
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  user_name TEXT,
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  details JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Referral Follow-ups: track referral lifecycle
CREATE TABLE IF NOT EXISTS public.referral_followups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID REFERENCES visits(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL DEFAULT 'waiting_pickup',
  hospital_name TEXT,
  hospital_diagnosis TEXT,
  follow_up_notes TEXT,
  updated_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Parent Confirmations: acknowledgement for referral cases
CREATE TABLE IF NOT EXISTS public.parent_confirmations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID REFERENCES visits(id) ON DELETE CASCADE NOT NULL UNIQUE,
  token TEXT UNIQUE NOT NULL,
  parent_name TEXT,
  confirmed_at TIMESTAMPTZ,
  message TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Medicine Batches: lot/batch tracking with individual expiry
CREATE TABLE IF NOT EXISTS public.medicine_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id UUID REFERENCES medicines(id) ON DELETE CASCADE NOT NULL,
  lot_number TEXT,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  expiry_date DATE NOT NULL,
  received_at DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add FK for visit_medicines.batch_id (safe to run multiple times)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'visit_medicines_batch_id_fkey'
  ) THEN
    ALTER TABLE visit_medicines 
      ADD CONSTRAINT visit_medicines_batch_id_fkey 
      FOREIGN KEY (batch_id) REFERENCES medicine_batches(id) ON DELETE SET NULL;
  END IF;
END $$;

-- In-app Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_role user_role NOT NULL DEFAULT 'admin',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  related_id UUID,
  related_table TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE visit_medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_confirmations ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicine_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Drop old overly-permissive policies before recreating
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Profiles viewable by authenticated') THEN
        DROP POLICY "Profiles viewable by authenticated" ON profiles;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Students read access for authenticated') THEN
        DROP POLICY "Students read access for authenticated" ON students;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Medicines read access for authenticated') THEN
        DROP POLICY "Medicines read access for authenticated" ON medicines;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visits read for authenticated') THEN
        DROP POLICY "Visits read for authenticated" ON visits;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visit medicines read for authenticated') THEN
        DROP POLICY "Visit medicines read for authenticated" ON visit_medicines;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Parent confirmations public read by token') THEN
        DROP POLICY "Parent confirmations public read by token" ON parent_confirmations;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Parent confirmations public update by token') THEN
        DROP POLICY "Parent confirmations public update by token" ON parent_confirmations;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Students count for tamu') THEN
        DROP POLICY "Students count for tamu" ON students;
    END IF;
END $$;

-- Create policies with proper role-based restrictions
DO $$ 
BEGIN
    -- Profiles: viewable by own or staff
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Profiles view own') THEN
        CREATE POLICY "Profiles view own" ON profiles FOR SELECT USING (id = auth.uid());
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Profiles view staff') THEN
        CREATE POLICY "Profiles view staff" ON profiles FOR SELECT USING (public.is_staff());
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users insert own profile') THEN
        CREATE POLICY "Users insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
    END IF;

    -- Students
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Students full access for admin/guru') THEN
        CREATE POLICY "Students full access for admin/guru" ON students FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru')));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Students read own for siswa') THEN
        CREATE POLICY "Students read own for siswa" ON students FOR SELECT USING (user_id = auth.uid());
    END IF;
    -- Tamu: no direct row access to students. Aggregate count is done server-side via admin client.
    -- (Previous 'Students count for tamu' policy removed — it gave full row-level read access)

    -- Medicines
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Medicines full access for admin/guru') THEN
        CREATE POLICY "Medicines full access for admin/guru" ON medicines FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru')));
    END IF;

    -- Visits
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visits full access for admin/guru') THEN
        CREATE POLICY "Visits full access for admin/guru" ON visits FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru')));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visits read own for siswa') THEN
        CREATE POLICY "Visits read own for siswa" ON visits FOR SELECT USING (
            EXISTS (SELECT 1 FROM students WHERE students.id = visits.student_id AND students.user_id = auth.uid())
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visits insert for siswa') THEN
        CREATE POLICY "Visits insert for siswa" ON visits FOR INSERT WITH CHECK (
            EXISTS (SELECT 1 FROM students WHERE students.id = student_id AND students.user_id = auth.uid())
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visits read today for tamu') THEN
        CREATE POLICY "Visits read today for tamu" ON visits FOR SELECT USING (
            EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'tamu') AND
            visit_date >= (current_date AT TIME ZONE 'Asia/Jakarta') AT TIME ZONE 'UTC' AND
            visit_date < ((current_date + interval '1 day') AT TIME ZONE 'Asia/Jakarta') AT TIME ZONE 'UTC'
        );
    END IF;

    -- Visit Medicines
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visit medicines full access for admin/guru') THEN
        CREATE POLICY "Visit medicines full access for admin/guru" ON visit_medicines FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru')));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Visit medicines read own for siswa') THEN
        CREATE POLICY "Visit medicines read own for siswa" ON visit_medicines FOR SELECT USING (
            EXISTS (
                SELECT 1 FROM visits
                JOIN students ON students.id = visits.student_id
                WHERE visits.id = visit_medicines.visit_id
                AND students.user_id = auth.uid()
            )
        );
    END IF;

    -- Audit Logs: admin only
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Audit logs admin read') THEN
        CREATE POLICY "Audit logs admin read" ON audit_logs FOR SELECT USING (
            EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Audit logs insert for authenticated') THEN
        CREATE POLICY "Audit logs insert for authenticated" ON audit_logs FOR INSERT WITH CHECK (auth.role() = 'authenticated');
    END IF;

    -- Referral Follow-ups: admin/guru
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Referral followups admin/guru') THEN
        CREATE POLICY "Referral followups admin/guru" ON referral_followups FOR ALL USING (
            EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru'))
        );
    END IF;

    -- Parent Confirmations: admin/guru read, rest uses service role bypass
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Parent confirmations admin/guru read') THEN
        CREATE POLICY "Parent confirmations admin/guru read" ON parent_confirmations FOR ALL USING (
            EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru'))
        );
    END IF;

    -- Medicine Batches: admin/guru
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Medicine batches admin/guru') THEN
        CREATE POLICY "Medicine batches admin/guru" ON medicine_batches FOR ALL USING (
            EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru'))
        );
    END IF;

    -- Notifications: read by target role
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Notifications read by role') THEN
        CREATE POLICY "Notifications read by role" ON notifications FOR SELECT USING (
            EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role::text = target_role::text)
            OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Notifications update by role') THEN
        CREATE POLICY "Notifications update by role" ON notifications FOR UPDATE USING (
            EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role::text = target_role::text)
            OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Notifications insert for system') THEN
        CREATE POLICY "Notifications insert for system" ON notifications FOR INSERT WITH CHECK (
            EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'guru'))
        );
    END IF;
END $$;

-- 4. Triggers & Functions

-- Handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    new.id, 
    COALESCE(nullif(new.raw_user_meta_data->>'full_name', ''), new.email, 'User Baru'), 
    'siswa'::user_role  -- Force role to 'siswa' on signup for security
  );
  RETURN new;
EXCEPTION WHEN OTHERS THEN
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Atomic stock decrement (simple — backward compat)
CREATE OR REPLACE FUNCTION public.decrement_medicine_stock(p_medicine_id UUID, p_quantity INTEGER)
RETURNS BOOLEAN AS $$
DECLARE
  rows_affected INTEGER;
BEGIN
  UPDATE medicines
  SET stock = stock - p_quantity
  WHERE id = p_medicine_id AND stock >= p_quantity;
  GET DIAGNOSTICS rows_affected = ROW_COUNT;
  RETURN rows_affected > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Batch stock decrement (FEFO — First Expired First Out, multi-batch spanning)
CREATE OR REPLACE FUNCTION public.decrement_batch_stock(p_medicine_id UUID, p_quantity INTEGER)
RETURNS UUID AS $$
DECLARE
  v_batch RECORD;
  v_remaining INTEGER := p_quantity;
  v_first_batch_id UUID := NULL;
  v_take INTEGER;
BEGIN
  -- Iterate over batches ordered by earliest expiry (FEFO)
  FOR v_batch IN
    SELECT id, quantity
    FROM medicine_batches
    WHERE medicine_id = p_medicine_id AND quantity > 0
    ORDER BY expiry_date ASC
  LOOP
    IF v_remaining <= 0 THEN EXIT; END IF;

    v_take := LEAST(v_batch.quantity, v_remaining);
    UPDATE medicine_batches SET quantity = quantity - v_take WHERE id = v_batch.id;
    v_remaining := v_remaining - v_take;

    IF v_first_batch_id IS NULL THEN
      v_first_batch_id := v_batch.id;
    END IF;
  END LOOP;

  IF v_remaining > 0 THEN
    -- Not enough stock across all batches — rollback handled by caller's transaction
    RAISE EXCEPTION 'Insufficient batch stock for medicine %', p_medicine_id;
  END IF;

  RETURN v_first_batch_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Sync medicines.stock from batches
CREATE OR REPLACE FUNCTION public.sync_medicine_stock_from_batches()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE medicines SET stock = COALESCE((
      SELECT SUM(quantity) FROM medicine_batches WHERE medicine_id = OLD.medicine_id
    ), 0) WHERE id = OLD.medicine_id;
    RETURN OLD;
  ELSE
    UPDATE medicines SET stock = COALESCE((
      SELECT SUM(quantity) FROM medicine_batches WHERE medicine_id = NEW.medicine_id
    ), 0) WHERE id = NEW.medicine_id;
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_batch_change ON medicine_batches;
CREATE TRIGGER on_batch_change
  AFTER INSERT OR UPDATE OR DELETE ON medicine_batches
  FOR EACH ROW EXECUTE FUNCTION public.sync_medicine_stock_from_batches();

-- 8. Audit log trigger for sensitive tables (with PII masking)
CREATE OR REPLACE FUNCTION public.mask_sensitive_fields(raw JSONB)
RETURNS JSONB AS $$
BEGIN
  -- Mask PII/medical fields to reduce privacy risk in audit trail
  IF raw ? 'allergies' THEN raw := raw || '{"allergies": "[MASKED]"}'::jsonb; END IF;
  IF raw ? 'medical_history' THEN raw := raw || '{"medical_history": "[MASKED]"}'::jsonb; END IF;
  IF raw ? 'parent_phone' THEN raw := raw || '{"parent_phone": "[MASKED]"}'::jsonb; END IF;
  IF raw ? 'emergency_contact' THEN raw := raw || '{"emergency_contact": "[MASKED]"}'::jsonb; END IF;
  IF raw ? 'diagnosis' THEN raw := raw || '{"diagnosis": "[MASKED]"}'::jsonb; END IF;
  RETURN raw;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

CREATE OR REPLACE FUNCTION public.log_data_changes()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id UUID;
  v_user_name TEXT;
  v_action TEXT;
  v_record_id UUID;
  v_details JSONB;
BEGIN
  v_user_id := auth.uid();
  SELECT full_name INTO v_user_name FROM profiles WHERE id = v_user_id;
  
  IF TG_OP = 'INSERT' THEN
    v_action := 'create';
    v_record_id := NEW.id;
    v_details := public.mask_sensitive_fields(to_jsonb(NEW));
  ELSIF TG_OP = 'UPDATE' THEN
    v_action := 'update';
    v_record_id := NEW.id;
    v_details := jsonb_build_object(
      'old', public.mask_sensitive_fields(to_jsonb(OLD)),
      'new', public.mask_sensitive_fields(to_jsonb(NEW))
    );
  ELSIF TG_OP = 'DELETE' THEN
    v_action := 'delete';
    v_record_id := OLD.id;
    v_details := public.mask_sensitive_fields(to_jsonb(OLD));
  END IF;
  
  INSERT INTO audit_logs (user_id, user_name, action, table_name, record_id, details)
  VALUES (v_user_id, COALESCE(v_user_name, 'system'), v_action, TG_TABLE_NAME, v_record_id, v_details);
  
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply audit triggers to sensitive tables
DROP TRIGGER IF EXISTS audit_students ON students;
CREATE TRIGGER audit_students
  AFTER INSERT OR UPDATE OR DELETE ON students
  FOR EACH ROW EXECUTE FUNCTION public.log_data_changes();

DROP TRIGGER IF EXISTS audit_visits ON visits;
CREATE TRIGGER audit_visits
  AFTER INSERT OR UPDATE OR DELETE ON visits
  FOR EACH ROW EXECUTE FUNCTION public.log_data_changes();

DROP TRIGGER IF EXISTS audit_visit_medicines ON visit_medicines;
CREATE TRIGGER audit_visit_medicines
  AFTER INSERT OR UPDATE OR DELETE ON visit_medicines
  FOR EACH ROW EXECUTE FUNCTION public.log_data_changes();

-- 9. Audit log retention cleanup (90 days)
CREATE OR REPLACE FUNCTION public.cleanup_old_audit_logs(retention_days INTEGER DEFAULT 90)
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM audit_logs WHERE created_at < NOW() - (retention_days || ' days')::interval;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
