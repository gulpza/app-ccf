import moment from 'moment';
import './Report.css';

// ช่วงวันที่ด่วน: นับย้อนจากวันนี้
const RANGE_PRESETS = [
  { label: 'วันนี้', from: 0, to: 0 },
  { label: 'เมื่อวาน', from: 1, to: 1 },
  { label: '7 วันล่าสุด', from: 6, to: 0 },
  { label: '30 วันล่าสุด', from: 29, to: 0 },
];
// หน้าที่เลือกได้วันเดียว
const SINGLE_PRESETS = RANGE_PRESETS.slice(0, 2);

const daysAgo = (days) => moment().subtract(days, 'days').format('YYYY-MM-DD');

// กล่องตัวกรองของหน้ารายงาน ถ้าไม่ส่ง setEndDate จะเป็นแบบเลือกวันเดียว
// children คือช่องกรองอื่นๆ ต่อจากช่องวันที่
function ReportFilter({
  startDate, setStartDate, startLabel = 'วันที่เริ่ม',
  endDate, setEndDate, endLabel = 'สิ้นสุด',
  onSearch, onReset, loading, disabled, children,
}) {
  const isRange = Boolean(setEndDate);
  const invalidRange = Boolean(isRange && startDate && endDate && startDate > endDate);
  const searchDisabled = loading || disabled || !startDate || (isRange && !endDate) || invalidRange;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!searchDisabled) onSearch();
  };

  return (
    <form className="rp-panel rp-filter" onSubmit={handleSubmit}>
      <div className="rp-presets">
        {(isRange ? RANGE_PRESETS : SINGLE_PRESETS).map((preset) => {
          const from = daysAgo(preset.from);
          const to = daysAgo(preset.to);
          const active = startDate === from && (!isRange || endDate === to);
          return (
            <button
              key={preset.label}
              type="button"
              className={`btn btn-sm rounded-pill ${active ? 'btn-success' : 'btn-outline-secondary'}`}
              aria-pressed={active}
              onClick={() => {
                setStartDate(from);
                if (isRange) setEndDate(to);
              }}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="rp-fields">
        <div>
          <label htmlFor="startDate" className="form-label">{startLabel}</label>
          <input
            type="date"
            id="startDate"
            className="form-control"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        {isRange && (
          <div>
            <label htmlFor="endDate" className="form-label">{endLabel}</label>
            <input
              type="date"
              id="endDate"
              className={`form-control ${invalidRange ? 'is-invalid' : ''}`}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        )}
        {children}
      </div>

      {invalidRange && <p className="rp-warning">วันที่เริ่มต้องไม่เกินวันที่สิ้นสุด</p>}

      <div className="rp-actions">
        <button type="button" className="btn btn-light border" onClick={onReset} disabled={loading}>
          <i className="fa-solid fa-rotate-left me-2" aria-hidden="true"></i>รีเซ็ต
        </button>
        <button type="submit" className="btn btn-success rp-search" disabled={searchDisabled}>
          <i className="fa-solid fa-magnifying-glass me-2" aria-hidden="true"></i>ค้นหา
        </button>
      </div>
    </form>
  );
}

export default ReportFilter;
