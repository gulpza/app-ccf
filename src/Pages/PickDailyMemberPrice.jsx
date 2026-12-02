import { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import DynamicMemberPrice from '../Components/DynamicMemberPrice';
import ReportHeader from '../Components/ReportHeader';
import ReportFilter from '../Components/ReportFilter';
import ReportResult from '../Components/ReportResult';

function formatDate(date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function PickDailyMemberPrice() {
  const [filteredData, setFilteredData] = useState([]);
  const [startDate, setStartDate] = useState(formatDate(new Date())); // Start date default to today
  const [loading, setLoading] = useState(false); // State variable for loading indicator
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const apiKey = import.meta.env.VITE_SHEET_PICK_API_KEY;

  // Fetch employee data when the component mounts
  useEffect(() => {
  }, []);

  // Function to handle filtering
  const handleFilter = () => {
    setLoading(true); // Set loading state to true before fetching data
    setErrorMessage('');

    // Construct the API URL with parameters
    let params = "?action=pickrecord";
    params += `&startDate=${encodeURIComponent(startDate.trim())}`;
    params += `&endDate=${encodeURIComponent(startDate.trim())}`;
  
    // Make a fetch request to the API
    axios.get(`${apiKey}${params}`)
      .then((response) => response.data)
      .then(data => {
        const filtered = data.filter(item => item.Price > 0);
        setFilteredData(filtered);
        setSearched(true);
      })
      .catch(error => {
        console.error('Error fetching data:', error);
        setFilteredData([]);
        setSearched(false);
        setErrorMessage('โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      })
      .finally(() => {
        setLoading(false); // Set loading state to false after fetching data
      });
  };

  // Function to handle form reset
  const handleReset = () => {
    setStartDate(formatDate(new Date()));
    setFilteredData([]);
    setSearched(false);
    setErrorMessage('');
  };

  return (
    <div className="rp-body">
      <ReportHeader title="จำนวนการเด็ดแต่ละคนในแต่ละวัน" />
      <ReportFilter
        startDate={startDate}
        setStartDate={setStartDate}
        startLabel="วันที่เด็ด"
        onSearch={handleFilter}
        onReset={handleReset}
        loading={loading}
      />

      <ReportResult
        loading={loading}
        errorMessage={errorMessage}
        searched={searched}
        isEmpty={filteredData.length === 0}
      >
        <DynamicMemberPrice data={filteredData} />
      </ReportResult>
    </div>
  );
}

export default PickDailyMemberPrice;
