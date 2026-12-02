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

function Yield() {
  const [filteredData, setFilteredData] = useState([]);
  const [farmCode, setFarmCode] = useState('');
  const [farms, setFarms] = useState([]);
  const [vegTypeCode, setVegTypeCode] = useState('');
  const [vegTypes, setVegTypes] = useState([]);
  const [startDate, setStartDate] = useState(formatDate(new Date())); // Start date default to today
  const [endDate, setEndDate] = useState(formatDate(new Date())); // End date default to today
  const [loading, setLoading] = useState(false); // State variable for loading indicator
  const [searched, setSearched] = useState(false);
  const [masterLoading, setMasterLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const apiKeyPick = import.meta.env.VITE_SHEET_PICK_API_KEY;
  const apiKeyProductionVolume = import.meta.env.VITE_SHEET_PRODUCTION_VOLUME_API_KEY;


  useEffect(() => {
    handleInitialLoad();
  }, []);

  const handleInitialLoad = () => {
    // แต่ละ handler จัดการ error ของตัวเองแล้ว
    Promise.all([handleFarm(), handleVegType()])
      .finally(() => setMasterLoading(false));
  };

  const handleFarm = () => {
    return axios.get(`${apiKeyPick}?action=farm`)
      .then((response) => response.data)
      .then((data) => {
        setFarms(data);
      })
      .catch((error) => {
        console.error('Error fetching farm data:', error);
      });
  };

  const handleVegType = () => {
    return axios.get(`${apiKeyPick}?action=vegType`)
      .then((response) => response.data)
      .then((data) => {
        setVegTypes(data);
      })
      .catch((error) => {
        console.error('Error fetching vegetable type data:', error);
      });
  };

  const handleInputRawmat = async () => {
    let params = "?action=inputRawmat";
    params += `&startDate=${encodeURIComponent(startDate.trim())}`;
    params += `&endDate=${encodeURIComponent(endDate.trim())}`;
    params += `&farmName=${encodeURIComponent(farmCode.trim().toUpperCase())}`;
    params += `&vegType=${encodeURIComponent(vegTypeCode.trim().toUpperCase())}`;

    return axios.get(`${apiKeyPick}${params}`)
      .then((response) => response.data)
      .catch((error) => {
        console.error('Error fetching farm data:', error);
      });
  };

  const handlePickRecord  = async () => {
    let params = "?action=pickRecordYield";
    params += `&startDate=${encodeURIComponent(startDate.trim())}`;
    params += `&endDate=${encodeURIComponent(endDate.trim())}`;
    params += `&farmName=${encodeURIComponent(farmCode.trim().toUpperCase())}`;
    params += `&vegType=${encodeURIComponent(vegTypeCode.trim().toUpperCase())}`;
    
    return axios.get(`${apiKeyPick}${params}`)
      .then((response) => response.data)
      .catch((error) => {
        console.error('Error fetching farm data:', error);
      });
  };

  const handleFG  = async () => {
    let params = "?action=fgYield";
    params += `&startDate=${encodeURIComponent(startDate.trim())}`;
    params += `&endDate=${encodeURIComponent(endDate.trim())}`;
    params += `&farmName=${encodeURIComponent(farmCode.trim().toUpperCase())}`;
    params += `&vegType=${encodeURIComponent(vegTypeCode.trim().toUpperCase())}`;
    
    return axios.get(`${apiKeyProductionVolume}${params}`)
      .then((response) => response.data)
      .catch((error) => {
        console.error('Error fetching farm data:', error);
      });
  };


  const handleFilter = async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      const [inputRawmatRes, pickRecordRes, fgRes] = await Promise.all([
        handleInputRawmat(),
        handlePickRecord(),
        handleFG()
      ]);
      setLoading(false);

        
        const inputRawmatGroupBy = inputRawmatRes.reduce((acc, item) => {
          const key = `${item["วันที่รับผัก"]}||${item["ชื่อไร่"]}||${item["ประเภทผัก"]}||${item.Code}`;
      
          if (!acc[key]) {
            acc[key] = {
              date: item["วันที่รับผัก"],
              farmName: item["ชื่อไร่"],
              vegType: item["ประเภทผัก"],
              code: item.Code,
              inputRawmatQty: 0
            };
          }
      
          acc[key]['inputRawmatQty'] += parseFloat(item['Show จำนวน'] || 0);
      
          return acc;
        }, {});
      
        const inputRawmatData = Object.values(inputRawmatGroupBy);

        const pickRecordGroupBy = pickRecordRes.reduce((acc, item) => {
          const key = `${item["วันที่รับผัก"]}||${item["ชื่อไร่"]}||${item["ประเภทผัก"]}||${item.InputRawmatCode}`;
      
          if (!acc[key]) {
            acc[key] = {
              date: item["วันที่รับผัก"],
              farmName: item["ชื่อไร่"],
              vegType: item["ประเภทผัก"],
              code: item.InputRawmatCode,
              pickRecordWeight: 0
            };
          }
      
          acc[key]['pickRecordWeight'] += parseFloat(item['น้ำหนัก'] || 0);
      
          return acc;
        }, {});

        const pickRecordData = Object.values(pickRecordGroupBy);

        const fgGroupBy = fgRes.reduce((acc, item) => {
          const key = `${item["วันที่รับผัก"]}||${item["ชื่อไร่"]}||${item["ประเภทผัก"]}||${item.InputRawmatCode}`;
      
          if (!acc[key]) {
            acc[key] = {
              date: item["วันที่รับผัก"],
              farmName: item["ชื่อไร่"],
              vegType: item["ประเภทผัก"],
              code: item.InputRawmatCode,
              fgWeight: 0
            };
          }
      
          acc[key]['fgWeight'] += parseFloat(item['รวม'] || 0);
      
          return acc;
        }, {});

        const fgData = Object.values(fgGroupBy);
  
        // รวมข้อมูลทั้ง 3 objects โดยใช้ date, farmName, vegType, code เป็น key
        const combinedMap = new Map();
        
        // เพิ่มข้อมูลจาก inputRawmatData
        inputRawmatData.forEach(item => {
          // const key = `${item.date}||${item.farmName}||${item.vegType}||${item.code}`;
          const key = `${item.code}`;
          combinedMap.set(key, {
            date: item.date,
            farmName: item.farmName,
            vegType: item.vegType,
            code: item.code,
            inputRawmatQty: item.inputRawmatQty,
            pickRecordWeight: 0,
            fgWeight: 0
          });
        });
        
        // เพิ่มข้อมูลจาก pickRecordData
        pickRecordData.forEach(item => {
          // const key = `${item.date}||${item.farmName}||${item.vegType}||${item.code}`;
          const key = `${item.code}`;
          if (combinedMap.has(key)) {
            const existing = combinedMap.get(key);
            existing.pickRecordWeight = item.pickRecordWeight;
          } else {
            combinedMap.set(key, {
              date: item.date,
              farmName: item.farmName,
              vegType: item.vegType,
              code: item.code,
              inputRawmatQty: 0,
              pickRecordWeight: item.pickRecordWeight,
              fgWeight: 0
            });
          }
        });
        
        // เพิ่มข้อมูลจาก fgData
        fgData.forEach(item => {
          // const key = `${item.date}||${item.farmName}||${item.vegType}||${item.code}`;
          const key = `${item.code}`;
          if (combinedMap.has(key)) {
            const existing = combinedMap.get(key);
            existing.fgWeight = item.fgWeight;
          } else {
            combinedMap.set(key, {
              date: item.date,
              farmName: item.farmName,
              vegType: item.vegType,
              code: item.code,
              inputRawmatQty: 0,
              pickRecordWeight: 0,
              fgWeight: item.fgWeight
            });
          }
        });
        
        const combinedData = Array.from(combinedMap.values());
        console.log("combinedData", combinedData);
  
        // Group combinedData by code, farmName, vegType และ sum ข้อมูล
        const groupedCombinedData = combinedData.reduce((acc, item) => {
          const groupKey = `${item.code}||${item.farmName}||${item.vegType}`;
          
          if (!acc[groupKey]) {
            acc[groupKey] = {
              date: item.date,
              farmName: item.farmName,
              vegType: item.vegType,
              code: item.code,
              inputRawmatQty: 0,
              pickRecordWeight: 0,
              fgWeight: 0
            };
          }
          
          acc[groupKey].inputRawmatQty += parseFloat(item.inputRawmatQty || 0);
          acc[groupKey].pickRecordWeight += parseFloat(item.pickRecordWeight || 0);
          acc[groupKey].fgWeight += parseFloat(item.fgWeight || 0);
          
          return acc;
        }, {});
        
        const finalData = Object.values(groupedCombinedData);
        console.log("finalData after grouping", finalData);
  
        // Sort combinedData by date
        const sortedCombinedData = finalData.sort((a, b) => {
          const dateA = new Date(a.date);
          const dateB = new Date(b.date);
          
          // Sort by date first
          if (dateA < dateB) return -1;
          if (dateA > dateB) return 1;
          
          // If dates are equal, sort by farmName
          if (a.farmName < b.farmName) return -1;
          if (a.farmName > b.farmName) return 1;
          
          return 0;
        });
  
        setFilteredData(sortedCombinedData);
        setSearched(true);

    } catch (error) {
      console.error('Error fetching farm and vegType data:', error);
      setFilteredData([]);
      setSearched(false);
      setErrorMessage('โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      setLoading(false);
    }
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
      <ReportHeader title="รายการยิว" />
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
              <th scope="col">ชื่อไร่</th>
              <th scope="col">ประเภทผัก</th>
              <th scope="col" className="rp-num">จำนวนที่รับเข้า</th>
              <th scope="col" className="rp-num">จำนวนที่เด็ดได้</th>
              <th scope="col" className="rp-num">% ยิวเด็ด</th>
              <th scope="col" className="rp-num">จำนวน FG</th>
              <th scope="col" className="rp-num">% ยิว</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item, index) => (
                <tr key={index}>
                  <td>{moment(item.date).format('DD/MM/YYYY')}</td>
                  <td>{item.farmName}</td>
                  <td>{item.vegType}</td>
                  <td className="rp-num">{item.inputRawmatQty.toFixed(2)}</td>
                  <td className="rp-num">{item.pickRecordWeight.toFixed(2)}</td>
                  <td className="rp-num">{item.inputRawmatQty ? ((item.pickRecordWeight / item.inputRawmatQty) * 100).toFixed(2) : '-'}</td>
                  <td className="rp-num">{item.fgWeight.toFixed(2)}</td>
                  <td className="rp-num">{item.inputRawmatQty ? ((item.fgWeight / item.inputRawmatQty) * 100).toFixed(2) : '-'}</td>
                </tr>
              ))}
          </tbody>
        </ReportTable>
      </ReportResult>
    </div>
  );
}

export default Yield;
