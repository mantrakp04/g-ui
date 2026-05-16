import { createDb } from './index'

createDb({ migrate: true })
console.log('migrations applied')
