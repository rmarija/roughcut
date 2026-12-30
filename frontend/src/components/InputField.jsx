import './InputField.css'

function InputField({
  label,
  error = '',
  multiline = false,
  required = true,
  ...inputProps
}) {
  const Field = multiline ? 'textarea' : 'input'

  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <Field className="field-input" required={required} {...inputProps} />
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}

export default InputField