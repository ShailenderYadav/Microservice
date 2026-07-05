'use client';

import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { defaultFormSchema } from '../../data/form-schema';
import { FormField, FieldType } from './types';

interface FormDesignerProps {
  schema: FormField[];
  onChange: (schema: FormField[]) => void;
}

const fieldTypes: FieldType[] = ['TEXT', 'LIST', 'RADIO'];

export function FormDesigner({ schema, onChange }: FormDesignerProps) {
  const updateField = (id: number, nextField: Partial<FormField>) => {
    onChange(schema.map((field) => (field.id === id ? { ...field, ...nextField } : field)));
  };

  const addField = () => {
    const nextId = Math.max(...schema.map((field) => field.id), 0) + 1;
    onChange([
      ...schema,
      {
        id: nextId,
        name: 'New Field',
        fieldType: 'TEXT',
        defaultValue: '',
        required: false,
        minLength: 0,
        maxLength: 80
      }
    ]);
  };

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2}>
        <Typography variant="h2">Form schema</Typography>
        <Stack direction="row" gap={1}>
          <Tooltip title="Add field">
            <IconButton color="primary" onClick={addField} aria-label="Add field">
              <AddIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Reset schema">
            <IconButton color="secondary" onClick={() => onChange(defaultFormSchema)} aria-label="Reset schema">
              <RestartAltIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {schema.map((field) => (
        <Box key={field.id} sx={{ border: '1px solid #d9e1ee', borderRadius: 2, p: 2 }}>
          <Stack spacing={2}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography fontWeight={700}>{field.name}</Typography>
              <Tooltip title="Remove field">
                <span>
                  <IconButton
                    aria-label={`Remove ${field.name}`}
                    disabled={schema.length <= 1}
                    onClick={() => onChange(schema.filter((item) => item.id !== field.id))}
                  >
                    <DeleteIcon />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
            <TextField label="Label" value={field.name} onChange={(event) => updateField(field.id, { name: event.target.value })} />
            <FormControl fullWidth>
              <InputLabel>Field type</InputLabel>
              <Select
                label="Field type"
                value={field.fieldType}
                onChange={(event) => updateField(field.id, { fieldType: event.target.value as FieldType })}
              >
                {fieldTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Default value"
              value={field.defaultValue ?? ''}
              onChange={(event) => updateField(field.id, { defaultValue: event.target.value })}
            />
            {field.fieldType !== 'TEXT' && (
              <TextField
                label="Options"
                value={(field.listOfValues1 ?? []).join(', ')}
                onChange={(event) =>
                  updateField(field.id, {
                    listOfValues1: event.target.value
                      .split(',')
                      .map((option) => option.trim())
                      .filter(Boolean)
                  })
                }
              />
            )}
            <Stack direction={{ xs: 'column', sm: 'row' }} gap={2}>
              <TextField
                label="Min length"
                type="number"
                value={field.minLength ?? 0}
                onChange={(event) => updateField(field.id, { minLength: Number(event.target.value) })}
              />
              <TextField
                label="Max length"
                type="number"
                value={field.maxLength ?? 100}
                onChange={(event) => updateField(field.id, { maxLength: Number(event.target.value) })}
              />
            </Stack>
            <FormControlLabel
              control={
                <Checkbox
                  checked={field.required}
                  onChange={(event) => updateField(field.id, { required: event.target.checked })}
                />
              }
              label="Required"
            />
          </Stack>
        </Box>
      ))}
      <Divider />
      <Button variant="contained" startIcon={<AddIcon />} onClick={addField}>
        Add component
      </Button>
    </Stack>
  );
}
