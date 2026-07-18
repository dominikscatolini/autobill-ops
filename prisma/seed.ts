import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Lösche alte Daten...')
  await prisma.invoice.deleteMany()
  await prisma.doctor.deleteMany()

  console.log('Erstelle realistische GOÄ/EBM-Fälle...')

  // 1. Ärzte erstellen
  const doc1 = await prisma.doctor.create({
    data: { name: 'Dr. med. Anna Müller', specialty: 'Allgemeinmedizin' }
  })
  const doc2 = await prisma.doctor.create({
    data: { name: 'Dr. med. Thomas Weber', specialty: 'Dermatologie' }
  })

  // 2. Realistische Rechnungs-Szenarien
  // Szenario A: Sauberer Kassenfall (EBM) -> Direkt freigegeben
  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2026-101',
      amount: 35.50,
      billingType: 'EBM',
      status: 'APPROVED',
      doctorId: doc1.id
    }
  })

  // Szenario B: Standard GOÄ, wartet auf Prüfung
  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2026-102',
      amount: 120.00,
      billingType: 'GOÄ',
      status: 'PENDING',
      doctorId: doc1.id
    }
  })

  // Szenario C: GOÄ Regelverstoß (Ziffer 1 & 5)
  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2026-103',
      amount: 210.40,
      billingType: 'GOÄ',
      status: 'FLAGGED',
      aiFeedback: 'Regelverstoß: GOÄ Ziffer 1 (Beratung) und 5 (Symptombezogene Untersuchung) dürfen in diesem Fall nicht nebeneinander berechnet werden.',
      doctorId: doc2.id
    }
  })

  // Szenario D: GOÄ Steigerungssatz ohne Begründung
  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2026-104',
      amount: 450.75,
      billingType: 'GOÄ',
      status: 'FLAGGED',
      aiFeedback: 'Begründung fehlt: 3,5-facher Steigerungssatz erfordert zwingend eine individuelle medizinische Begründung.',
      doctorId: doc2.id
    }
  })

  console.log('Seeding abgeschlossen! 🌱 Neue Fälle sind in der Datenbank.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })