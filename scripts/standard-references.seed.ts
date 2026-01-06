import dotenv from 'dotenv'
dotenv.config({ path: '.env' })

import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

// Data untuk Religion
const religionData = [
    {
        code: 'ISLAM',
        value1: 'Islam',
        value2: 'Muslim',
        description: 'Islamic religion',
    },
    {
        code: 'PROTESTAN',
        value1: 'Protestan',
        value2: 'Protestan',
        description: 'Protestan religion',
    },
    {
        code: 'KATOLIK',
        value1: 'Katolik',
        value2: 'Katolik',
        description: 'Katolik religion',
    },
    {
        code: 'HINDU',
        value1: 'Hindu',
        value2: 'Hindu',
        description: 'Hindu religion',
    },
    {
        code: 'BUDDHA',
        value1: 'Buddha',
        value2: 'Buddhist',
        description: 'Buddhist religion',
    },
    {
        code: 'KONGHUCU',
        value1: 'Konghucu',
        value2: 'Konghucu',
        description: 'Konghucu religion',
    },
]

// Data untuk Marital Status
const maritalStatusData = [
    {
        code: 'BELUM MENIKAH',
        value1: 'Belum Menikah',
        value2: 'Belum Menikah',
        description: 'Single/Unmarried',
    },
    {
        code: 'MENIKAH',
        value1: 'Menikah',
        value2: 'Menikah',
        description: 'Menikah',
    },
    {
        code: 'CERAI',
        value1: 'Cerai',
        value2: 'Cerai',
        description: 'Cerai',
    },
    {
        code: 'JANDA/DUDA',
        value1: 'Janda/Duda',
        value2: 'Janda/Duda',
        description: 'Janda/Duda',
    },
]

// Data untuk Education Level
const educationLevelData = [
    {
        code: 'SD',
        value1: 'SD',
        value2: 'Sekolah Dasar',
        description: 'Elementary School',
    },
    {
        code: 'SMP',
        value1: 'SMP',
        value2: 'Sekolah Menengah Pertama',
        description: 'Junior High School',
    },
    {
        code: 'SMA',
        value1: 'SMA',
        value2: 'Sekolah Menengah Atas',
        description: 'Senior High School',
    },
    {
        code: 'SMK',
        value1: 'SMK',
        value2: 'Sekolah Menengah Kejuruan',
        description: 'Vocational High School',
    },
    {
        code: 'D1',
        value1: 'D1',
        value2: 'Diploma 1',
        description: 'Diploma 1',
    },
    {
        code: 'D2',
        value1: 'D2',
        value2: 'Diploma 2',
        description: 'Diploma 2',
    },
    {
        code: 'D3',
        value1: 'D3',
        value2: 'Diploma 3',
        description: 'Diploma 3',
    },
    {
        code: 'D4',
        value1: 'D4',
        value2: 'Diploma 4',
        description: 'Diploma 4',
    },
    {
        code: 'S1',
        value1: 'S1',
        value2: 'Sarjana',
        description: 'Bachelor Degree',
    },
    {
        code: 'S2',
        value1: 'S2',
        value2: 'Magister',
        description: 'Master Degree',
    },
    {
        code: 'S3',
        value1: 'S3',
        value2: 'Doktor',
        description: 'Doctoral Degree',
    },
]

// Data untuk Gender
const genderData = [
    {
        code: 'LAKI-LAKI',
        value1: 'Laki-Laki',
        value2: 'Laki-laki',
        description: 'Laki-laki gender',
    },
    {
        code: 'PEREMPUAN',
        value1: 'Perempuan',
        value2: 'Perempuan',
        description: 'Perempuan gender',
    },
]

// Data untuk Employee Status
const employeeStatus = [
    {
        code: 'FULLTIME',
        value1: 'Full Time',
        value2: 'Full Time',
        description: 'Full Time status',
    },
    {
        code: 'OUTSOURCING',
        value1: 'Outsourcing',
        value2: 'Outsourcing',
        description: 'Outsourcing status',
    },
]

