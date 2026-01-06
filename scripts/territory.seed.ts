import * as fs from 'fs'
import * as readline from 'readline'
import { PrismaClient } from '@prisma/client'
import { v4 as uuidv4 } from 'uuid'

const prisma = new PrismaClient()

type Row = { code: string; name: string }

async function main() {
    const fileStream = fs.createReadStream('assets/territory/location.txt')
    const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity })
    console.log('Mulai seeder wilayah...')

    const provinces: Row[] = []
    const cities: Row[] = []
    const districts: Row[] = []
    const villages: Row[] = []

    for await (const line of rl) {
        const clean = line.replace(/[(')]/g, '').replace(/,$/, '').trim()
        if (!clean) continue
        const [code, name] = clean.split(',', 2).map((s) => s.trim())

        if (/^\d{2}$/.test(code)) {
            provinces.push({ code, name })
        } else if (/^\d{2}\.\d{2}$/.test(code)) {
            cities.push({ code, name })
        } else if (/^\d{2}\.\d{2}\.\d{2}$/.test(code)) {
            districts.push({ code, name })
        } else if (/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/.test(code)) {
            villages.push({ code, name })
        }
    }

    /* Mapping kode ke UUID */
    const provMap = new Map<string, string>()
    const cityMap = new Map<string, string>()
    const districtMap = new Map<string, string>()

    /* Kosongkan tabel */
    await prisma.villages.deleteMany({})
    await prisma.districts.deleteMany({})
    await prisma.cities.deleteMany({})
    await prisma.provinces.deleteMany({})

    console.log('Menghapus data...')
    console.log('Mengisi data...')
    /* Insert provinsi */
    for (const { code, name } of provinces) {
        const id = uuidv4()
        await prisma.provinces.create({ data: { id, code, name } })
        provMap.set(code, id)
    }

    /* Insert kabupaten/kota */
    for (const { code, name } of cities) {
        const provCode = code.split('.').slice(0, 1).join('')
        const province_id = provMap.get(provCode)
        if (!province_id) {
            console.log('Provinsi tidak ditemukan untuk kota:', code, name)
            continue
        }
        const id = uuidv4()
        await prisma.cities.create({ data: { id, code, name, province_id } })
        cityMap.set(code, id)
    }

    /* Insert kecamatan */
    for (const { code, name } of districts) {
        const cityCode = code.split('.').slice(0, 2).join('.')
        const city_id = cityMap.get(cityCode)
        if (!city_id) {
            console.log('Kota tidak ditemukan untuk kecamatan:', code, name)
            continue
        }
        const id = uuidv4()
        await prisma.districts.create({ data: { id, code, name, city_id } })
        districtMap.set(code, id)
    }

    /* Insert desa */
    for (const { code, name } of villages) {
        const districtCode = code.split('.').slice(0, 3).join('.')
        const district_id = districtMap.get(districtCode)
        if (!district_id) {
            console.log('Kecamatan tidak ditemukan untuk desa:', code, name)
            continue
        }
        const id = uuidv4()
        await prisma.villages.create({ data: { id, code, name, district_id } })
    }

    console.log('Seeder wilayah selesai!')
}

main()
    .catch((e) => {
        console.error('Error seeding wilayah:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
