import { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import DashboardLayout, { DashboardEmpty } from './DashboardLayout';

// แปลงข้อมูลให้แสดงตามรูปแบบใหม่: วันที่ส่ง, สถานที่ส่ง, รอบส่ง, Show ประเภทผัก, แผน, ผลิต, Process Bar
const processData = (data) => {
  return data
    .map(item => {
      const planAmount = Number(item['แผน'] || 0); // แผนที่กำหนด
      const actualAmount = Number(item['ส่งจริง'] || 0); // ส่งจริง

      return {
        farmName: item['สถานที่ส่ง'] || '',
        vegType: item['Show ประเภทผัก'] || '',
        planAmount: planAmount,
        actualAmount: actualAmount,
        status: item['สถานะการส่ง']
      };
    });
};


const STATUS_COLORS = {
  'รอส่ง': '#ffc107', // เหลือง
  'ส่งแล้ว': '#007bff', // น้ำเงิน
  'รับแล้ว': '#28a745', // เขียว
  'ยกเลิก': '#dc3545', // แดง
};

const TableDashboardVegDailyPlan = ({ data, onRefreshData, isLoading, startDate, logoUrl }) => {
  // console.log(data)
  const processedData = processData(data);
  const [currentPage, setCurrentPage] = useState(0);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date().toLocaleTimeString('th-TH'));
  const [lastFetchDate, setLastFetchDate] = useState(new Date());
  const rowsPerPage = 7;

  const totalPages = Math.ceil(processedData.length / rowsPerPage);
  const getCurrentPageData = () => {
    const startIndex = currentPage * rowsPerPage;
    return processedData.slice(startIndex, startIndex + rowsPerPage);
  };

  useEffect(() => {
    if (totalPages > 0) {
      const interval = setInterval(() => {
        // console.log('Process Status Page change interval: ', new Date().toLocaleTimeString('th-TH'));
        setCurrentPage(prev => {
          const next = (prev + 1) % totalPages;
          // เช็คว่าจะกลับไปหน้าแรกหรือไม่ (หมายถึงอยู่หน้าสุดท้าย)
          const isLastPage = prev === totalPages - 1;
          if (next === 0 && onRefreshData) {
            setLastFetchDate(new Date());
            onRefreshData(isLastPage); // ส่งข้อมูลว่าอยู่หน้าสุดท้ายหรือไม่
          }
          return next;
        });
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [totalPages, onRefreshData]);

  useEffect(() => {
    setCurrentPage(0);
    if (data.length > 0) {
      setLastUpdateTime(new Date().toLocaleTimeString('th-TH'));
      setLastFetchDate(new Date());
    }
  }, [data]);

  const currentPageData = getCurrentPageData();

  return (
    <DashboardLayout
      title="แผนผักประจำวัน"
      logoUrl={logoUrl}
      date={lastFetchDate || (startDate ? new Date(startDate) : new Date())}
      updatedAt={lastUpdateTime}
      isLoading={isLoading}
      currentPage={currentPage}
      totalPages={processedData.length > 0 ? totalPages : 0}
      onPageChange={setCurrentPage}
    >
      <thead>
        <tr>
          <th scope="col">ชื่อไร่</th>
          <th scope="col">ประเภทผัก</th>
          <th scope="col">แผน</th>
          <th scope="col">รับจริง</th>
          <th scope="col">สถานะการส่ง</th>
        </tr>
      </thead>
      <tbody>
        {currentPageData.map((item, index) => (
          <tr key={index}>
            <td>{item.farmName || '-'}</td>
            <td>{item.vegType || '-'}</td>
            <td>{item.planAmount.toLocaleString()}</td>
            <td>{item.actualAmount.toLocaleString()}</td>
            <td>
              <span
                className="db-badge"
                style={{ backgroundColor: STATUS_COLORS[item.status] || '#6c757d', color: '#ffffff' }}
              >
                {item.status || 'รอส่ง'}
              </span>
            </td>
          </tr>
        ))}
        {currentPageData.length === 0 && <DashboardEmpty colSpan={5} />}
      </tbody>
    </DashboardLayout>
  );
};

export default TableDashboardVegDailyPlan;