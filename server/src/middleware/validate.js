export function validate(schema) {
  return (req, res, next) => {
    const errors = [];
    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];
      for (const rule of rules) {
        if (rule === 'required' && (!value || (typeof value === 'string' && !value.trim()))) {
          errors.push(`${field} is required`);
          break;
        }
        if (rule === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.push(`${field} must be a valid email`);
        }
        if (rule === 'minlength:6' && value && value.length < 6) {
          errors.push(`${field} must be at least 6 characters`);
        }
      }
    }
    if (errors.length) {
      return res.status(400).json({ message: errors[0] });
    }
    next();
  };
}
