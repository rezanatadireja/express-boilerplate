import { AppError } from '@/utils/appError'

/**
 * Mengonversi string tanggal ke tipe Date.
 * @param dateString - String tanggal dalam format YYYY-MM-DD.
 * @returns Objek Date.
 * @throws AppError jika format tanggal tidak valid.
 */
export function parseDate(dateString: string | Date | undefined): Date | null {
    if (typeof dateString === 'string') {
        // Validasi format tanggal menggunakan regex (YYYY-MM-DD)
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/
        if (!dateRegex.test(dateString)) {
            throw new AppError('Format tanggal tidak valid. Gunakan format YYYY-MM-DD', 400)
        }

        const date = new Date(dateString)
        if (isNaN(date.getTime())) {
            throw new AppError('Tanggal tidak valid', 400)
        }
        return date
    }
    return dateString || null
}

/**
 * Memformat tanggal ke string dalam format YYYY-MM-DD.
 * @param date - Objek Date atau string tanggal.
 * @returns String tanggal dalam format YYYY-MM-DD.
 */
export function formatDate(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    if (isNaN(dateObj.getTime())) {
        throw new AppError('Format tanggal tidak valid', 400)
    }
    return dateObj.toISOString().split('T')[0]
}
