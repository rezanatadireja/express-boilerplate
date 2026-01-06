import webpush from 'web-push'

// Generate VAPID keys directly without importing WebPushService
const keys = webpush.generateVAPIDKeys()
console.log('VAPID_PUBLIC_KEY:', keys.publicKey)
console.log('VAPID_PRIVATE_KEY:', keys.privateKey)
console.log('\nCopy these values to your .env file:')
console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}`)
console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`)
console.log('VAPID_SUBJECT=mailto:your-email@example.com')
