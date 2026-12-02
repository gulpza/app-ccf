import { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios';
import moment from 'moment';
import ReportHeader from '../Components/ReportHeader';
import ReportFilter from '../Components/ReportFilter';
import ReportSelect from '../Components/ReportSelect';
import ReportResult from '../Components/ReportResult';
import ReportTable from '../Components/ReportTable';
import './ForeignMatter.css';

function formatDate(date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');

  return `${year}-${month}-${day}`;
}


// คอลัมน์จำนวนสิ่งแปลกปลอมที่ต้อง sum
const SUM_COLUMNS = [
  'หนอน/แมลง', 'รังหนอน', 'รังไข่', 'เส้นด้าย', 'หญ้า', 'เส้นผม', 'เส้นขน', 'ขนสัตว์', 'พลาสติก',
  'ขนนก', 'ปลิง/ทาก/ไส้เดือน', 'ตั๊กแตน/แมลงปีกแข็ง', 'เศษถุงมือ', 'หนังยาง',
];

const COLUMNS = [
  'วันที่รับผัก', 'ชื่อไร่', 'ประเภทผัก', 'จำนวนที่ส่ง',
  ...SUM_COLUMNS,
];

const DATE_COLUMNS = ['วันที่รับผัก'];

const formatCell = (column, value) =>
  DATE_COLUMNS.includes(column) && value ? moment(value).format('DD/MM/YYYY') : String(value ?? '');

// เรียงตาม วันที่รับผัก → ชื่อไร่ → ประเภทผัก
const SORT_COLUMNS = ['วันที่รับผัก', 'ชื่อไร่', 'ประเภทผัก'];

const compareRows = (a, b) => {
  for (const column of SORT_COLUMNS) {
    // วันที่จาก API เป็น YYYY-MM-DD จึงเรียงแบบข้อความได้
    const diff = String(a[column] ?? '').localeCompare(String(b[column] ?? ''), 'th');
    if (diff !== 0) return diff;
  }
  return 0;
};

// รวมแถวที่ InputRawmatCode ซ้ำกันให้เหลือแถวเดียว
const groupByInputRawmat = (rows) => {
  const groups = new Map();
  // เรียงก่อนรวม เพราะหลังรวมแล้ววันที่จะเป็น DD/MM/YYYY (Map รักษาลำดับเดิม)
  [...rows].sort(compareRows).forEach((row, index) => {
    // แถวที่ไม่มี code ห้ามรวมกัน
    const key = row['InputRawmatCode'] || `no-code-${index}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  });

  return [...groups].map(([key, items]) => {
    const result = { key };
    COLUMNS.forEach((column) => {
      const values = items.map((item) => item[column]).filter((v) => v !== '' && v != null);

      if (column === 'จำนวนที่ส่ง') {
        // เป็นยอดของทั้ง batch ที่ซ้ำอยู่ทุกแถว จึงไม่ sum
        result[column] = values[0] ?? '';
      } else if (SUM_COLUMNS.includes(column)) {
        // sum ตัวเลข ถ้ามีข้อความ ให้ต่อท้ายไว้
        const numbers = values.filter((v) => !isNaN(Number(v)));
        const texts = values.filter((v) => isNaN(Number(v)));
        const total = numbers.length ? [numbers.reduce((sum, v) => sum + Number(v), 0)] : [];
        result[column] = [...total, ...texts].join(', ');
      } else {
        result[column] = [...new Set(values.map((v) => formatCell(column, v)))].join(', ');
      }
    });
    return result;
  });
};

// ยอดรวมต่อคอลัมน์ นับเฉพาะค่าที่เป็นตัวเลข
const sumByColumn = (rows) =>
  Object.fromEntries(SUM_COLUMNS.map((column) => [
    column,
    rows.reduce((sum, row) => sum + (Number(row[column]) || 0), 0),
  ]));

const formatNumber = (value) => value.toLocaleString('th-TH', { maximumFractionDigits: 2 });

const columnClass = (column) => {
  if (column === 'วันที่รับผัก') return 'fm-col-date';
  if (column === 'ชื่อไร่') return 'fm-col-farm';
  if (column === 'ประเภทผัก') return 'fm-col-veg';
  return 'rp-num';
};

// ช่องจำนวนสิ่งแปลกปลอม: เน้นเฉพาะที่พบ ที่เหลือจางลง
const renderCell = (column, value) => {
  if (!SUM_COLUMNS.includes(column)) return value;
  if (value === '' || value === '0') return <span className="rp-zero">{value || '–'}</span>;
  return <span className="rp-found">{value}</span>;
};

function ForeignMatter() {
  const [data, setData] = useState([]);
  const [farmCode, setFarmCode] = useState('');
  const [farms, setFarms] = useState([]);
  const [vegTypeCode, setVegTypeCode] = useState('');
  const [vegTypes, setVegTypes] = useState([]);
  const [startDate, setStartDate] = useState(formatDate(new Date())); // Start date default to today
  const [endDate, setEndDate] = useState(formatDate(new Date())); // End date default to today
  const [loading, setLoading] = useState(false);
  const [masterLoading, setMasterLoading] = useState(true);
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const apiKeyPick = import.meta.env.VITE_SHEET_PICK_API_KEY;
  const apiKey = import.meta.env.VITE_SHEET_FOREIGN_MATTER_API_KEY;

  useEffect(() => {
    handleInitialLoad();
  }, []);

  const handleInitialLoad = () => {
    // handleFarm / handleVegType จัดการ error ของตัวเองแล้ว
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

  const handleFilter = async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      const response = await axios.get(apiKey, {
        params: {
          action: 'foreign-matter',
          farmCode: farmCode,
          vegTypeName: vegTypeCode,
          startDate: startDate,
          endDate: endDate,
        },
        timeout: 60000, // API ช้า (~5 วินาทีขึ้นไป)
      });
      setData(response.data);
      setSearched(true);
    } catch (error) {
      console.error('Error fetching foreign matter data:', error);
      setData([]);
      setSearched(false);
      setErrorMessage('โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  // Function to handle form reset
  const handleReset = () => {
    setStartDate(formatDate(new Date()));
    setEndDate(formatDate(new Date()));
    setFarmCode('');
    setVegTypeCode('');
    setData([]);
    setSearched(false);
    setErrorMessage('');
  };

  const rows = groupByInputRawmat(data);
  // รวมจากข้อมูลดิบ เพราะแถวที่รวมแล้วอาจมีข้อความต่อท้ายตัวเลข
  const totals = sumByColumn(data);
  // ข้อมูลกราฟ: เฉพาะชนิดที่พบ เรียงมากไปน้อย
  const foundTypes = SUM_COLUMNS
    .filter((column) => totals[column] > 0)
    .sort((a, b) => totals[b] - totals[a]);
  const grandTotal = foundTypes.reduce((sum, column) => sum + totals[column], 0);
  const maxTotal = totals[foundTypes[0]];
  const renderResult = () => (
      <>
        <section className="rp-panel fm-chart">
          <h2>
            สิ่งแปลกปลอมที่พบ
            {grandTotal > 0 && <span> (รวม {formatNumber(grandTotal)})</span>}
          </h2>
          {foundTypes.length > 0 ? (
            <ul>
              {foundTypes.map((column) => (
                <li key={column}>
                  <span className="fm-bar-label">{column}</span>
                  <span className="fm-bar-track" aria-hidden="true">
                    {/* ความยาวแท่งเทียบกับชนิดที่มากที่สุด */}
                    <span className="fm-bar" style={{ width: `${(totals[column] / maxTotal) * 100}%` }}></span>
                  </span>
                  <span className="fm-bar-value">
                    <strong>{formatNumber(totals[column])}</strong>
                    <small>{Math.round((totals[column] / grandTotal) * 100)}%</small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rp-placeholder-hint">ไม่พบสิ่งแปลกปลอม</p>
          )}
        </section>

        <ReportTable>
            <thead>
              <tr>
                {COLUMNS.map((column) => (
                  <th key={column} scope="col" className={columnClass(column)}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  {COLUMNS.map((column) => (
                    <td key={column} className={columnClass(column)}>{renderCell(column, row[column])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="fm-col-date">รวม</th>
                <td className="fm-col-farm"></td>
                <td className="fm-col-veg"></td>
                <td className="rp-num"></td>
                {SUM_COLUMNS.map((column) => (
                  <td key={column} className="rp-num">{formatNumber(totals[column])}</td>
                ))}
              </tr>
            </tfoot>
        </ReportTable>
      </>
  );

  return (
    <div className="rp-body">
      <ReportHeader title="สิ่งแปลกปลอม" />

      <ReportFilter
        startDate={startDate}
        setStartDate={setStartDate}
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
          options={farms.map((farm) => ({ value: farm['Code'], label: farm['FarmName'] }))}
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

      <ReportResult loading={loading} errorMessage={errorMessage} searched={searched} isEmpty={rows.length === 0}>
        {renderResult()}
      </ReportResult>
    </div>
  );
}

export default ForeignMatter;
