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

function FarmWeightReport() {
  const [filteredData, setFilteredData] = useState([]);
  const [farmName, setFarmName] = useState('');
  const [farms, setFarms] = useState([]);
  const [vegTypeCode, setVegTypeCode] = useState('');
  const [vegTypes, setVegTypes] = useState([]);
  const [orderPlans, setOrderPlans] = useState([]);
  const [remark, setRemark] = useState('ส่งโรงงาน');
  const [startDate, setStartDate] = useState(formatDate(new Date())); // Start date default to today
  const [endDate, setEndDate] = useState(formatDate(new Date())); // End date default to today
  const [loading, setLoading] = useState(false); // State variable for loading indicator
  const [searched, setSearched] = useState(false);
  const [masterLoading, setMasterLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const apiKeyPick = import.meta.env.VITE_SHEET_FARM_LINEOA_API_KEY;

  useEffect(() => {
    handleInitialLoad();
  }, []);

  const handleInitialLoad = () => {
    // แต่ละ handler จัดการ error ของตัวเองแล้ว
    Promise.all([handleFarm(), handleVegType(), handleOrderPlan()])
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

    const handleOrderPlan = () => {
    return axios.get(`${apiKeyPick}?action=order-plan`)
      .then((response) => response.data)
      .then((data) => {
        setOrderPlans(data);
      })
      .catch((error) => {
        console.error('Error fetching vegetable type data:', error);
      });
  };

  const handleFarmWeightReport = async () => {
    let params = "?action=get-farm-weight-report";
    params += `&startDate=${encodeURIComponent(startDate.trim())}`;
    params += `&endDate=${encodeURIComponent(endDate.trim())}`;
    params += `&farmName=${encodeURIComponent(farmName.trim().toUpperCase())}`;
    params += `&typeName=${encodeURIComponent(vegTypeCode.trim().toUpperCase())}`;
    params += `&remark=${encodeURIComponent(remark.trim().toUpperCase())}`;    
    return axios.get(`${apiKeyPick}${params}`)
      .then((response) => response.data)
      .catch((error) => {
        console.error('Error fetching farm data:', error);
      });
  };


  const handleFilter = async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      let result = await handleFarmWeightReport();
      
      result = result.map(item => ({
        genId: item['GenId'] || '',
        farmCode: item['รหัสไร่'] || '',
        farmName: item['ชื่อไร่'] || '',
        vegTypeCode: item['รหัสประเภทผัก'] || '',
        typeName: item['TypeName'] || '',
        vegType: item['ประเภทผัก'] || '',
        deliveryDate: item['วันที่สั่ง'],
        plan: parseFloat(item['แผน']) || 0,
        farmWeight: item['ยอดชั่งหน้าสวน'] ? parseFloat(item['ยอดชั่งหน้าสวน']) : 0,
        actualDelivery: item['ส่งจริง'] ? parseFloat(item['ส่งจริง']) : 0,
        email: item['e-mail'] || '',
        deliveryStatus: item['สถานะการส่ง'] || '',
        remark: item['หมายเหตุ'] || ''
      }));

      console.log("Processed result:", result);

      // Sort by delivery date and farm name
      const sortedData = result.sort((a, b) => {
        const dateA = new Date(a.deliveryDate);
        const dateB = new Date(b.deliveryDate);
        
        if (dateA < dateB) return -1;
        if (dateA > dateB) return 1;
        
        if (a.farmName < b.farmName) return -1;
        if (a.farmName > b.farmName) return 1;
        
        return 0;
      });

      setFilteredData(sortedData);
      setSearched(true);
      setLoading(false);

    } catch (error) {
      console.error('Error fetching data:', error);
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
    setFarmName('');
    setVegTypeCode('');
    setRemark('ส่งโรงงาน');
    setFilteredData([]);
    setSearched(false);
    setErrorMessage('');
  };

  return (
    <div className="rp-body">
      <ReportHeader title="รายงานการจัดส่งผักจากไร่" />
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
          value={farmName}
          onChange={setFarmName}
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
        <ReportSelect
          id="orderPlanSelect"
          label="สถานที่ส่ง"
          placeholder="ทุกสถานที่ส่ง"
          value={remark}
          onChange={setRemark}
          loading={masterLoading}
          options={orderPlans.map((plan) => ({ value: plan['ชื่อสถานที่'], label: plan['ชื่อสถานที่'] }))}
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
              <th scope="col">วันที่สั่ง</th>
              <th scope="col">ชื่อไร่</th>
              <th scope="col">ประเภทผัก</th>
              <th scope="col" className="rp-num">แผน</th>
              <th scope="col" className="rp-num">ยอดชั่งหน้าสวน</th>
              <th scope="col" className="rp-num">ส่งจริง</th>
              {/* <th scope="col">สถานะการส่ง</th> */}
              <th scope="col">หมายเหตุ</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item, index) => (
                <tr key={index}>
                  <td>{moment(item.deliveryDate).format('DD/MM/YYYY')}</td>
                  <td>{item.farmName}</td>
                  <td>{item.typeName}</td>
                  <td className="rp-num">{item.plan.toFixed(2)}</td>
                  <td className="rp-num">{item.farmWeight > 0 ? item.farmWeight.toFixed(2) : '-'}</td>
                  <td className="rp-num">{item.actualDelivery > 0 ? item.actualDelivery.toFixed(2) : '-'}</td>
                  {/* <td>
                    <span className={`badge ${
                      item.deliveryStatus === 'ส่งแล้ว' ? 'bg-success' : 
                      item.deliveryStatus === 'ยกเลิก' ? 'bg-danger' : 
                      'bg-warning'
                    }`}>
                      {item.deliveryStatus}
                    </span>
                  </td> */}
                  <td>{item.remark || '-'}</td>
                </tr>
              ))}
          </tbody>
        </ReportTable>
      </ReportResult>
    </div>
  );
}

export default FarmWeightReport;
