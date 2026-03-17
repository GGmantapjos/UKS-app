'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AlertTriangle } from 'lucide-react';

interface Medicine {
  name: string;
  stock: number;
  min_threshold: number;
}

interface LowStockAlertProps {
  medicines: Medicine[];
}

let alertShown = false;

export function LowStockAlert({ medicines }: LowStockAlertProps) {
  useEffect(() => {
    if (!alertShown && medicines && medicines.length > 0) {
      toast.warning(
        `Perhatian: ${medicines.length} obat hampir habis!`,
        {
          description: (
            <ul className="mt-1 ml-4 list-disc text-sm">
              {medicines.slice(0, 3).map((m, i) => (
                <li key={i}>{m.name} (Sisa: {m.stock})</li>
              ))}
              {medicines.length > 3 && (
                <li className="text-slate-500 italic">...dan {medicines.length - 3} lainnya</li>
              )}
            </ul>
          ),
          duration: 10000, // Show for 10 seconds
          icon: <AlertTriangle className="text-orange-500" />
        }
      );
      alertShown = true;
    }
  }, [medicines]);

  // This is a logic-only component that triggers a toast on mount
  return null;
}
