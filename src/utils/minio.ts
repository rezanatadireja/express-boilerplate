// import { Client } from 'minio';
import * as Minio from 'minio'
import { ENV } from '@/config/env'
import * as crypto from 'crypto'
import * as path from 'path'

const minioClient = new Minio.Client({
    endPoint: ENV.MINIO_ENDPOINT,
    useSSL: ENV.MINIO_USE_SSL === 'true',
    accessKey: ENV.MINIO_ACCESS_KEY,
    secretKey: ENV.MINIO_SECRET_KEY,
})

const BUCKET = ENV.MINIO_BUCKET
const MAX_RETRIES = 3
const RETRY_DELAY = 1000 // 1 second

async function ensureBucketExists(): Promise<void> {
    try {
        const exists = await minioClient.bucketExists(BUCKET)
        if (!exists) {
            await minioClient.makeBucket(BUCKET, '')
        }
    } catch (error: any) {
        throw new Error(`Failed to ensure bucket exists: ${error.message}`)
    }
}

async function retryOperation<T>(operation: () => Promise<T>, retries = MAX_RETRIES): Promise<T> {
    for (let i = 0; i < retries; i++) {
        try {
            return await operation()
        } catch (error) {
            if (i === retries - 1) throw error
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY))
        }
    }
    throw new Error('Max retries reached')
}

export function sanitizedPath(path: string): string {
    return path
        .replace(/[^a-zA-Z0-9\-_./]/g, '_') // Ganti karakter yang tidak valid dengan underscore
        .replace(/\/{2,}/g, '/') // Hilangkan double slash
        .trim() // Hilangkan spasi di awal dan akhir
}

function sanitizeFilename(filename: string): string {
    // Remove any path traversal characters and invalid filename characters
    return filename.replace(/[^a-zA-Z0-9.-]/g, '_').replace(/_{2,}/g, '_')
}

export function generateUploadPath(originalFilename: string, folder?: string): string {
    const ext = path.extname(originalFilename)
    const timestamp = Date.now()
    const randomString = crypto.randomBytes(8).toString('hex')
    const sanitizedName = sanitizeFilename(path.basename(originalFilename, ext))

    const finalFilename = `${sanitizedName}_${timestamp}_${randomString}${ext}`
    return folder ? `${folder}/${finalFilename}` : finalFilename
}

export async function uploadFile(
    buffer: Buffer,
    filename: string,
    mimetype: string,
    folder?: string,
): Promise<{ url: string; path: string }> {
    try {
        await ensureBucketExists()

        // const uploadPath = generateUploadPath(filename, folder);
        const uploadPath = folder ? `${folder}/${filename}` : filename /* Gunakan folder jika ada */

        await retryOperation(() =>
            minioClient.putObject(BUCKET, uploadPath, buffer, buffer.length, { 'Content-Type': mimetype }),
        )

        const protocol = ENV.MINIO_USE_SSL === 'true' ? 'https' : 'http'
        const url = `${protocol}://${ENV.MINIO_ENDPOINT}/${BUCKET}/${uploadPath}`

        return {
            url,
            path: uploadPath,
        }
    } catch (error: any) {
        throw new Error(`Failed to upload file: ${error.message}`)
    }
}

export async function deleteFile(filename: string): Promise<void> {
    try {
        await retryOperation(() => minioClient.removeObject(BUCKET, filename))
    } catch (error: any) {
        throw new Error(`Failed to delete file: ${error.message}`)
    }
}

export async function getFileUrl(filename: string, expiryInSeconds = 3600): Promise<string> {
    try {
        return await retryOperation(() => minioClient.presignedGetObject(BUCKET, filename, expiryInSeconds))
    } catch (error: any) {
        throw new Error(`Failed to generate presigned URL: ${error.message}`)
    }
}

export async function getFileStream(filename: string): Promise<NodeJS.ReadableStream> {
    try {
        return await retryOperation(() => minioClient.getObject(BUCKET, filename))
    } catch (error: any) {
        throw new Error(`Failed to get file stream: ${error.message}`)
    }
}

export function generateCandidatePath(identityNumber: string, filename: string): string {
  /* Sanitasi NIK untuk menghindari karakter yang tidak valid */
  const sanitizedIdentityNumber = identityNumber.replace(/[^a-zA-Z0-9]/g, '_');
  
  /* Sanitasi nama file untuk menghindari karakter yang tidak valid */
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  
  /* Hasilkan path dengan format: recruitment/candidate/nik/filename */
  return `recruitment/candidates/${sanitizedIdentityNumber}/${sanitizedFilename}`;
}

export function generateSectionContentItemPath(sectionContentId: string, filename: string): string {
  /* Sanitasi nama file untuk menghindari karakter yang tidak valid */
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  
  /* Hasilkan path dengan format: recruitment/section-content-items/section-content-id/filename */
  return `recruitment/website/${sectionContentId}/${sanitizedFilename}`;
}
