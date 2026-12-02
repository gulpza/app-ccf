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

function PickDailyFarmVeg() {
  const [filteredData, setFilteredData] = useState([]);
  const [farmCode, setFarmCode] = useState('');
  const [farms, setFarms] = useState([]);
  const [vegTypeCode, setVegTypeCode] = useState('');
  const [vegTypes, setVegTypes] = useState([]);
  const [startDate, setStartDate] = useState(formatDate(new Date())); // Start date default to today
  const [endDate, setEndDate] = useState(formatDate(new Date())); // End date default to today
  const [loading, setLoading] = useState(false); // State variable for loading indicator
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [masterLoading, setMasterLoading] = useState(true);
  const apiKey = import.meta.env.VITE_SHEET_PICK_API_KEY;

  useEffect(() => {
    handleInitialLoad();
  }, []);

  const handleInitialLoad = () => {
    // แต่ละ handler จัดการ error ของตัวเองแล้ว
    Promise.all([handleFarm(), handleVegType()])
      .finally(() => setMasterLoading(false));
  };

  const handleFarm = () => {
    return axios.get(`${apiKey}?action=farm`)
      .then((response) => response.data)
      .then((data) => {
        setFarms(data);
      })
      .catch((error) => {
        console.error('Error fetching farm data:', error);
      });
  };

  const handleVegType = () => {
    return axios.get(`${apiKey}?action=vegType`)
      .then((response) => response.data)
      .then((data) => {
        setVegTypes(data);
      })
      .catch((error) => {
        console.error('Error fetching vegetable type data:', error);
      });
  };

  const handleFilter = () => {
    setLoading(true); // Set loading state to true before fetching data
    setErrorMessage('');

    // Construct the API URL with parameters
    let params = "?action=pickfarm";
    params += `&startDate=${encodeURIComponent(startDate.trim())}`;
    params += `&endDate=${encodeURIComponent(endDate.trim())}`;
    params += `&farmName=${encodeURIComponent(farmCode.trim().toUpperCase())}`;
    params += `&vegType=${encodeURIComponent(vegTypeCode.trim().toUpperCase())}`;

    // Make a fetch request to the API
    axios.get(`${apiKey}${params}`)
      .then((response) => response.data)
      .then(data => {
        const result = {};

        data.forEach(entry => {
          const { วันที่รับผัก, ชื่อไร่, ประเภทผัก, น้ำหนัก } = entry;
          const dateKey = new Date(วันที่รับผัก).toISOString().split('T')[0];
          const farmTypeKey = `${ชื่อไร่}-${ประเภทผัก}`;

          if (!result[dateKey]) {
            result[dateKey] = {};
          }

          if (!result[dateKey][farmTypeKey]) {
            result[dateKey][farmTypeKey] = {
              "date": dateKey,
              "farmName": ชื่อไร่,
              "vegType": ประเภทผัก,
              "weight": 0
            };
          }

          result[dateKey][farmTypeKey]["weight"] += น้ำหนัก;
        });

        // Flatten the result object to an array
        const res = Object.values(result).flatMap(dateGroup => Object.values(dateGroup));
        res.sort((a, b) => new Date(a.date) - new Date(b.date));
        setFilteredData(res);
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
    setEndDate(formatDate(new Date()));
    setFarmCode('');
    setVegTypeCode('');
    setFilteredData([]);
    setSearched(false);
    setErrorMessage('');
  };

  return (
    <div className="rp-body">
      <ReportHeader title="รายงานจำนวนของแต่ละไร่" />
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
          id="farmSelect"
          label="ไร่"
          placeholder="ทุกไร่"
          value={farmCode}
          onChange={setFarmCode}
          loading={masterLoading}
          options={farms.map((farm) => ({ value: farm['FarmName'], label: farm['FarmName'] }))}
        />
        <ReportSelect
          id="vegTypeSelect"
          label="ประเภทผัก"
          placeholder="ทุกประเภทผัก"
          value={vegTypeCode}
          onChange={setVegTypeCode}
          loading={masterLoading}
          options={vegTypes.map((vegType) => ({ value: vegType['TypeName'], label: vegType['TypeName'] }))}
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
              <th scope="col">วันที่รับผัก</th>
              <th scope="col">ไร่</th>
              <th scope="col">ประเภทผัก</th>
              <th scope="col" className="rp-num">น้ำหนักรวม</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item, index) => (
                <tr key={index}>
                  <td>{moment(item["date"]).format('DD/MM/YYYY')}</td>
                  <td>{item["farmName"]}</td>
                  <td>{item["vegType"]}</td>
                  <td className="rp-num">{item["weight"].toFixed(2)}</td>
                </tr>
              ))}
          </tbody>
        </ReportTable>
      </ReportResult>
    </div>
  );
}

export default PickDailyFarmVeg;
