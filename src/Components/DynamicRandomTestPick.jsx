import 'bootstrap/dist/css/bootstrap.min.css';
import ReportTable from './ReportTable';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import moment from 'moment';

// เน้นเฉพาะค่าที่พบ ที่เป็น 0 ให้จางลง
const mark = (value) => <span className={value ? 'rp-found' : 'rp-zero'}>{value}</span>;

const DynamicRandomTestPick = ({ data }) => {
  const chartHeight = data.length * (data.length < 10 ? 80 : 50);

  // Convert the original data into the format needed for the table and chart
  const tableData = data.map((item) => ({
    employeeName: `${item['ชื่อพนักงาน']} ${item['นามสกุล']}`.trim(),
    randomDate:  moment(item['วันที่สุ่ม']).format('DD-MM-YYYY'),
    cluster: item['เป็นช่อ'] == true ? 1 : 0,
    longStemmed: item['ก้านยาว'] == true ? 1 : 0,
    tornLeaves: item['ใบขาด'] == true ? 1 : 0,
    stickTok: item['ติดตอก'] == true ? 1 : 0,
    other: item['อื่น ๆ'] == true ? 1 : 0
  }));

    // Sort the tableData by employeeName
  tableData.sort((a, b) => a.employeeName.localeCompare(b.employeeName));


  // Calculate the totals for each category
  const totals = tableData.reduce(
    (acc, row) => {
      acc.cluster += row.cluster;
      acc.longStemmed += row.longStemmed;
      acc.tornLeaves += row.tornLeaves;
      acc.stickTok += row.stickTok;
      acc.other += row.other;
      return acc;
    },
    {
      cluster: 0,
      longStemmed: 0,
      tornLeaves: 0,
      stickTok: 0,
      other: 0,
    }
  );

  // Prepare data for the chart

  const groupChartData = tableData.reduce((acc, row) => {
    const { employeeName, cluster, longStemmed, tornLeaves, stickTok } = row;
    
    if (!acc[employeeName]) {
      acc[employeeName] = { cluster: 0, longStemmed: 0, tornLeaves: 0, stickTok: 0 };
    }
    
    acc[employeeName].cluster += cluster;
    acc[employeeName].longStemmed += longStemmed;
    acc[employeeName].tornLeaves += tornLeaves;
    acc[employeeName].stickTok += stickTok;
    
    return acc;
  }, {});
  
  // Convert the result to an array
  const chartData = Object.keys(groupChartData).map(employeeName => ({
    employeeName,
    ...groupChartData[employeeName]
  }));


  return (
    <>
      <ReportTable>
          <thead>
            <tr>
              <th>พนักงาน</th>
              <th>วันที่สุ่ม</th>
              <th className="rp-num">เป็นช่อ</th>
              <th className="rp-num">ก้านยาว</th>
              <th className="rp-num">ใบขาด</th>
              <th className="rp-num">ติดตอก</th>
              <th className="rp-num">อื่น ๆ</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, index) => (
              <tr key={index}>
                <td>{row.employeeName}</td>
                <td>{row.randomDate}</td>
                <td className="rp-num">{mark(row.cluster)}</td>
                <td className="rp-num">{mark(row.longStemmed)}</td>
                <td className="rp-num">{mark(row.tornLeaves)}</td>
                <td className="rp-num">{mark(row.stickTok)}</td>
                <td className="rp-num">{mark(row.other)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th>รวม</th>
              <th></th>
              <th className="rp-num">{totals.cluster}</th>
              <th className="rp-num">{totals.longStemmed}</th>
              <th className="rp-num">{totals.tornLeaves}</th>
              <th className="rp-num">{totals.stickTok}</th>
              <th className="rp-num">{totals.other}</th>
            </tr>
          </tfoot>
        </ReportTable>

      <div className="chart-container mt-4">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
            barCategoryGap="20%"
            barSize={15}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis
              type="category"
              dataKey="employeeName"
              width={150}
              interval={0}
              tickMargin={10}
            />
            <Tooltip />
            <Legend />
            <Bar dataKey="cluster" fill="#0088FE" name="เป็นช่อ" />
            <Bar dataKey="longStemmed" fill="#ff7300" name="ก้านยาว" />
            <Bar dataKey="tornLeaves" fill="#00C49F" name="ใบขาด" />
            <Bar dataKey="stickTok" fill="#ffbb28" name="ติดตอก" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
};

export default DynamicRandomTestPick;