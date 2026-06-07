import { Priority, PropertyType, RequestStatus, RequestType } from './types'
import * as Yup from 'yup'

export const validationSchema = Yup.object().shape({
  clientName: Yup.string()
    .min(2, 'Ім\'я повинно містити мінімум 2 символи')
    .max(100, 'Ім\'я занадто довге')
    .required('Ім\'я клієнта обов\'язкове'),
  clientEmail: Yup.string()
    .email('Введіть коректний email')
    .required('Email обов\'язковий'),
  clientPhone: Yup.string()
    .min(10, 'Телефон занадто короткий')
    .max(20, 'Телефон занадто довгий')
    .required('Телефон обов\'язковий'),
  requestType: Yup.string()
    .oneOf(Object.values(RequestType))
    .required('Тип запиту обов\'язковий'),
  propertyType: Yup.string()
    .oneOf(Object.values(PropertyType))
    .required('Тип нерухомості обов\'язковий'),
  description: Yup.string()
    .min(10, 'Опис повинен містити мінімум 10 символів')
    .max(1000, 'Опис занадто довгий')
    .required('Опис запиту обов\'язковий'),
  status: Yup.string()
    .oneOf(Object.values(RequestStatus))
    .required('Статус обов\'язковий'),
  priority: Yup.string()
    .oneOf(Object.values(Priority))
    .required('Пріоритет обов\'язковий'),
})
