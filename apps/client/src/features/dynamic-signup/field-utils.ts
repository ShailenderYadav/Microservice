import { FormField, SignupValues } from './types';

export function fieldKey(field: FormField) {
  return `field_${field.id}`;
}

export function getDefaultValue(field: FormField) {
  if (!field.defaultValue) {
    return '';
  }

  const options = field.listOfValues1 ?? [];
  const defaultIndex = Number(field.defaultValue);
  if (options.length && Number.isInteger(defaultIndex) && defaultIndex > 0 && defaultIndex <= options.length) {
    return options[defaultIndex - 1];
  }

  return field.defaultValue;
}

export function buildDefaultValues(schema: FormField[]): SignupValues {
  return schema.reduce<SignupValues>((values, field) => {
    values[fieldKey(field)] = getDefaultValue(field);
    return values;
  }, {});
}

export function labelFor(field: FormField) {
  return field.required ? `${field.name} *` : field.name;
}
