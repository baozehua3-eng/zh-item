/**
 * 生成道具价值表.xlsx 模板（仅当文件不存在时创建）
 * 运行: node generate-items-xlsx.js
 */
import XLSX from 'xlsx';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, '道具价值表.xlsx');

if (existsSync(outPath)) {
  console.log('道具价值表.xlsx 已存在，跳过生成（避免覆盖已有配置）');
  process.exit(0);
}

const data = [
  ['道具ID', '道具名称', '钻石价值'],
  ['item_001', '金币', 1],
  ['item_002', '经验药水', 5],
  ['item_003', '稀有皮肤', 100],
  ['item_004', '钻石', 1],
  ['item_005', '强化石', 10]
];

const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(data);
ws['!cols'] = [{ wch: 15 }, { wch: 20 }, { wch: 12 }];
XLSX.utils.book_append_sheet(wb, ws, '道具价值');
XLSX.writeFile(wb, outPath);
console.log('已生成: 道具价值表.xlsx');
