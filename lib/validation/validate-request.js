export function validateRequest({ schema, data, status = 400 }) {
  const result = schema.safeParse(data);

  if (!result.success) {
    const firstIssue = result.error?.issues?.[0];
    return {
      ok: false,
      status,
      error: firstIssue?.message || 'Datos invalidos',
      issues: result.error.issues
    };
  }

  return {
    ok: true,
    status,
    data: result.data
  };
}
