import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function generateRegisteredNumber(): Promise<string> {
    const today = new Date()
    const year = today.getFullYear().toString().slice(-2) // 25 untuk 2025
    const month = (today.getMonth() + 1).toString().padStart(2, '0') // 04 untuk April
    const date = today.getDate().toString().padStart(2, '0') // 12 untuk tanggal 12

    const prefix = `${year}${month}${date}` // 250412

    // Cari nomor terakhir untuk hari ini
    const lastCandidate = await prisma.candidates.findFirst({
        where: {
            registered_number: {
                startsWith: prefix,
            },
        },
        orderBy: {
            registered_number: 'desc',
        },
    })

    let sequence = 1
    if (lastCandidate) {
        const lastSequence = parseInt(lastCandidate.registered_number.slice(-4))
        sequence = lastSequence + 1
    }

    return `${prefix}${sequence.toString().padStart(4, '0')}`
}
