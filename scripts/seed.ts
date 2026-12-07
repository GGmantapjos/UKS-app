import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local before running this script.'
  );
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ==========================================
// DATA DUMMY
// ==========================================

const studentsData = [
  { nisn: '0012345601', name: 'Ahmad Fauzi', class: 'X-A', gender: 'L', date_of_birth: '2009-03-15', blood_type: 'A', allergies: 'Debu', medical_history: 'Asma ringan', emergency_contact: '081234567890', notes: '' },
  { nisn: '0012345602', name: 'Siti Nurhaliza', class: 'X-B', gender: 'P', date_of_birth: '2009-07-22', blood_type: 'B', allergies: null, medical_history: null, emergency_contact: '081234567891', notes: '' },
  { nisn: '0012345603', name: 'Budi Santoso', class: 'XI-A', gender: 'L', date_of_birth: '2008-01-10', blood_type: 'O', allergies: 'Amoxicillin', medical_history: 'Pernah operasi usus buntu', emergency_contact: '081234567892', notes: 'Perlu perhatian khusus saat olahraga' },
  { nisn: '0012345604', name: 'Dewi Lestari', class: 'XI-A', gender: 'P', date_of_birth: '2008-11-05', blood_type: 'AB', allergies: null, medical_history: null, emergency_contact: '081234567893', notes: '' },
  { nisn: '0012345605', name: 'Rizky Ramadhan', class: 'XI-B', gender: 'L', date_of_birth: '2008-06-17', blood_type: 'O', allergies: 'Seafood', medical_history: 'Riwayat maag kronis', emergency_contact: '081234567894', notes: '' },
  { nisn: '0012345606', name: 'Putri Ayu Wulandari', class: 'XII-A', gender: 'P', date_of_birth: '2007-09-28', blood_type: 'A', allergies: null, medical_history: 'Anemia ringan', emergency_contact: '081234567895', notes: '' },
  { nisn: '0012345607', name: 'Muhammad Ilham', class: 'XII-A', gender: 'L', date_of_birth: '2007-04-03', blood_type: 'B', allergies: 'Kacang', medical_history: null, emergency_contact: '081234567896', notes: '' },
  { nisn: '0012345608', name: 'Anisa Rahma', class: 'XII-B', gender: 'P', date_of_birth: '2007-12-14', blood_type: 'O', allergies: null, medical_history: null, emergency_contact: '081234567897', notes: '' },
  { nisn: '0012345609', name: 'Fajar Nugroho', class: 'X-A', gender: 'L', date_of_birth: '2009-08-19', blood_type: 'A', allergies: 'Susu sapi', medical_history: 'Intoleransi laktosa', emergency_contact: '081234567898', notes: '' },
  { nisn: '0012345610', name: 'Rina Kartika', class: 'X-B', gender: 'P', date_of_birth: '2009-02-25', blood_type: 'AB', allergies: null, medical_history: null, emergency_contact: '081234567899', notes: '' },
];

const medicinesData = [
  { name: 'Paracetamol 500mg', category: 'Analgesik', unit: 'Tablet', stock: 50, min_threshold: 10, expiry_date: '2027-06-30', description: 'Untuk demam dan nyeri ringan' },
  { name: 'Betadine 30ml', category: 'Antiseptik', unit: 'Botol', stock: 8, min_threshold: 5, expiry_date: '2027-03-15', description: 'Antiseptik untuk luka luar' },
  { name: 'Oralit', category: 'Rehidrasi', unit: 'Sachet', stock: 30, min_threshold: 10, expiry_date: '2027-12-01', description: 'Untuk dehidrasi akibat diare' },
  { name: 'Minyak Kayu Putih 60ml', category: 'Minyak Oles', unit: 'Botol', stock: 12, min_threshold: 5, expiry_date: '2028-01-20', description: 'Untuk perut kembung dan masuk angin' },
  { name: 'Antangin', category: 'Herbal', unit: 'Sachet', stock: 3, min_threshold: 5, expiry_date: '2027-08-10', description: 'Untuk masuk angin' },
  { name: 'Plester Luka', category: 'Peralatan P3K', unit: 'Lembar', stock: 25, min_threshold: 10, expiry_date: '2028-05-01', description: 'Plester untuk menutup luka kecil' },
  { name: 'Promag', category: 'Antasida', unit: 'Tablet', stock: 2, min_threshold: 5, expiry_date: '2027-09-30', description: 'Untuk sakit maag dan kembung' },
  { name: 'Kasa Steril', category: 'Peralatan P3K', unit: 'Lembar', stock: 15, min_threshold: 5, expiry_date: '2028-12-31', description: 'Kasa steril untuk balut luka' },
];

