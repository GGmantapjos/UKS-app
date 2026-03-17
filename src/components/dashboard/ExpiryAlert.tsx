'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { Clock } from 'lucide-react';

interface ExpiringMedicine {
  name: string;
  expiry_date: string;
  daysLeft: number;
}

interface ExpiryAlertProps {
  medicines: ExpiringMedicine[];
}

let expiryAlertShown = false;

export function ExpiryAlert({ medicines }: ExpiryAlertProps) {
  useEffect(() => {
    if (!expiryAlertShown && medicines && medicines.length > 0) {
      toast.error(
        `⚠️ ${medicines.length} obat mendekati kadaluwarsa!`,
        {
          description: (
            <ul className="mt-1 ml-4 list-disc text-sm">
              {medicines.slice(0, 3).map((m, i) => (
                <li key={i}>
                  {m.name} — <span className="font-semibold text-red-600">{m.daysLeft} hari lagi</span>
                </li>
              ))}
              {medicines.length > 3 && (
                <li className="text-slate-500 italic">...dan {medicines.length - 3} lainnya</li>
              )}
            </ul>
          ),
          duration: 15000,
          icon: <Clock className="text-red-500" />,
        }
      );
      expiryAlertShown = true;
    }
  }, [medicines]);


  return null;
}
