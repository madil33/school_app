import React from 'react';

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationRules {
  [key: string]: ((value: any) => string | null)[];
}

export const validators = {
  required: (value: any, fieldName: string = 'Dieses Feld') => 
    !value || (typeof value === 'string' && !value.trim()) 
      ? `${fieldName} ist erforderlich` 
      : null,

  email: (value: string) => {
    if (!value) return null;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return !emailRegex.test(value) ? 'Ungültiges E-Mail Format' : null;
  },

  minLength: (min: number) => (value: string) =>
    value && value.trim().length < min
      ? `Mindestens ${min} Zeichen erforderlich`
      : null,

  maxLength: (max: number) => (value: string) =>
    value && value.trim().length > max
      ? `Maximal ${max} Zeichen erlaubt`
      : null,

  pattern: (regex: RegExp, message: string) => (value: string) =>
    value && !regex.test(value) ? message : null,

  numeric: (value: any) =>
    value && isNaN(Number(value)) ? 'Nur Zahlen erlaubt' : null,

  custom: (fn: (value: any) => boolean, message: string) => (value: any) =>
    !fn(value) ? message : null,
};

export const useFormValidation = <T extends Record<string, any>>(
  initialValues: T,
  rules: ValidationRules
) => {
  const [values, setValues] = React.useState<T>(initialValues);
  const [errors, setErrors] = React.useState<ValidationError[]>([]);
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});

  const validateField = (fieldName: string, value: any): string | null => {
    if (!rules[fieldName]) return null;

    for (const rule of rules[fieldName]) {
      const error = rule(value);
      if (error) return error;
    }
    return null;
  };

  const validateAll = (): boolean => {
    const newErrors: ValidationError[] = [];

    Object.keys(rules).forEach((fieldName) => {
      const error = validateField(fieldName, values[fieldName as keyof T]);
      if (error) {
        newErrors.push({ field: fieldName, message: error });
      }
    });

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev) =>
        prev.filter((e) => e.field !== name).concat(error ? { field: name, message: error } : [])
      );
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));

    const error = validateField(name, value);
    setErrors((prev) =>
      prev.filter((e) => e.field !== name).concat(error ? { field: name, message: error } : [])
    );
  };

  const reset = () => {
    setValues(initialValues);
    setErrors([]);
    setTouched({});
  };

  const getFieldError = (fieldName: string): string | null => {
    const error = errors.find((e) => e.field === fieldName);
    return error ? error.message : null;
  };

  const hasFieldError = (fieldName: string): boolean =>
    touched[fieldName] && Boolean(getFieldError(fieldName));

  return {
    values,
    setValues,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateField,
    validateAll,
    reset,
    getFieldError,
    hasFieldError,
  };
};

// Validation Helper Component
export const FormFieldError: React.FC<{ message?: string | null }> = ({ message }) => {
  if (!message) return null;
  return <div className="text-red-500 text-sm mt-1">{message}</div>;
};
