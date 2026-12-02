import 'bootstrap/dist/css/bootstrap.min.css';
import ReportTable from './ReportTable';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { VerifyNumber } from '../Helpper/index';

// เน้นเฉพาะค่าที่พบ ที่เป็น 0 ให้จางลง
const mark = (value) => <span className={value ? 'rp-found' : 'rp-zero'}>{value}</span>;

const DynamicRandomTest = ({ data }) => {
  const chartHeight = data.length * (data.length < 10 ? 80 : 50);

  // Convert the original data into the format needed for the table and chart
  const tableData = data.map((item) => ({
    employeeName: `${item['ชื่อพนักงาน']} ${item['นามสกุล']}`.trim(),
    quantity: VerifyNumber(item['จำนวน']),
    insect: VerifyNumber(item['หนอน/แมลง']),
    wormNest: VerifyNumber(item['รังหนอน']),
    ovary: VerifyNumber(item['รังไข่']),
    yarn: VerifyNumber(item['เส้นด้าย']),
    grass: VerifyNumber(item['หญ้า']),
    hair: VerifyNumber(item['เส้นผม']),
    lineHair: VerifyNumber(item['เส้นขน']),
    wool: VerifyNumber(item['ขนสัตว์']),
    plastic: VerifyNumber(item['พลาสติก']),
    other: VerifyNumber(item['อื่น ๆ']),
    note: item['หมายเหตุ'] || '-',
  }));

  // Calculate the totals for each category
  const totals = tableData.reduce(
    (acc, row) => {
      acc.quantity += row.quantity;
      acc.insect += row.insect;
      acc.wormNest += row.wormNest;
      acc.ovary += row.ovary;
      acc.yarn += row.yarn;
      acc.grass += row.grass;
      acc.hair += row.hair;
      acc.lineHair += row.lineHair;
      acc.wool += row.wool;
      acc.plastic += row.plastic;
      acc.other += row.other;
      return acc;
    },
    {
      quantity: 0,
      insect: 0,
      wormNest: 0,
      ovary: 0,
      yarn: 0,
      grass: 0,
      hair: 0,
      lineHair: 0,
      wool: 0,
      plastic: 0,
      other: 0,
    }
  );

  console.log({totals})

  // Prepare data for the chart
  const chartData = tableData.map((row) => ({
    employeeName: row.employeeName,
    insect: row.insect,
    wormNest: row.wormNest,
    ovary: row.ovary,
    yarn: row.yarn,
    grass: row.grass,
    hair: row.hair,
    lineHair: row.lineHair,
    wool: row.wool,
    plastic: row.plastic,
  }));

  return (
    <>
      <ReportTable>
          <thead>
            <tr>
              <th>พนักงาน</th>
              <th className="rp-num">จำนวน</th>
              <th className="rp-num">หนอน/แมลง</th>
              <th className="rp-num">รังหนอน</th>
              <th className="rp-num">รังไข่</th>
              <th className="rp-num">เส้นด้าย</th>
              <th className="rp-num">หญ้า</th>
              <th className="rp-num">เส้นผม</th>
              <th className="rp-num">เส้นขน</th>
              <th className="rp-num">ขนสัตว์</th>
              <th className="rp-num">พลาสติก</th>
              <th className="rp-num">อื่น ๆ</th>
              <th>หมายเหตุ</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, index) => (
              <tr key={index}>
                <td>{row.employeeName}</td>
                <td className="rp-num">{row.quantity}</td>
                <td className="rp-num">{mark(row.insect)}</td>
                <td className="rp-num">{mark(row.wormNest)}</td>
                <td className="rp-num">{mark(row.ovary)}</td>
                <td className="rp-num">{mark(row.yarn)}</td>
                <td className="rp-num">{mark(row.grass)}</td>
                <td className="rp-num">{mark(row.hair)}</td>
                <td className="rp-num">{mark(row.lineHair)}</td>
                <td className="rp-num">{mark(row.wool)}</td>
                <td className="rp-num">{mark(row.plastic)}</td>
                <td className="rp-num">{mark(row.other)}</td>
                <td>{row.note}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th>รวม</th>
              <th className="rp-num">{totals.quantity.toFixed(2)}</th>
              <th className="rp-num">{totals.insect.toFixed(2)}</th>
              <th className="rp-num">{totals.wormNest.toFixed(2)}</th>
              <th className="rp-num">{totals.ovary.toFixed(2)}</th>
              <th className="rp-num">{totals.yarn.toFixed(2)}</th>
              <th className="rp-num">{totals.grass.toFixed(2)}</th>
              <th className="rp-num">{totals.hair.toFixed(2)}</th>
              <th className="rp-num">{totals.lineHair.toFixed(2)}</th>
              <th className="rp-num">{totals.wool.toFixed(2)}</th>
              <th className="rp-num">{totals.plastic.toFixed(2)}</th>
              <th className="rp-num">{totals.other.toFixed(2)}</th>
              <th></th>
            </tr>
          </tfoot>
        </ReportTable>

      <div className="chart-container mt-4">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart
            data={chartData}
            margin={{ top: 30, right: 20, left: 0, bottom: 5 }}
            barCategoryGap="20%"
            barSize={15}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              type="category"
              dataKey="employeeName"
              interval={0}
              tickMargin={10}
              angle={-90}
              textAnchor="end"
              height={180}
              tick={{ fontSize: 12 }}
            />
            <YAxis type="number" />
            <Tooltip />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            <Bar dataKey="insect" fill="#8884d8" name="หนอน/แมลง" />
            <Bar dataKey="wormNest" fill="#82ca9d" name="รังหนอน" />
            <Bar dataKey="ovary" fill="#ffc658" name="รังไข่" />
            <Bar dataKey="yarn" fill="#d0ed57" name="เส้นด้าย" />
            <Bar dataKey="grass" fill="#ff7300" name="หญ้า" />
            <Bar dataKey="hair" fill="#00C49F" name="เส้นผม" />
            <Bar dataKey="lineHair" fill="#ffbb28" name="เส้นขน" />
            <Bar dataKey="wool" fill="#0088FE" name="ขนสัตว์" />
            <Bar dataKey="plastic" fill="#FF8042" name="พลาสติก" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
};

export default DynamicRandomTest;