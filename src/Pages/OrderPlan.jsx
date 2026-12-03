import { useState, useEffect, Fragment } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios';
import moment from 'moment';
import ReportHeader from '../Components/ReportHeader';
import ReportFilter from '../Components/ReportFilter';
import ReportSelect from '../Components/ReportSelect';
import ReportResult from '../Components/ReportResult';
import ReportTable from '../Components/ReportTable';
import './OrderPlan.css';

function formatDate(date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');

  return `${year}-${month}-${day}`;
}

const COLUMNS = ['วันที่ส่ง', 'สถานที่ส่ง', 'รอบส่ง', 'ประเภทผัก', 'จำนวนที่ส่ง'];

// เรียงตาม วันที่ส่ง → สถานที่ส่ง → รอบส่ง → ประเภทผัก
const compareText = (a, b, column) =>
  String(a[column] ?? '').localeCompare(String(b[column] ?? ''), 'th', { numeric: true });

const compareRows = (a, b) =>
  (moment(a['วันที่ส่ง']).valueOf() || 0) - (moment(b['วันที่ส่ง']).valueOf() || 0)
  || compareText(a, b, 'สถานที่ส่ง')
  || compareText(a, b, 'รอบส่ง')
  || compareText(a, b, 'ประเภทผัก');

const ROUND_OPTIONS = ['1.เช้า', '2.ค่ำ'].map((value) => ({ value, label: value }));

// ชื่อคอลัมน์ที่เป็นไปได้ของชื่อสถานที่ใน action=plant
const PLANT_NAME_FIELDS = ['สถานที่ส่ง', 'ชื่อสถานที่', 'PlantName', 'Name'];

const plantName = (plant) => PLANT_NAME_FIELDS.map((field) => plant[field]).find(Boolean);

// ยอดแผนรวมต่อประเภทผัก เรียงมากไปน้อย
const sumByVegType = (rows) => {
  const totals = new Map();
  rows.forEach((row) => {
    const vegType = row['ประเภทผัก'] || 'ไม่ระบุ';
    totals.set(vegType, (totals.get(vegType) || 0) + (Number(row['จำนวนที่ส่ง']) || 0));
  });
  return [...totals].filter(([, total]) => total > 0).sort((a, b) => b[1] - a[1]);
};

const formatNumber = (value) => value.toLocaleString('th-TH', { maximumFractionDigits: 2 });

const formatCell = (column, value) => {
  if (value === '' || value == null) return '–';
  if (column === 'วันที่ส่ง') return moment(value).format('DD/MM/YYYY');
  if (column === 'จำนวนที่ส่ง' && !isNaN(Number(value))) return formatNumber(Number(value));
  return String(value);
};

const columnClass = (column) => {
  if (column === 'วันที่ส่ง') return 'op-col-date';
  if (column === 'สถานที่ส่ง') return 'op-col-place';
  if (column === 'จำนวนที่ส่ง') return 'rp-num';
  return '';
};

// รวมแถว FG ที่ไร่และวันที่รับผักเดียวกัน
const groupFg = (items) => {
  const groups = new Map();
  items.forEach((item) => {
    const farm = item['ชื่อไร่'] || '';
    const date = item['วันที่รับผัก'] ? moment(item['วันที่รับผัก']).format('YYYY-MM-DD') : '';
    const key = `${date}||${farm}`;
    const amount = Number(item['รวมจำนวนที่ส่ง'] ?? item['รวม']) || 0;
    if (!groups.has(key)) groups.set(key, { key, farm, date, total: 0 });
    groups.get(key).total += amount;
  });
  return [...groups.values()].sort((a, b) => a.key.localeCompare(b.key, 'th'));
};

