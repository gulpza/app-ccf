import { Link } from 'react-router-dom';
import Enum from '../Helpper/Enum';
import './Report.css';

// ส่วนหัวหน้ารายงานแถวเดียว: ปุ่มกลับชิดซ้าย โลโก้กับชื่อหน้าอยู่กึ่งกลาง
const ReportHeader = ({ title }) => (
  <header className="rp-header">
    <Link to="/home" className="rp-back">
      <i className="fa-solid fa-arrow-left" aria-hidden="true"></i> หน้าหลัก
    </Link>
    <div className="rp-title">
      <Link to="/home" className="rp-logo" title="กลับหน้าหลัก">
        <img src={Enum.URL_LOGO} alt="กลับหน้าหลัก" />
      </Link>
      <h1>{title}</h1>
    </div>
  </header>
);

export default ReportHeader;
