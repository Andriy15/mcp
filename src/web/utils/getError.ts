import { Fields } from '../types'

export const getError = (field: Fields, errors: Partial<Record<Fields, string>>) => errors?.[field] || ''