// เนื้อหาของแถวที่ expand
const renderDetail = (detail) => {
  if (!detail || detail.loading) return <p className="rp-placeholder-hint">กำลังโหลด...</p>;
  if (detail.error) return <p className="rp-warning">โหลดข้อมูลไม่สำเร็จ กดปิดแล้วเปิดใหม่เพื่อลองอีกครั้ง</p>;
  if (detail.items.length === 0) return <p className="rp-placeholder-hint">ไม่พบข้อมูลการรับผัก</p>;

  const items = groupFg(detail.items);
  return (
    // ใช้ div แทน table ซ้อน เพราะ style ของ .rp-table จะมีผลกับ th/td ข้างใน
    <div className="op-detail-grid" role="table">
      <div role="row" className="op-detail-head">
        <span role="columnheader">ชื่อไร่</span>
        <span role="columnheader">วันที่รับผัก</span>
        <span role="columnheader" className="op-detail-num">รวมจำนวนที่ส่ง</span>
      </div>
      {items.map((item) => (
        <div role="row" key={item.key}>
          <span role="cell">{item.farm || '–'}</span>
          <span role="cell">{item.date ? moment(item.date).format('DD/MM/YYYY') : '–'}</span>
          <span role="cell" className="op-detail-num">{formatNumber(item.total)}</span>
        </div>
      ))}
    </div>
  );
};

