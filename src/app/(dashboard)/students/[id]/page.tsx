import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { formatWIB as format } from '@/lib/wib';
import { id as localeId } from 'date-fns/locale';
import Link from 'next/link';
import { ArrowLeft, User, FileText, Phone, Activity, Pill, Edit } from 'lucide-react';
import PrintButton from './PrintButton';

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin', 'guru');
  const supabase = await createClient();
  
  // Await params for Next.js 15+ compatibility
  const resolvedParams = await params;
  const studentId = resolvedParams.id;

  const { data: student, error } = await supabase
    .from('students')
    .select(`
      *,
      visits (
        id,
        visit_date,
        complaint,
        diagnosis,
        action_taken,
        status,
        handled_by ( full_name )
      )
    `)
    .eq('id', studentId)
    .single();

  // Fetch medicines history for this student
  const { data: visitMeds } = await supabase
    .from('visit_medicines')
    .select(`
      id,
      quantity_used,
      visits!inner(visit_date, student_id),
      medicines(name)
    `)
    .eq('visits.student_id', studentId)
    .order('visits(visit_date)', { ascending: false });

  if (error || !student) {
    notFound();
  }

  // Sort visits by date descending
  const sortedVisits = (student.visits || []).sort(
    (a: any, b: any) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime()
  );

  return (
    <div className="print:bg-white print:p-0">
      {/* Hide navbar/sidebar when printing by wrapping main content with print utilities */}
      <div className="flex items-center justify-between mb-6 print:hidden">
        <div className="flex items-center gap-4">
          <Link href="/students" className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50 transition">
            <ArrowLeft size={20} className="text-slate-600" />
          </Link>
          <h2 className="text-2xl font-bold text-slate-800">Kartu Kesehatan Digital</h2>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            href={`/students/${studentId}/edit`}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 font-medium rounded-lg shadow-sm hover:bg-slate-50 transition"
          >
            <Edit size={18} className="text-blue-600" />
            <span>Edit Profil</span>
          </Link>
          <PrintButton />
        </div>
      </div>

      <div className="hidden print:block mb-8 text-center border-b-2 border-slate-800 pb-4">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">KARTU KESEHATAN DIGITAL</h1>
        <h2 className="text-xl font-semibold text-slate-700">UNIT KESEHATAN SEKOLAH</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:grid-cols-1 print:gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
              <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <User size={32} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">{student.name}</h3>
                <p className="text-slate-500">{student.nisn} • Kelas {student.class}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-500 mb-1">Tanggal Lahir</p>
                <p className="font-medium text-slate-800">
                  {format(new Date(student.date_of_birth), 'dd MMMM yyyy', { locale: localeId })}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Golongan Darah</p>
                  <p className="font-medium text-slate-800">{student.blood_type || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-1">Jenis Kelamin</p>
                  <p className="font-medium text-slate-800">{student.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500 mb-1 flex items-center gap-2">
                    <Phone size={14} className="text-blue-500" /> No HP Orang Tua
                  </p>
                  <p className="font-medium text-slate-800">{student.parent_phone || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-1">
                    Kontak Darurat Lainnya
                  </p>
                  <p className="font-medium text-slate-800">{student.emergency_contact || '-'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Activity size={18} className="text-blue-600" /> Info Medis
            </h4>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-500 mb-1">Alergi</p>
                <div className="bg-red-50 text-red-700 px-3 py-2 rounded-lg text-sm">
                  {student.allergies || 'Tidak ada catatan alergi'}
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">Riwayat Penyakit</p>
                <p className="text-sm text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {student.medical_history || '-'}
                </p>
              </div>
              {student.notes && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Catatan Tambahan</p>
                  <p className="text-sm text-slate-800 italic">{student.notes}</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 print:break-inside-avoid">
            <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Pill size={18} className="text-emerald-600" /> Riwayat Obat Diberikan
            </h4>
            <div className="space-y-3">
              {visitMeds && visitMeds.length > 0 ? (
                visitMeds.map((vm: any) => (
                  <div key={vm.id} className="flex justify-between items-center text-sm border-b border-slate-50 last:border-0 pb-2 last:pb-0">
                    <div>
                      <p className="font-medium text-slate-800">{vm.medicines?.name}</p>
                      <p className="text-xs text-slate-500">
                        {format(new Date(vm.visits.visit_date), 'dd MMM yyyy', { locale: localeId })}
                      </p>
                    </div>
                    <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md font-medium">
                      {vm.quantity_used}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 italic text-center py-4 bg-slate-50 rounded-lg">Belum ada riwayat obat</p>
              )}
            </div>
          </div>
        </div>

        {/* Visit History */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FileText size={20} className="text-blue-600" /> Riwayat Kunjungan UKS
              </h3>
              <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                {sortedVisits.length} Kunjungan
              </span>
            </div>

            <div className="space-y-6">
              {sortedVisits.length > 0 ? (
                sortedVisits.map((visit: any, idx: number) => (
                  <div key={visit.id} className="relative pl-6 border-l-2 border-slate-200 pb-6 last:pb-0">
                    <div className="absolute w-3 h-3 bg-blue-600 rounded-full left-[-7px] top-1.5 ring-4 ring-white" />
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm font-medium text-blue-600">
                          {format(new Date(visit.visit_date), 'dd MMM yyyy, HH:mm', { locale: localeId })}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          visit.status === 'handled' ? 'bg-emerald-100 text-emerald-700' :
                          visit.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                          'bg-slate-200 text-slate-700'
                        }`}>
                          {visit.status === 'handled' ? 'Selesai' : 
                           visit.status === 'pending' ? 'Dirawat' : 'Dirujuk'}
                        </span>
                      </div>
                      <h4 className="font-semibold text-slate-800 mb-1">{visit.complaint}</h4>
                      {visit.diagnosis && (
                        <p className="text-sm text-slate-600 mb-2"><span className="font-medium text-slate-700">Diagnosis:</span> {visit.diagnosis}</p>
                      )}
                      {visit.action_taken && (
                        <p className="text-sm text-slate-600 mb-3"><span className="font-medium text-slate-700">Tindakan:</span> {visit.action_taken}</p>
                      )}
                      {visit.handled_by?.full_name && (
                        <p className="text-xs text-slate-500 flex justify-end">Ditangani oleh: {visit.handled_by.full_name}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <FileText size={48} className="mx-auto text-slate-300 mb-4" />
                  <p>Siswa ini belum memiliki riwayat kunjungan ke UKS.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
