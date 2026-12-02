import './Report.css';

// กรอบตารางรายงาน: หัวตาราง แถวรวม และคอลัมน์แรกค้างอยู่กับที่
const ReportTable = ({ className = '', children }) => (
  <div className="rp-panel rp-table-wrap">
    <table className={`rp-table ${className}`}>{children}</table>
  </div>
);

export default ReportTable;