// Helper: random date within last N days
function randomDateInLastDays(days: number): string {
  const now = new Date();
  const offset = Math.floor(Math.random() * days);
  const d = new Date(now.getTime() - offset * 24 * 60 * 60 * 1000);
  d.setHours(7 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60), 0, 0);
  return d.toISOString();
}

const complaints = [
  { complaint: 'Pusing dan mual', diagnosis: 'Gejala dehidrasi ringan', action: 'Diberi minum hangat, istirahat 30 menit', status: 'handled' as const },
  { complaint: 'Demam tinggi setelah upacara', diagnosis: 'Heat stroke ringan', action: 'Kompres dingin, diberi Paracetamol', status: 'handled' as const },
  { complaint: 'Luka lecet di lutut saat olahraga', diagnosis: 'Abrasi kulit superfisial', action: 'Dibersihkan dengan antiseptik, diplester', status: 'handled' as const },
  { complaint: 'Sakit perut hebat', diagnosis: 'Gastritis akut', action: 'Diberi Promag, disarankan makan teratur', status: 'handled' as const },
  { complaint: 'Mimisan tiba-tiba saat pelajaran', diagnosis: 'Epistaksis anterior', action: 'Duduk tegak, tekan hidung 10 menit, kompres dingin', status: 'handled' as const },
  { complaint: 'Pingsan saat upacara bendera', diagnosis: 'Sinkop vasovagal', action: 'Dibaringkan, kaki ditinggikan, diberi minum manis', status: 'referred' as const },
  { complaint: 'Batuk-batuk dan sesak napas', diagnosis: 'Kambuh asma ringan', action: 'Istirahat di UKS, observasi pernapasan', status: 'pending' as const },
  { complaint: 'Mual dan muntah setelah makan kantin', diagnosis: 'Gangguan pencernaan', action: 'Diberi Oralit, istirahat', status: 'handled' as const },
  { complaint: 'Sakit kepala sejak pagi', diagnosis: 'Tension headache', action: 'Diberi Paracetamol, istirahat 1 jam', status: 'handled' as const },
  { complaint: 'Terkilir pergelangan kaki saat bermain basket', diagnosis: 'Sprain ankle grade 1', action: 'Kompres es, balut elastis, disarankan ke dokter', status: 'referred' as const },
  { complaint: 'Gatal-gatal dan ruam merah di tangan', diagnosis: 'Reaksi alergi kontak', action: 'Dicuci bersih, diberi salep anti-alergi', status: 'handled' as const },
  { complaint: 'Lemas dan pucat', diagnosis: 'Anemia', action: 'Istirahat, makan bergizi, disarankan cek darah', status: 'pending' as const },
  { complaint: 'Sakit gigi parah', diagnosis: 'Pulpitis', action: 'Diberi Paracetamol, disarankan ke dokter gigi', status: 'handled' as const },
  { complaint: 'Mata merah dan berair', diagnosis: 'Konjungtivitis', action: 'Kompres air bersih, disarankan tes mata', status: 'referred' as const },
  { complaint: 'Masuk angin dan meriang', diagnosis: 'Common cold', action: 'Diberi Antangin dan minyak kayu putih, istirahat', status: 'handled' as const },
  { complaint: 'Diare mendadak saat pelajaran', diagnosis: 'Gastroenteritis akut', action: 'Diberi Oralit, istirahat di UKS', status: 'pending' as const },
];

