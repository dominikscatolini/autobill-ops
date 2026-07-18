'use server'

import { PrismaClient } from '@prisma/client';
import { revalidatePath } from 'next/cache';

const prisma = new PrismaClient();

// Diese Funktion ändert den Status einer Rechnung und lädt die Seite neu
export async function updateInvoiceStatus(id: string, newStatus: string) {
  await prisma.invoice.update({
    where: { id },
    data: { status: newStatus },
  });
  
  // Sagt Next.js: "Lade die Startseite neu, damit der neue Status sichtbar wird!"
  revalidatePath('/');
}