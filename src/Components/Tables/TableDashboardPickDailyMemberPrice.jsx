import { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import DashboardLayout, { DashboardEmpty } from './DashboardLayout';

const pivotData = (data) => {
  const pivot = {};
  const prices = [...new Set(data.map(item => item['Price']))]
    .filter(price => price > 0)
    .sort((a, b) => a - b);

  const employees = [...new Set(data.map(item => item['รหัสพนักงาน']))].sort((a, b) => {
    const m = (id) => {
      const mm = id?.match(/^([A-Za-z]+)(\d+)$/);
      return mm ? { prefix: mm[1], number: parseInt(mm[2]) } : { prefix: id || '', number: 0 };
    };
    const A = m(a), B = m(b);
    if (A.prefix !== B.prefix) return A.prefix.localeCompare(B.prefix);
    return A.number - B.number;
  });

  employees.forEach(emp => {
    pivot[emp] = {};
    prices.forEach(p => (pivot[emp][p] = 0));
  });

  data.forEach(item => {
    const emp = item['รหัสพนักงาน'];
    const price = item['Price'];
    const weight = item['น้ำหนัก'];
    if (!emp || price <= 0) return;
    if (pivot[emp][price] === undefined) return;
    pivot[emp][price] += weight;
  });

  return { pivot, prices, employees };
};

// แปลงชื่อคอลัมน์ตามราคา
const getPriceLabel = (p) => {
  const v = Number(p);
  if (v === 29) {
    return (
      <span style={{ display: 'inline-block', lineHeight: 1.1 }}>
        โหระพา<br />กะเพรา
      </span>
    );
  }
  if (v === 34) {
    return (
      <span style={{ display: 'inline-block', lineHeight: 1.1 }}>
        แมงลัก<br />สะระแหน่
      </span>
    );
  }
  return p; // ค่าอื่นๆ แสดงเป็นตัวเลขเดิม
};

// กำหนดสี badge ตามราคา (29=เขียว, 34=เหลือง)
const getPriceBadgeStyle = (p) => {
  const v = Number(p);
  if (v === 34) return { backgroundColor: '#ffc107', color: '#212529' }; // เหลือง ตัวอักษรเข้ม
  // ค่า 29 และอื่นๆ ใช้เขียวเป็นค่าเริ่มต้น
  return { backgroundColor: '#007bff', color: '#ffffff' };
};

const TableDashboardPickDailyMemberPrice = ({ data, onRefreshData, isLoading, startDate, logoUrl }) => {
  const { pivot, prices, employees } = pivotData(data);
  const [currentPage, setCurrentPage] = useState(0);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date().toLocaleTimeString('th-TH'));
  const [lastFetchDate, setLastFetchDate] = useState(new Date());
  const rowsPerPage = 7;

  // รวมยอดต่อพนักงาน (แบบตัวเลข) แล้วค่อยแปลงเป็นข้อความตอนแสดงผล
  const employeeTotals = employees.map(emp =>
    prices.reduce((sum, price) => sum + pivot[emp][price], 0)
  );

  // สร้างรายการเฉพาะพนักงานที่มียอดรวม > 0 เท่านั้น
  const dataList = employees.reduce((acc, emp, idx) => {
    const total = employeeTotals[idx];
    if (total > 0) {
      acc.push({
        employee: emp,
        prices: prices.map(price => ({ price, weight: pivot[emp][price].toFixed(2) })),
        total: total.toFixed(2)
      });
    }
    return acc;
  }, []);

  const totalPages = Math.ceil(dataList.length / rowsPerPage);
  const getCurrentPageData = () => {
    const startIndex = currentPage * rowsPerPage;
    return dataList.slice(startIndex, startIndex + rowsPerPage);
  };

  useEffect(() => {
    if (totalPages > 0) {
      const interval = setInterval(() => {
        // console.log('PickDaily Page change interval: ', new Date().toLocaleTimeString('th-TH'));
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
      }, 7000);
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
      title="รายงานคนเด็ดประจำวัน"
      logoUrl={logoUrl}
      date={lastFetchDate || (startDate ? new Date(startDate) : new Date())}
      updatedAt={lastUpdateTime}
      isLoading={isLoading}
      currentPage={currentPage}
      totalPages={dataList.length > 0 ? totalPages : 0}
      onPageChange={setCurrentPage}
    >
      <thead>
        <tr>
          <th scope="col">รหัสพนักงาน</th>
          {prices.map((price) => (
            <th scope="col" key={price}>{getPriceLabel(price)}</th>
          ))}
          <th scope="col">รวม (kg)</th>
        </tr>
      </thead>
      <tbody>
        {currentPageData.map((item) => (
          <tr key={item.employee}>
            <td>{item.employee}</td>
            {item.prices.map((p) => (
              <td key={p.price}>
                {p.weight > 0 && (
                  <span className="db-badge" style={getPriceBadgeStyle(p.price)}>{p.weight}</span>
                )}
              </td>
            ))}
            <td>
              <span className="db-badge" style={{ backgroundColor: '#198754', color: '#ffffff' }}>{item.total}</span>
            </td>
          </tr>
        ))}
        {currentPageData.length === 0 && <DashboardEmpty colSpan={prices.length + 2} />}
      </tbody>
    </DashboardLayout>
  );
};

export default TableDashboardPickDailyMemberPrice;