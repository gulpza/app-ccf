import { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import DashboardLayout, { DashboardEmpty } from './DashboardLayout';

// แปลงข้อมูลให้แสดงตามรูปแบบใหม่: วันที่รับผัก, ชื่อไร่, ประเภทผัก, จำนวน, สถานะ
const processData = (data) => {
  return data
    .filter(item => item['สถานะผัก'] !== 'พร้อมส่ง') // ไม่เอาสถานะ "พร้อมส่ง"
    .map(item => ({
      date: item['วันที่รับผัก'] || '',
      farm: item['ชื่อไร่'] || '',
      farmMyanmar: item['ชื่อไร่พม่า'] || '',
      vegType: item['Show ประเภทผัก'] || '',
      vegTypeMyanmar: item['Show ประเภทผักพม่า'] || '',
      quantity: item['Show จำนวน'] || 0,
      status: item['สถานะผัก'],
      statusMyanmar: item['สถานะผักพม่า'] || ''
    }))
    .sort((a, b) => {
      // Sort วันที่รับผักจากน้อยไปมาก
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA - dateB;
    });
};


// กำหนดสี badge ตามสถานะ
const getStatusBadgeStyle = (status) => {
  const statusColors = {
    'รับผัก': { backgroundColor: '#6c757d', color: '#ffffff' },        // เทา
    'กำลังเคาะ': { backgroundColor: '#fd7e14', color: '#ffffff' },     // ส้ม
    'รอเด็ด': { backgroundColor: '#ffc107', color: '#212529' },         // เหลือง
    'กำลังเด็ด': { backgroundColor: '#20c997', color: '#ffffff' },     // เขียวอ่อน
    'รอล้าง': { backgroundColor: '#17a2b8', color: '#ffffff' },         // ฟ้า
    'กำลังล้าง': { backgroundColor: '#007bff', color: '#ffffff' },     // น้ำเงิน
    'รอคัด': { backgroundColor: '#6f42c1', color: '#ffffff' },          // ม่วง
    'กำลังคัด': { backgroundColor: '#e83e8c', color: '#ffffff' },      // ชมพู
    'พร้อมส่ง': { backgroundColor: '#198754', color: '#ffffff' }       // เขียว
  };
  
  return statusColors[status] || { backgroundColor: '#dc3545', color: '#ffffff' }; // แดงเป็นค่าเริ่มต้น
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

const TableDashboardProductionProcessStatus = ({ data, onRefreshData, isLoading, startDate, logoUrl }) => {
  const processedData = processData(data);
  const [currentPage, setCurrentPage] = useState(0);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date().toLocaleTimeString('th-TH'));
  const [lastFetchDate, setLastFetchDate] = useState(new Date());
  const rowsPerPage = 5;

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
      title="รายงานสถานะผัก"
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
          <th scope="col">วันที่รับผัก</th>
          <th scope="col">ชื่อไร่</th>
          <th scope="col">ประเภทผัก</th>
          <th scope="col">จำนวน (kg)</th>
          <th scope="col">สถานะ</th>
        </tr>
      </thead>
      <tbody>
        {currentPageData.map((item, index) => (
          <tr key={index}>
            <td>{formatDeliveryDate(item.date)}</td>
            <td>
              {item.farm}
              <br />
              {item.farmMyanmar || '-'}
            </td>
            <td>
              {item.vegType || '-'}
              <br />
              {item.vegTypeMyanmar || '-'}
            </td>
            <td>
              <span className="db-badge" style={{ backgroundColor: '#007bff', color: '#ffffff' }}>
                {typeof item.quantity === 'number' ? item.quantity.toFixed(2) : (item.quantity || '0.00')}
              </span>
            </td>
            <td>
              <span className="db-badge" style={getStatusBadgeStyle(item.status)}>
                {item.status || 'ยังไม่ได้เด็ด'}
                <br />
                {item.statusMyanmar || '-'}
              </span>
            </td>
          </tr>
        ))}
        {currentPageData.length === 0 && <DashboardEmpty colSpan={5} />}
      </tbody>
    </DashboardLayout>
  );
};

export default TableDashboardProductionProcessStatus;