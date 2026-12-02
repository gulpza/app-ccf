import { Spinner } from 'react-bootstrap';
import './Report.css';

const Placeholder = ({ icon, title, hint }) => (
  <div className="rp-panel rp-placeholder">
    <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
    <p className="rp-placeholder-title">{title}</p>
    <p className="rp-placeholder-hint">{hint}</p>
  </div>
);

// พื้นที่แสดงผล: กำลังโหลด / ผิดพลาด / ยังไม่ค้นหา / ไม่พบข้อมูล / ผลลัพธ์ (children)
function ReportResult({ loading, errorMessage, searched, isEmpty, children }) {
  if (loading) {
    return (
      <div className="rp-panel rp-placeholder" role="status">
        <Spinner animation="border" variant="success" />
        <p className="rp-placeholder-title">กำลังโหลดข้อมูล...</p>
        <p className="rp-placeholder-hint">อาจใช้เวลาสักครู่</p>
      </div>
    );
  }
  if (errorMessage) {
    return (
      <div className="alert alert-danger" role="alert">
        <i className="fa-solid fa-triangle-exclamation me-2" aria-hidden="true"></i>{errorMessage}
      </div>
    );
  }
  if (!searched) {
    return <Placeholder icon="fa-magnifying-glass" title="ยังไม่มีข้อมูลแสดง" hint="เลือกตัวกรองแล้วกด “ค้นหา”" />;
  }
  if (isEmpty) {
    return <Placeholder icon="fa-inbox" title="ไม่พบข้อมูล" hint="ลองเปลี่ยนวันที่หรือตัวกรองอื่น" />;
  }
  return children;
}

export default ReportResult;