// Data untuk Employee Status
const recruitmentProcessStatus = [
    {
        code: 'REGISTRASI',
        value1: 'Registrasi',
        value2: 'Registrasi',
        description: 'Registrasi Employee Recruitment status',
    },
    {
        code: 'SELEKSI ADMINISTRASI',
        value1: 'Seleksi Administrasi',
        value2: 'Seleksi Administrasi',
        description: 'Seleksi Administrasi Employee Recruitment status',
    },
    {
        code: 'PENGUMUMAN SELEKSI ADMINISTRASI',
        value1: 'Pengumuman Seleksi Administrasi',
        value2: 'Pengumuman Seleksi Administrasi',
        description: 'Pengumuman Seleksi Administrasi Employee Recruitment status',
    },
    {
        code: 'SELEKSI KOMPETENSI DASAR',
        value1: 'Seleksi Kompetensi Dasar',
        value2: 'Seleksi Kompetensi Dasar',
        description: 'Seleksi Kompetensi Dasar Employee Recruitment status',
    },
    {
        code: 'PENGUMUMAN SELEKSI KOMPETENSI DASAR',
        value1: 'Pengumuman Seleksi Kompetensi Dasar',
        value2: 'Pengumuman Seleksi Kompetensi Dasar',
        description: 'Pengumuman Seleksi Kompetensi Dasar Employee Recruitment status',
    },
    {
        code: 'SELEKSI KOMPETENSI BIDANG',
        value1: 'Seleksi Kompetensi Bidang',
        value2: 'Seleksi Kompetensi Bidang',
        description: 'Seleksi Kompetensi Bidang Employee Recruitment status',
    },
    {
        code: 'PENGUMUMAN SELEKSI KOMPETENSI BIDANG',
        value1: 'Pengumuman Seleksi Kompetensi Bidang',
        value2: 'Pengumuman Seleksi Kompetensi Bidang',
        description: 'Pengumuman Seleksi Kompetensi Bidang Employee Recruitment status',
    },
    {
        code: 'WAWANCARA',
        value1: 'Wawancara',
        value2: 'Wawancara',
        description: 'Wawancara Employee Recruitment status',
    },
    {
        code: 'PENGUMUMAN AKHIR',
        value1: 'Pengumuman Akhir',
        value2: 'Pengumuman Akhir',
        description: 'Pengumuman Akhir Employee Recruitment status',
    },
]

const jobApllicationStatus = [
    {
        code: 'LOLOS VERIFIKASI ADMINISTRASI',
        value1: 'Lolos Verifikasi Administrasi',
        value2: 'Lolos Verifikasi Administrasi',
        description: 'Lolos Verifikasi Administrasi Job Application status',
    },
    {
        code: 'TIDAK LOLOS VERIFIKASI ADMINISTRASI',
        value1: 'Tidak Lolos Verifikasi Administrasi',
        value2: 'Tidak Lolos Verifikasi Administrasi',
        description: 'Tidak Lolos Verifikasi Administrasi Job Application status',
    },
    {
        code: 'LOLOS SELEKSI KOMPETENSI DASAR',
        value1: 'Lolos Seleksi Kompetensi Dasar',
        value2: 'Lolos Seleksi Kompetensi Dasar',
        description: 'Lolos Seleksi Kompetensi Dasar Job Application status',
    },
    {
        code: 'TIDAK LOLOS SELEKSI KOMPETENSI DASAR',
        value1: 'Tidak Lolos Seleksi Kompetensi Dasar',
        value2: 'Tidak Lolos Seleksi Kompetensi Dasar',
        description: 'Tidak Lolos Seleksi Kompetensi Dasar Job Application status',
    },
    {
        code: 'LOLOS SELEKSI KOMPETENSI BIDANG',
        value1: 'Lolos Seleksi Kompetensi Bidang',
        value2: 'Lolos Seleksi Kompetensi Bidang',
        description: 'Lolos Seleksi Kompetensi Bidang Job Application status',
    },
    {
        code: 'TIDAK LOLOS SELEKSI KOMPETENSI BIDANG',
        value1: 'Tidak Lolos Seleksi Kompetensi Bidang',
        value2: 'Tidak Lolos Seleksi Kompetensi Bidang',
        description: 'Tidak Lolos Seleksi Kompetensi Bidang Job Application status',
    },
    {
        code: 'LOLOS PENERIMAAN PEGAWAI',
        value1: 'Lolos Penerimaan Pegawai',
        value2: 'Lolos Penerimaan Pegawai',
        description: 'Lolos Penerimaan Pegawai Job Application status',
    },
    {
        code: 'TIDAK LOLOS PENERIMAAN PEGAWAI',
        value1: 'Tidak Lolos Penerimaan Pegawai',
        value2: 'Tidak Lolos Penerimaan Pegawai',
        description: 'Tidak Lolos Penerimaan Pegawai Job Application status',
    },
    {
        code: 'TIDAK LOLOS SELEKSI',
        value1: 'Tidak Lolos Seleksi',
        value2: 'Tidak Lolos Seleksi',
        description: 'Tidak Lolos Seleksi Job Application status',
    },
    {
        code: 'PROSES BANDING',
        value1: 'Proses Banding',
        value2: 'Proses Banding',
        description: 'Proses Banding Job Application status',
    },
]

