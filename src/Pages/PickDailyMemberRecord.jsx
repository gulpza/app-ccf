import { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import moment from 'moment';
import ReportHeader from '../Components/ReportHeader';
import ReportFilter from '../Components/ReportFilter';
import ReportSelect from '../Components/ReportSelect';
import ReportResult from '../Components/ReportResult';
import ReportTable from '../Components/ReportTable';

function formatDate(date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function PickDailyMemberRecord() {
  const [filteredData, setFilteredData] = useState([]);
  const [empId, setEmpId] = useState('');
  const [employees, setEmployees] = useState([]);
  const [startDate, setStartDate] = useState(formatDate(new Date()));
  const [endDate, setEndDate] = useState(formatDate(new Date()));
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [masterLoading, setMasterLoading] = useState(true);
  const apiKey = import.meta.env.VITE_SHEET_PICK_API_KEY;

  useEffect(() => {
    handleMember();
  }, []);

  const handleMember = () => { 
    axios.get(`${apiKey}?action=member`)
      .then((response) => response.data)
      .then(data => {
        const sortedData = data
        .filter(employee => employee['IsActive'] === true)
        .sort((a, b) => a['รหัสพนักงาน'].toUpperCase() - b['รหัสพนักงาน'].toUpperCase());
        setEmployees(sortedData);
      })
      .catch(error => {
        console.error('Error fetching employee data:', error);
      })
      .finally(() => {
        setMasterLoading(false);
      });
  };

  const handleFilter = () => {
    setLoading(true);
    setErrorMessage('');
    let params = `?action=pickrecord&empId=${encodeURIComponent(empId.trim().toUpperCase())}`;
    params += `&startDate=${encodeURIComponent(startDate.trim())}&endDate=${encodeURIComponent(endDate.trim())}`;

    axios.get(`${apiKey}${params}`)
      .then((response) => response.data)
      .then(data => {
        const reduceData = data.reduce((acc, item) => {
          const { วันที่เด็ด, ประเภทผัก, น้ำหนัก } = item;
          const key = `${วันที่เด็ด}_${ประเภทผัก}`;
          if (!acc[key]) {
            acc[key] = { วันที่เด็ด, ประเภทผัก, totalWeight: 0 };
          }
          acc[key].totalWeight += น้ำหนัก;
          return acc;
        }, {});

        const result = Object.values(reduceData).map(e => ({
          date: e['วันที่เด็ด'],
          vegetable: e['ประเภทผัก'],
          totalWeight: e.totalWeight.toFixed(2),
        })).sort((a, b) => new Date(a.date) - new Date(b.date));

        setFilteredData(result);
        setSearched(true);
      })
      .catch(error => {
        console.error('Error fetching data:', error);
        setFilteredData([]);
        setSearched(false);
        setErrorMessage('โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      })
      .finally(() => setLoading(false));
  };

  const handleReset = () => {
    setEmpId('');
    setStartDate(formatDate(new Date()));
    setEndDate(formatDate(new Date()));
    setFilteredData([]);
    setSearched(false);
    setErrorMessage('');
  };

  const totalWeight = filteredData.reduce((sum, item) => sum + parseFloat(item.totalWeight), 0).toFixed(2);

  return (
    <div className="rp-body">
      <ReportHeader title="รายงานจำนวนการเด็ด" />
      <ReportFilter
        startDate={startDate}
        setStartDate={setStartDate}
        startLabel="วันที่เริ่ม"
        endDate={endDate}
        setEndDate={setEndDate}
        onSearch={handleFilter}
        onReset={handleReset}
        loading={loading}
        disabled={!empId}
      >
        <ReportSelect
          id="empId"
          label="พนักงาน"
          placeholder="เลือกพนักงาน"
          value={empId}
          onChange={setEmpId}
          loading={masterLoading}
          options={employees.map((employee) => ({
            value: employee['รหัสพนักงาน'],
            label: `${employee['ชื่อพนักงาน']} ${employee['นามสกุล']} ${employee['รหัสพนักงาน']} (${employee['ชื่อเล่น'] || '-'})`,
          }))}
        />
      </ReportFilter>

      <ReportResult
        loading={loading}
        errorMessage={errorMessage}
        searched={searched}
        isEmpty={filteredData.length === 0}
      >
        <ReportTable>
          <thead>
            <tr>
              <th scope="col">วันที่</th>
              <th scope="col">ประเภทผัก</th>
              <th scope="col" className="rp-num">น้ำหนัก</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item, index) => (
                <tr key={index}>
                  <td>{moment(item.date).format('DD/MM/YYYY')}</td>
                  <td>{item.vegetable}</td>
                  <td className="rp-num">{item.totalWeight}</td>
                </tr>
              ))}
          </tbody>
          {filteredData.length > 0 && (
            <tfoot>
              <tr>
                <th scope="row">รวม</th>
                <td></td>
                <td className="rp-num">{totalWeight}</td>
              </tr>
            </tfoot>
          )}
        </ReportTable>
      </ReportResult>
    </div>
  );
}

export default PickDailyMemberRecord;