async function seed() {
  console.log('🌱 Memulai seeding data UKS menggunakan Service Role Key...\n');

  // We don't need to authenticate when using service_role key
  console.log('🔓 Menggunakan wewenang Service Role...\n');

  // Coba cari account admin untuk handled_by
  const { data: profiles, error: profileErr } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'admin')
    .limit(1);

  const adminId = profiles && profiles.length > 0 ? profiles[0].id : null;
  if (!adminId) {
    console.warn("⚠️ Tidak ada user admin di database, handled_by akan null untuk kunjungan.");
  } else {
    console.log(`👤 Menggunakan admin ID: ${adminId}`);
  }

  // Step 1: Insert Students
  console.log('\n👩‍🎓 Inserting students...');
  const { data: insertedStudents, error: studentError } = await supabase
    .from('students')
    .insert(studentsData)
    .select('id, name');

  let activeStudents = insertedStudents;
  if (studentError) {
    if (studentError.message.includes('duplicate')) {
      console.log('   Data siswa sudah ada, fetching existing...');
      const { data: existingStudents } = await supabase.from('students').select('id, name');
      activeStudents = existingStudents;
    } else {
      console.error('❌ Student error:', studentError.message);
      return;
    }
  }

  if (!activeStudents || activeStudents.length === 0) {
    console.error('❌ Tidak ada data siswa untuk dilanjutkan.'); return;
  }
  console.log(`✅ ${activeStudents.length} siswa siap digunakan.`);

  // Step 2: Insert Medicines
  console.log('\n💊 Inserting medicines...');
  const { data: insertedMedicines, error: medicineError } = await supabase
    .from('medicines')
    .insert(medicinesData)
    .select('id, name, stock');

  let activeMedicines = insertedMedicines;
  if (medicineError) {
    if (medicineError.message.includes('duplicate')) {
      console.log('   Data obat sudah ada, fetching existing...');
      const { data: existingMeds } = await supabase.from('medicines').select('id, name, stock');
      activeMedicines = existingMeds;
    } else {
      console.error('❌ Medicine error:', medicineError.message);
      return;
    }
  }

  if (!activeMedicines || activeMedicines.length === 0) {
    console.error('❌ Tidak ada data obat untuk dilanjutkan.'); return;
  }
  console.log(`✅ ${activeMedicines.length} obat siap digunakan.`);

  // Step 3: Insert Visits
  console.log('\n📋 Inserting visits...');

  const studentIds = activeStudents.map(s => s.id);
  const medicineIds = activeMedicines.map(m => m.id);

  const visitsToInsert = complaints.map((c) => ({
    student_id: studentIds[Math.floor(Math.random() * studentIds.length)],
    handled_by: adminId,
    complaint: c.complaint,
    diagnosis: c.diagnosis,
    action_taken: c.action,
    status: c.status,
    temperature: parseFloat((35.5 + Math.random() * 4).toFixed(1)),
    visit_date: randomDateInLastDays(7),
  }));

  const { data: insertedVisits, error: visitError } = await supabase
    .from('visits')
    .insert(visitsToInsert)
    .select('id');

  if (visitError) {
    console.error('❌ Visit error:', visitError.message);
    return;
  }
  console.log(`✅ ${insertedVisits?.length} kunjungan berhasil dimasukkan.`);

  // Step 4: Insert Visit Medicines (for some visits)
  console.log('\n💊📋 Linking medicines to visits...');
  const visitMedicines = insertedVisits!
    .filter(() => Math.random() > 0.4)
    .map(v => ({
      visit_id: v.id,
      medicine_id: medicineIds[Math.floor(Math.random() * medicineIds.length)],
      quantity_used: 1,
    }));

  if (visitMedicines.length > 0) {
    const { error: vmError } = await supabase
      .from('visit_medicines')
      .insert(visitMedicines);

    if (vmError) {
      console.error('❌ Visit-Medicine error:', vmError.message);
    } else {
      console.log(`✅ ${visitMedicines.length} catatan pemberian obat berhasil dimasukkan.`);
    }
  }

  console.log('\n🎉 Seeding selesai! Silakan refresh dashboard.');
}

seed().catch(console.error);
