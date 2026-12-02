import { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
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

function Ranking() {
  const [filteredData, setFilteredData] = useState([]);
  const [departmentId, setDepartmentId] = useState('');
  const [departments, setDepartment] = useState([]);
  const [startDate, setStartDate] = useState(formatDate(new Date())); // Start date default to today
  const [endDate, setEndDate] = useState(formatDate(new Date())); // End date default to today
  const [loading, setLoading] = useState(false); // State variable for loading indicator
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [masterLoading, setMasterLoading] = useState(true);
  const apiKey = import.meta.env.VITE_SHEET_PICK_API_KEY;

  // Fetch employee data when the component mounts
  useEffect(() => {
    handleDepartment();
  }, []);

  const handleDepartment = async () => { 
    try {
      const response = await axios.get(`${apiKey}?action=department`);
      const data = response.data;
      setDepartment(data);
    } catch (error) {
      console.error('Error fetching employee data:', error);
    } finally {
      setMasterLoading(false);
    }
  };

  // Modify each data fetch function to return the fetched data
const handleDataScore = async () => {
    let params = "?action=score";
    params += `&startDate=${encodeURIComponent(startDate.trim())}`;
    params += `&endDate=${encodeURIComponent(endDate.trim())}`;
  
    const response = await axios.get(`${apiKey}${params}`);
    const data = response.data;
    return data; // Return the fetched data
  };
  
  const handleDataRandomTest = async () => {
    let params = "?action=randomTest";
    params += `&startDate=${encodeURIComponent(startDate.trim())}`;
    params += `&endDate=${encodeURIComponent(endDate.trim())}`;
  
    const response = await axios.get(`${apiKey}${params}`);
    const data = response.data;
    return data; // Return the fetched data
  };
  
  const handleDataRandomTestPick = async () => {
    let params = "?action=randomTestPick";
    params += `&startDate=${encodeURIComponent(startDate.trim())}`;
    params += `&endDate=${encodeURIComponent(endDate.trim())}`;
  
    const response = await axios.get(`${apiKey}${params}`);
    const data = response.data;
    // setDataRandomTestPick(data);
    return data; // Return the fetched data
  };
  
  const handleDataHairRolling = async () => {
    let params = "?action=hairRolling";
    params += `&startDate=${encodeURIComponent(startDate.trim())}`;
    params += `&endDate=${encodeURIComponent(endDate.trim())}`;
  
    const response = await axios.get(`${apiKey}${params}`);
    const data = response.data;
    // setDataHairRolling(data);
    return data; // Return the fetched data
  };

  // Function to handle filtering
  const handleFilter = async () => {
    setLoading(true); // Set loading state to true before fetching data
    setErrorMessage('');

    try {
        let [scoreData, randomTestData, randomTestPickData, hairRollingData] = await Promise.all([
            handleDataScore(),
            handleDataRandomTest(),
            handleDataRandomTestPick(),
            handleDataHairRolling(),
          ]);
     
            scoreData = scoreData.map(e => ({
                "employee": e['ชื่อพนักงาน'],
                "department": e['แผนก'],
                "point": e['รวม']
            })).filter(e => e.point > 0);;

            randomTestData = randomTestData.map(e => ({
                "employee": e['ชื่อพนักงาน'],
                "department": e['แผนก'],
                "point": e['คะแนนรวม']
            })).filter(e => e.point > 0);

            randomTestPickData = randomTestPickData.map(e => ({
                "employee": e['ชื่อพนักงาน'],
                "department": e['แผนก'],
                "point": e['คะแนนรวม']
            })).filter(e => e.point > 0);


            hairRollingData = hairRollingData.map(e => ({
                    "employee": e['ชื่อพนักงาน'],
                    "department": e['แผนก'],
                    "point": e['คะแนนรวม']
            })).filter(e => e.point > 0);

            if(!!departmentId)
            {
                scoreData = scoreData.filter(e => e.department === departmentId);
                randomTestData = randomTestData.filter(e => e.department === departmentId);
                randomTestPickData = randomTestPickData.filter(e => e.department === departmentId);
                hairRollingData = hairRollingData.filter(e => e.department === departmentId);
            }

            const combinedData = [...scoreData, ...randomTestData, ...randomTestPickData, ...hairRollingData];

            const groupedData = combinedData.reduce((acc, curr) => {
              const existingEntry = acc.find(
                entry => entry.employee === curr.employee && entry.department === curr.department
              );
        
              if (existingEntry) {
                existingEntry.point += curr.point;
              } else {
                acc.push({ ...curr }); // Keep the same structure as combinedData
              }
        
              return acc;
            }, []);
        
            const result = groupedData.sort((a, b) => b.point - a.point);
        
            setFilteredData(result);
            setSearched(true);
         
    } catch (error) {
      console.error('Error fetching data:', error);
      setFilteredData([]);
      setSearched(false);
      setErrorMessage('โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false); // Set loading state to false after fetching data
    }
  };

  // Function to handle form reset
  const handleReset = () => {
    setDepartmentId('');
    setStartDate(formatDate(new Date()));
    setEndDate(formatDate(new Date()));
    setFilteredData([]);
    setSearched(false);
    setErrorMessage('');
  };

  return (
    <div className="rp-body">
      <ReportHeader title="Ranking" />
      <ReportFilter
        startDate={startDate}
        setStartDate={setStartDate}
        startLabel="วันที่เริ่ม"
        endDate={endDate}
        setEndDate={setEndDate}
        onSearch={handleFilter}
        onReset={handleReset}
        loading={loading}
      >
        <ReportSelect
          id="department"
          label="แผนก"
          placeholder="ทุกแผนก"
          value={departmentId}
          onChange={setDepartmentId}
          loading={masterLoading}
          options={departments.map((department) => ({ value: department['ชื่อแผนก'], label: department['ชื่อแผนก'] }))}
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
              <th scope="col">ชื่อพนักงาน</th>
              <th scope="col">แผนก</th>
              <th scope="col" className="rp-num">คะแนนที่โดนหัก</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item, index) => (
                <tr key={index}>
                   <td>{item.employee}</td>
                  <td>{item.department}</td>
                  <td className="rp-num">{item.point}</td>
                </tr>
              ))}
          </tbody>
        </ReportTable>
      </ReportResult>
    </div>
  );
}

export default Ranking;