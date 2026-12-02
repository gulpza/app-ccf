import { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import DashboardLayout, { DashboardEmpty } from './DashboardLayout';

// แปลงข้อมูลให้แสดงตามรูปแบบใหม่: วันที่ส่ง, สถานที่ส่ง, รอบส่ง, Show ประเภทผัก, แผน, ผลิต, Process Bar
const processData = (data) => {
  return data
    .map(item => {
      const planAmount = Number(item['จำนวนที่ส่ง'] || 0); // แผนที่กำหนด
      const productAmount = Number(item['total'] || 0); // ผลิตจริง
      // const progressPercent = planAmount > 0 ? Math.min((productAmount / planAmount) * 100, 100) : 0;
      const progressPercent = planAmount > 0 ? (productAmount / planAmount) * 100 : 0;

      return {
        deliveryDate: item['วันที่ส่ง'] || '',
        deliveryRound: item['รอบส่ง'] || '',
         deliveryLocation: item['สถานที่ส่ง'] || '',
        vegType: item['Show ประเภทผัก'] || '',
        remark: item['หมายเหตุ'] || '',
        planAmount: planAmount,
        productAmount: productAmount,
        progressPercent: progressPercent
      };
    })
    .sort((a, b) => {
      // Sort วันที่ส่งจากน้อยไปมาก
      const dateA = new Date(a.deliveryDate);
      const dateB = new Date(b.deliveryDate);
      return dateA - dateB;
    });
};


// แปลงวันที่เป็นรูปแบบ DD/MM/YYYY (พศ)
const formatDeliveryDate = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  const dd = d.getDate().toString().padStart(2, '0');
  const mm = (d.getMonth() + 1).toString().padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear() + 543}`;
};

// สีของแถบและตัวเลขเปอร์เซ็นต์
const getProgressBarColor = (percent) => {
  if (percent < 25) return '#b6b6b6'; // 0-24%
  if (percent < 50) return '#ffc107'; // 25-49%
  if (percent < 75) return '#fd7e14'; // 50-74%
  if (percent < 99) return '#007bff'; // 75-98%
  if (percent === 100) return '#28a745';
  return '#dc3545';
};

const getProgressTextColor = (percent) => {
  if (percent <= 25) return '#b6b6b6';
  if (percent <= 50) return '#ffc107';
  if (percent <= 75) return '#fd7e14';
  if (percent <= 99) return '#007bff';
  if (percent === 100) return '#28a745';
  return '#dc3545';
};

const TableDashboardProductionPlan = ({ data, onRefreshData, isLoading, startDate, logoUrl }) => {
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
      title="แผนการผลิต"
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
          <th scope="col">วันที่ส่ง</th>
          <th scope="col">รอบส่ง</th>
          <th scope="col">สถานที่ส่ง</th>
          <th scope="col">ประเภทผัก</th>
          <th scope="col">Note</th>
          <th scope="col">แผน</th>
          <th scope="col">ผลิต</th>
          <th scope="col">Progress</th>
        </tr>
      </thead>
      <tbody>
        {currentPageData.map((item, index) => (
          <tr key={index}>
            <td>{formatDeliveryDate(item.deliveryDate)}</td>
            <td>{item.deliveryRound || '-'}</td>
            <td>{item.deliveryLocation || '-'}</td>
            <td>{item.vegType || '-'}</td>
            <td>{item.remark || '-'}</td>
            <td>
              <span className="db-badge" style={{ backgroundColor: '#007bff', color: '#ffffff' }}>
                {item.planAmount.toLocaleString()}
              </span>
            </td>
            <td>
              <span className="db-badge" style={{ backgroundColor: '#28a745', color: '#ffffff' }}>
                {item.productAmount.toLocaleString()}
              </span>
            </td>
            <td>
              <div className="db-progress-cell">
                <div className="progress">
                  <div
                    className="progress-bar"
                    role="progressbar"
                    style={{
                      width: `${item.progressPercent}%`,
                      backgroundColor: getProgressBarColor(item.progressPercent),
                    }}
                    aria-valuenow={item.progressPercent}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  />
                </div>
                <span style={{ color: getProgressTextColor(item.progressPercent) }}>
                  {item.progressPercent.toFixed(0)}%
                </span>
              </div>
            </td>
          </tr>
        ))}
        {currentPageData.length === 0 && <DashboardEmpty colSpan={8} />}
      </tbody>
    </DashboardLayout>
  );
};

export default TableDashboardProductionPlan;