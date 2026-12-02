import { Link } from 'react-router-dom';
import './Dashboard.css';

const formatThaiDate = (d) => {
  const dd = d.getDate().toString().padStart(2, '0');
  const mm = (d.getMonth() + 1).toString().padStart(2, '0');
  return `${dd}-${mm}-${d.getFullYear() + 543}`;
};

// หน้าตาที่ใช้ร่วมกันของ dashboard: หัวจอ ตาราง และตัวเลขหน้า
// การเลื่อนหน้าและโหลดข้อมูลอยู่ในตารางแต่ละตัว ที่นี่แสดงผลอย่างเดียว
const DashboardLayout = ({
  title, logoUrl, date, updatedAt, isLoading,
  currentPage, totalPages, onPageChange, children,
}) => (
  <div className="db-page">
    <header className="db-header">
      <Link to="/home" className="db-back">
        <i className="fa-solid fa-arrow-left" aria-hidden="true"></i> หน้าหลัก
      </Link>
      <div className="db-title">
        {logoUrl && (
          <Link to="/home" title="กลับหน้าหลัก">
            <img src={logoUrl} alt="กลับหน้าหลัก" />
          </Link>
        )}
        <h1>{title}</h1>
      </div>
      <div className="db-meta">
        <span className="db-date">
          <i className="fa-solid fa-calendar-days" aria-hidden="true"></i>
          ข้อมูลล่าสุด: วันที่ {formatThaiDate(date)}
        </span>
        <span>
          <i className="fa-solid fa-clock" aria-hidden="true"></i>
          อัพเดท:{' '}
          {isLoading ? (
            <span className="spinner-border spinner-border-sm" role="status">
              <span className="visually-hidden">Loading...</span>
            </span>
          ) : (
            updatedAt
          )}
        </span>
      </div>
    </header>

    <div className="db-panel db-table-wrap">
      <table className="db-table">{children}</table>
    </div>

    {totalPages > 1 && (
      <nav className="db-pager">
        <div className="db-progress">
          <div style={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}></div>
        </div>
        <div className="db-pages">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              type="button"
              className={`btn ${i === currentPage ? 'btn-success' : 'btn-outline-success'}`}
              aria-current={i === currentPage ? 'page' : undefined}
              onClick={() => onPageChange(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </nav>
    )}
  </div>
);

// แถวเมื่อไม่มีข้อมูล
export const DashboardEmpty = ({ colSpan }) => (
  <tr>
    <td colSpan={colSpan} className="db-empty">
      <i className="fa-solid fa-inbox" aria-hidden="true"></i>
      <div>ไม่พบข้อมูล</div>
    </td>
  </tr>
);

export default DashboardLayout;
