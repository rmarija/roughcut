import './InputField.css'

function InputField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  error = '',
  required = true,
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input
        className="field-input"
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
      />
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}

export default InputField