// ช่องเลือกในกล่องตัวกรอง options คือ [{ value, label }]
function ReportSelect({ id, label, value, onChange, placeholder, options, loading }) {
  return (
    <div>
      <label htmlFor={id} className="form-label">{label}</label>
      <select
        id={id}
        className="form-select"
        value={value}
        disabled={loading}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{loading ? 'กำลังโหลด...' : placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  );
}

export default ReportSelect;
