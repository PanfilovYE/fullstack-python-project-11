import * as yup from 'yup'

yup.setLocale({
  mixed: {
    required: 'errors.required',
  },
  string: {
    url: 'errors.url',
  },
})

const schema = yup.object({
  url: yup.string().required().url(),
})

export default schema
