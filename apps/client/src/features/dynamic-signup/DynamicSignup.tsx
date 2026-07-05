'use client';

import SaveIcon from '@mui/icons-material/Save';
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { DynamicField } from './DynamicField';
import { FormDesigner } from './FormDesigner';
import { buildDefaultValues, fieldKey } from './field-utils';
import { readSchema, readSubmissions, saveSchema, saveSubmissions } from './storage';
import { FormField, SignupValues, StoredSubmission } from './types';

export function DynamicSignup() {
  const [schema, setSchema] = useState<FormField[]>([]);
  const [submissions, setSubmissions] = useState<StoredSubmission[]>([]);
  const [saved, setSaved] = useState(false);
  const defaultValues = useMemo(() => buildDefaultValues(schema), [schema]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<SignupValues>({
    defaultValues,
    mode: 'onBlur'
  });

  useEffect(() => {
    setSchema(readSchema());
    setSubmissions(readSubmissions());
  }, []);

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const updateSchema = (nextSchema: FormField[]) => {
    setSchema(nextSchema);
    saveSchema(nextSchema);
  };

  const onSubmit = (values: SignupValues) => {
    const nextSubmissions = [
      {
        id: crypto.randomUUID(),
        values,
        submittedAt: new Date().toISOString()
      },
      ...submissions
    ];
    setSubmissions(nextSubmissions);
    saveSubmissions(nextSubmissions);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  };

  return (
    <Box sx={{ minHeight: '100vh', py: { xs: 3, md: 5 } }}>
      <Container maxWidth="xl">
        <Stack spacing={3}>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={2}>
            <Box>
              <Typography variant="h1">Dynamic Signup Form</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                JSON driven components with validation and browser persistence.
              </Typography>
            </Box>
            <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
              <Chip label={`${schema.length} fields`} color="primary" variant="outlined" />
              <Chip label={`${submissions.length} submissions`} color="secondary" variant="outlined" />
            </Stack>
          </Stack>

          {saved && <Alert severity="success">Submission saved locally.</Alert>}

          <Grid container spacing={3} alignItems="flex-start">
            <Grid item xs={12} lg={7}>
              <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, border: '1px solid #d9e1ee' }}>
                <Stack spacing={2.5} component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                  <Typography variant="h2">Signup</Typography>
                  {schema.map((field) => (
                    <DynamicField key={field.id} field={field} control={control} errors={errors} />
                  ))}
                  <Button type="submit" variant="contained" size="large" startIcon={<SaveIcon />} sx={{ alignSelf: 'flex-start' }}>
                    Save signup
                  </Button>
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} lg={5}>
              <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, border: '1px solid #d9e1ee' }}>
                <FormDesigner schema={schema} onChange={updateSchema} />
              </Paper>
            </Grid>
          </Grid>

          <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, border: '1px solid #d9e1ee', overflowX: 'auto' }}>
            <Stack spacing={2}>
              <Typography variant="h2">Saved submissions</Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Submitted</TableCell>
                    {schema.map((field) => (
                      <TableCell key={field.id}>{field.name}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {submissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell>{new Date(submission.submittedAt).toLocaleString()}</TableCell>
                      {schema.map((field) => (
                        <TableCell key={field.id}>{submission.values[fieldKey(field)] ?? '-'}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                  {!submissions.length && (
                    <TableRow>
                      <TableCell colSpan={schema.length + 1}>No submissions saved yet.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Stack>
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
}
