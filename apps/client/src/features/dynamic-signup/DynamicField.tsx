'use client';

import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  MenuItem,
  Radio,
  RadioGroup,
  TextField
} from '@mui/material';
import { Controller, Control, FieldErrors } from 'react-hook-form';
import { fieldKey, labelFor } from './field-utils';
import { FormField, SignupValues } from './types';

interface DynamicFieldProps {
  field: FormField;
  control: Control<SignupValues>;
  errors: FieldErrors<SignupValues>;
}

export function DynamicField({ field, control, errors }: DynamicFieldProps) {
  const name = fieldKey(field);
  const errorMessage = errors[name]?.message?.toString();
  const rules = {
    required: field.required ? `${field.name} is required` : false,
    minLength: field.minLength
      ? {
          value: field.minLength,
          message: `${field.name} must be at least ${field.minLength} character(s)`
        }
      : undefined,
    maxLength: field.maxLength
      ? {
          value: field.maxLength,
          message: `${field.name} must be ${field.maxLength} characters or less`
        }
      : undefined,
    pattern:
      field.name.toLowerCase() === 'email'
        ? {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Enter a valid email address'
          }
        : undefined
  };

  if (field.fieldType === 'LIST') {
    return (
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field: input }) => (
          <TextField
            {...input}
            select
            label={labelFor(field)}
            error={Boolean(errorMessage)}
            helperText={errorMessage ?? ' '}
          >
            {(field.listOfValues1 ?? []).map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
    );
  }

  if (field.fieldType === 'RADIO') {
    return (
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field: input }) => (
          <FormControl error={Boolean(errorMessage)} fullWidth>
            <FormLabel>{labelFor(field)}</FormLabel>
            <RadioGroup {...input} row>
              {(field.listOfValues1 ?? []).map((option) => (
                <FormControlLabel key={option} value={option} control={<Radio />} label={option} />
              ))}
            </RadioGroup>
            <FormHelperText>{errorMessage ?? ' '}</FormHelperText>
          </FormControl>
        )}
      />
    );
  }

  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field: input }) => (
        <TextField
          {...input}
          label={labelFor(field)}
          error={Boolean(errorMessage)}
          helperText={errorMessage ?? ' '}
          inputProps={{
            minLength: field.minLength,
            maxLength: field.maxLength
          }}
        />
      )}
    />
  );
}
