import * as yup from 'yup'

const schema = yup.object({
  url: yup
    .string()
    .required('Не должно быть пустым')
    .url('Ссылка должна быть валидным URL'),
})

export default schema
