import Ajv, { type ErrorObject, type ValidateFunction } from 'ajv';

const ajv = new Ajv({ allErrors: true, strict: false });
const validatorCache = new WeakMap<object, ValidateFunction>();

const getValidator = (schema: object) => {
  if (!validatorCache.has(schema)) {
    validatorCache.set(schema, ajv.compile(schema));
  }
  return validatorCache.get(schema)!;
};

export interface SchemaValidationResult {
  valid: boolean;
  errors: ErrorObject[] | null | undefined;
}

export const validateSchema = (schema: object, data: unknown): SchemaValidationResult => {
  const validator = getValidator(schema);
  const valid = validator(data);
  return {
    valid: !!valid,
    errors: validator.errors,
  };
};