function OrderPlan() {
  const [data, setData] = useState([]);
  const [place, setPlace] = useState('');
  const [plants, setPlants] = useState([]);
  const [plantLoading, setPlantLoading] = useState(true);
  const [round, setRound] = useState('');
  const [vegType, setVegType] = useState('');
  const [vegTypes, setVegTypes] = useState([]);
  const [masterLoading, setMasterLoading] = useState(true);
  const [startDate, setStartDate] = useState(formatDate(new Date())); // Start date default to today
  const [endDate, setEndDate] = useState(formatDate(new Date())); // End date default to today
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  // ใช้ object ของแถวเป็น key เมื่อค้นหาใหม่จะได้แถวชุดใหม่ จึงไม่ปนกับผลเดิม
  const [expanded, setExpanded] = useState(new Set());
  const [details, setDetails] = useState(new Map());
  const apiKey = import.meta.env.VITE_SHEET_PRODUCTION_VOLUME_API_KEY;
  const apiKeyPick = import.meta.env.VITE_SHEET_PICK_API_KEY;

  useEffect(() => {
    axios.get(`${apiKeyPick}?action=vegType`)
      .then((response) => setVegTypes(response.data))
      .catch((error) => console.error('Error fetching vegetable type data:', error))
      .finally(() => setMasterLoading(false));

    axios.get(`${apiKey}?action=plant`)
      .then((response) => setPlants(response.data))
      .catch((error) => console.error('Error fetching plant data:', error))
      .finally(() => setPlantLoading(false));
  }, []);

  const handleFilter = async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      const response = await axios.get(apiKey, {
        params: {
          action: 'orderPlan',
          startDate: startDate,
          endDate: endDate,
          // ชื่อ parameter ตาม onGetOrderPlan ค่าที่ไม่ได้เลือกเป็น undefined axios จะไม่ส่ง
          plant: place || undefined,
          deliveryRound: round || undefined,
          vegTypeName: vegType || undefined,
        },
        timeout: 60000,
      });
      // กรองเฉพาะที่มี GenOrderId เหมือน Dashboard แผนการผลิต
      setData(response.data.filter((item) => String(item.GenOrderId ?? '').trim() !== ''));
      setExpanded(new Set());
      setDetails(new Map());
      setSearched(true);
    } catch (error) {
      console.error('Error fetching order plan data:', error);
      setData([]);
      setSearched(false);
      setErrorMessage('โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (row) => {
    const save = (detail) => setDetails((prev) => new Map(prev).set(row, detail));
    save({ loading: true });

    try {
      const response = await axios.get(apiKey, {
        params: {
          action: 'fg-by-gen-order-id',
          genOrderId: row.GenOrderId,
        },
        timeout: 60000,
      });
      save({ items: response.data });
    } catch (error) {
      console.error('Error fetching fg data:', error);
      save({ error: true });
    }
  };

  // เรียก API เฉพาะตอนเปิดครั้งแรก หรือครั้งก่อนโหลดไม่สำเร็จ
  const toggleRow = (row) => {
    const next = new Set(expanded);
    if (next.has(row)) {
      next.delete(row);
    } else {
      next.add(row);
      const detail = details.get(row);
      if (!detail || detail.error) loadDetail(row);
    }
    setExpanded(next);
  };

  // Function to handle form reset
  const handleReset = () => {
    setStartDate(formatDate(new Date()));
    setEndDate(formatDate(new Date()));
    setPlace('');
    setRound('');
    setVegType('');
    setData([]);
    setExpanded(new Set());
    setDetails(new Map());
    setSearched(false);
    setErrorMessage('');
  };

  // สถานที่ส่ง / รอบส่ง / ประเภทผัก กรองที่ API ตอนกดค้นหา
  const rows = [...data].sort(compareRows);
  const vegTotals = sumByVegType(rows);
  const grandTotal = vegTotals.reduce((sum, [, total]) => sum + total, 0);
  const maxTotal = vegTotals[0]?.[1];

  const renderResult = () => (
      <>
        <section className="rp-panel op-chart">
          <h2>
            แผนตามประเภทผัก
            {grandTotal > 0 && <span> (รวม {formatNumber(grandTotal)})</span>}
          </h2>
          {vegTotals.length > 0 ? (
            <ul>
              {vegTotals.map(([name, total]) => (
                <li key={name}>
                  <span className="op-bar-label">{name}</span>
                  <span className="op-bar-track" aria-hidden="true">
                    {/* ความยาวแท่งเทียบกับประเภทที่มากที่สุด */}
                    <span className="op-bar" style={{ width: `${(total / maxTotal) * 100}%` }}></span>
                  </span>
                  <span className="op-bar-value">
                    <strong>{formatNumber(total)}</strong>
                    <small>{Math.round((total / grandTotal) * 100)}%</small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rp-placeholder-hint">ไม่มียอดแผน</p>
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
              {rows.map((row, index) => {
                const isOpen = expanded.has(row);
                return (
                  <Fragment key={`${row.GenOrderId}-${index}`}>
                    <tr>
                      {COLUMNS.map((column) => (
                        <td key={column} className={columnClass(column)}>
                          {column === 'วันที่ส่ง' && (
                            <button
                              type="button"
                              className="op-toggle"
                              onClick={() => toggleRow(row)}
                              aria-expanded={isOpen}
                              aria-label="ดูข้อมูลการรับผัก"
                            >
                              <i className={`fa-solid ${isOpen ? 'fa-chevron-down' : 'fa-chevron-right'}`} aria-hidden="true"></i>
                            </button>
                          )}
                          {formatCell(column, row[column])}
                        </td>
                      ))}
                    </tr>
                    {isOpen && (
                      <tr className="op-detail">
                        <td colSpan={COLUMNS.length}>{renderDetail(details.get(row))}</td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="op-col-date">รวม</th>
                <td className="op-col-place"></td>
                <td></td>
                <td></td>
                <td className="rp-num">{formatNumber(grandTotal)}</td>
              </tr>
            </tfoot>
        </ReportTable>
      </>
  );

  return (
    <div className="rp-body">
      <ReportHeader title="รายงานการส่งสินค้า By Plant" />

      <ReportFilter
        startDate={startDate}
        setStartDate={setStartDate}
        startLabel="วันที่ส่ง (เริ่ม)"
        endDate={endDate}
        setEndDate={setEndDate}
        onSearch={handleFilter}
        onReset={handleReset}
        loading={loading}
      >
        <ReportSelect
          id="placeSelect"
          label="สถานที่ส่ง"
          placeholder="ทุกสถานที่"
          value={place}
          onChange={setPlace}
          loading={plantLoading}
          options={[...new Set(plants.map(plantName).filter(Boolean))]
            .map((name) => ({ value: name, label: name }))}
        />
        <ReportSelect
          id="roundSelect"
          label="รอบส่ง"
          placeholder="ทุกรอบ"
          value={round}
          onChange={setRound}
          options={ROUND_OPTIONS}
        />
        <ReportSelect
          id="vegTypeSelect"
          label="ประเภทผัก"
          placeholder="ทุกประเภทผัก"
          value={vegType}
          onChange={setVegType}
          loading={masterLoading}
          options={vegTypes.map((item) => ({ value: item['TypeName'], label: item['TypeName'] }))}
        />
      </ReportFilter>

      <ReportResult loading={loading} errorMessage={errorMessage} searched={searched} isEmpty={rows.length === 0}>
        {renderResult()}
      </ReportResult>
    </div>
  );
}

export default OrderPlan;
