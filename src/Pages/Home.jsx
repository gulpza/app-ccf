import { Link } from 'react-router-dom';
import Enum from '../Helpper/Enum';
import './Home.css';

const REPORTS = [
  { to: '/pick-daily-member-record', icon: 'fa-clipboard-list', title: 'จำนวนการเด็ดตามพนักงาน' },
  { to: '/pick-daily-farm', icon: 'fa-calendar-day', title: 'จำนวนการเด็ดแต่ละวัน' },
  { to: '/pick-daily-member-price', icon: 'fa-user', title: 'จำนวนการเด็ดแต่ละคนในแต่ละวัน' },
  { to: '/pick-daily-farm-veg', icon: 'fa-seedling', title: 'จำนวนของแต่ละไร่' },
  { to: '/daily-shipping', icon: 'fa-truck-fast', title: 'รายการส่งสินค้าประจำวัน' },
  { to: '/emp-sorting', icon: 'fa-chart-gantt', title: 'บันทึกพนักงานคัด' },
  { to: '/hair-rolling', icon: 'fa-wind', title: 'Hair Rolling' },
  { to: '/random-test', icon: 'fa-shuffle', title: 'สุ่มพนักงาน' },
  { to: '/random-test-pick', icon: 'fa-paper-plane', title: 'สุ่มพนักงานเด็ด' },
  { to: '/ranking', icon: 'fa-trophy', title: 'Ranking' },
  { to: '/yield', icon: 'fa-percent', title: 'Yield' },
  { to: '/farm-weight-report', icon: 'fa-truck', title: 'การจัดส่งผักจากไร่' },
  { to: '/foreign-matter', icon: 'fa-magnifying-glass', title: 'สิ่งแปลกปลอม' },
  { to: '/order-plan', icon: 'fa-file-lines', title: 'รายงานการส่งสินค้า By Plant' },
];

const DASHBOARDS = [
  { to: '/dashboard-pick-daily-member-price', icon: 'fa-money-bill-wave', title: 'รายงานคนเด็ดประจำวัน' },
  { to: '/dashboard-production-process-status', icon: 'fa-gears', title: 'รายงานสถานะผัก' },
  { to: '/dashboard-production-plan', icon: 'fa-calendar-check', title: 'แผนการผลิต' },
  { to: '/dashboard-veg-daily-plan', icon: 'fa-clipboard-check', title: 'แผนผักประจำวัน' },
];

const MenuSection = ({ title, icon, variant, items }) => (
  <section className={`home-section home-${variant}`}>
    <h2>
      <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
      {title}
      <span className="home-count">{items.length}</span>
    </h2>
    <ul className="home-grid">
      {items.map((item) => (
        <li key={item.to}>
          <Link to={item.to} className="home-card">
            <span className="home-icon">
              <i className={`fa-solid ${item.icon}`} aria-hidden="true"></i>
            </span>
            <span className="home-card-title">{item.title}</span>
            <i className="fa-solid fa-chevron-right home-arrow" aria-hidden="true"></i>
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

const Home = () => (
  <div className="home-page">
    <header className="home-header">
      <img src={Enum.URL_LOGO} alt="Company Logo" />
      <h1>ระบบรายงาน</h1>
      <p>เลือกรีพอร์ตที่ต้องการดูข้อมูล</p>
    </header>

    <MenuSection title="รายงานทั่วไป" icon="fa-clipboard-list" variant="report" items={REPORTS} />
    <MenuSection title="Dashboard" icon="fa-chart-line" variant="dashboard" items={DASHBOARDS} />
  </div>
);

export default Home;
