import { createFormHook } from '@tanstack/react-form'
import {
  TextField,
  ComboBox,
  RadioGroup,
  CheckboxGroup,
  ListInput 
} from '@/components/ui'
import { fieldContext, formContext } from './formContext'

export const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    ComboBox,
    RadioGroup,
    CheckboxGroup,
    ListInput
  },
  formComponents: {},
})