// Data untuk Document Type
const documentTypeData = [
    {
        code: 'IJAZAH',
        value1: 'Ijazah',
        value2: 'Ijazah',
        description: 'Certificate of graduation',
    },
    {
        code: 'KTP',
        value1: 'KTP',
        value2: 'Kartu Tanda Penduduk',
        description: 'Indonesian Identity Card',
    },
    {
        code: 'PASSPHOTO',
        value1: 'Pas Photo',
        value2: 'Pas Photo',
        description: 'Passport-style photograph',
    },
]

async function main() {
    console.log('Starting seeder standard references...')

    // Clear existing standard references data
    await prisma.standard_reference_details.deleteMany({})
    await prisma.standard_references.deleteMany({})

    // Create Religion standard reference
    const religionRef = await prisma.standard_references.create({
        data: {
            code: 'RELIGION',
            name: 'Religion',
            description: 'Religious affiliations',
            status: 1,
        },
    })

    // Create religion details using loop
    const religionDetails = await Promise.all(
        religionData.map((item) =>
            prisma.standard_reference_details.create({
                data: {
                    standard_reference_id: religionRef.id,
                    code: item.code,
                    value1: item.value1,
                    value2: item.value2,
                    description: item.description,
                    status: 1,
                },
            }),
        ),
    )

    // Create Employee Status standard reference
    const employeeStatusRef = await prisma.standard_references.create({
        data: {
            code: 'RECRUITMENT_EMPLOYEE',
            name: 'Recruitment Employee',
            description: 'Recruitment Employee',
            status: 1,
        },
    })

    // Create Employee Status details using loop
    const employeeStatusDetails = await Promise.all(
        employeeStatus.map((item) =>
            prisma.standard_reference_details.create({
                data: {
                    standard_reference_id: employeeStatusRef.id,
                    code: item.code,
                    value1: item.value1,
                    value2: item.value2,
                    description: item.description,
                    status: 1,
                },
            }),
        ),
    )

    // Create Employee Status standard reference
    const recruitmentProcessStatusRef = await prisma.standard_references.create({
        data: {
            code: 'RECRUITMENT_EMPLOYEE_PROCESS_STATUS',
            name: 'Recruitment Employee Process Status',
            description: 'Recruitment Employee Process Status',
            status: 1,
        },
    })

    // Create Employee Status details using loop
    const recruitmentProcessStatusDetails = await Promise.all(
        recruitmentProcessStatus.map((item) =>
            prisma.standard_reference_details.create({
                data: {
                    standard_reference_id: recruitmentProcessStatusRef.id,
                    code: item.code,
                    value1: item.value1,
                    value2: item.value2,
                    description: item.description,
                    status: 1,
                },
            }),
        ),
    )

    const jobApllicationStatusRef = await prisma.standard_references.create({
        data: {
            code: 'JOB_APPLICATION_STATUS',
            name: 'Job Application Status',
            description: 'Job Application Status',
            status: 1,
        },
    })

    const jobApllicationStatusDetails = await Promise.all(
        jobApllicationStatus.map((item) =>
            prisma.standard_reference_details.create({
                data: {
                    standard_reference_id: jobApllicationStatusRef.id,
                    code: item.code,
                    value1: item.value1,
                    value2: item.value2,
                    description: item.description,
                    status: 1,
                },
            }),
        ),
    )

    // Create Marital Status standard reference
    const maritalStatusRef = await prisma.standard_references.create({
        data: {
            code: 'MARITAL_STATUS',
            name: 'Marital Status',
            description: 'Marital status options',
            status: 1,
        },
    })

    // Create marital status details using loop
    const maritalStatusDetails = await Promise.all(
        maritalStatusData.map((item) =>
            prisma.standard_reference_details.create({
                data: {
                    standard_reference_id: maritalStatusRef.id,
                    code: item.code,
                    value1: item.value1,
                    value2: item.value2,
                    description: item.description,
                    status: 1,
                },
            }),
        ),
    )

    // Create Education Level standard reference
    const educationLevelRef = await prisma.standard_references.create({
        data: {
            code: 'EDUCATION_LEVEL',
            name: 'Education Level',
            description: 'Educational qualification levels',
            status: 1,
        },
    })

    // Create education level details using loop
    const educationLevelDetails = await Promise.all(
        educationLevelData.map((item) =>
            prisma.standard_reference_details.create({
                data: {
                    standard_reference_id: educationLevelRef.id,
                    code: item.code,
                    value1: item.value1,
                    value2: item.value2,
                    description: item.description,
                    status: 1,
                },
            }),
        ),
    )

    // Create Gender standard reference
    const genderRef = await prisma.standard_references.create({
        data: {
            code: 'GENDER',
            name: 'Gender',
            description: 'Gender options',
            status: 1,
        },
    })

    // Create gender details using loop
    const genderDetails = await Promise.all(
        genderData.map((item) =>
            prisma.standard_reference_details.create({
                data: {
                    standard_reference_id: genderRef.id,
                    code: item.code,
                    value1: item.value1,
                    value2: item.value2,
                    description: item.description,
                    status: 1,
                },
            }),
        ),
    )

    // Create Document Type standard reference
    const documentTypeRef = await prisma.standard_references.create({
        data: {
            code: 'DOCUMENT_TYPE',
            name: 'Document Type',
            description: 'Types of documents required',
            status: 1,
        },
    })

    // Create document type details using loop
    const documentTypeDetails = await Promise.all(
        documentTypeData.map((item) =>
            prisma.standard_reference_details.create({
                data: {
                    standard_reference_id: documentTypeRef.id,
                    code: item.code,
                    value1: item.value1,
                    value2: item.value2,
                    description: item.description,
                    status: 1,
                },
            }),
        ),
    )

    console.log('Standard References seed completed:')
    console.log('\n')
    console.log('Religion Reference:', religionRef.code)
    console.log('Religion Details:', religionDetails.length, 'items')
    console.log('\n')
    console.log('Marital Status Reference:', maritalStatusRef.code)
    console.log('Marital Status Details:', maritalStatusDetails.length, 'items')
    console.log('\n')
    console.log('Education Level Reference:', educationLevelRef.code)
    console.log('Education Level Details:', educationLevelDetails.length, 'items')
    console.log('\n')
    console.log('Gender Reference:', genderRef.code)
    console.log('Gender Details:', genderDetails.length, 'items')
    console.log('\n')
    console.log('Employee Status Reference:', employeeStatusRef.code)
    console.log('Employee Status Details:', employeeStatusDetails.length, 'items')
    console.log('\n')
    console.log('Recruitment Employee Process Status Reference:', recruitmentProcessStatusRef.code)
    console.log('Recruitment Employee Process Status Details:', recruitmentProcessStatusDetails.length, 'items')
    console.log('\n')
    console.log('Job Application Status Reference:', jobApllicationStatusRef.code)
    console.log('Job Application Status Details:', jobApllicationStatusDetails.length, 'items')
    console.log('\n')
    console.log('Document Type Reference:', documentTypeRef.code)
    console.log('Document Type Details:', documentTypeDetails.length, 'items')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
