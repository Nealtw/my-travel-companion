// 預設範例旅程：當使用者本地資料庫為空時自動載入，讓使用者立即體驗所有功能
import type { Trip } from '../types';

/** 產生簡易唯一識別碼 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/** 建立範例旅程：「台北一日遊（範例旅程）」 */
export function createSampleTrip(): Trip {
  const now = Date.now();
  return {
    id: generateId(),
    title: '台北一日遊（範例旅程）',
    createdAt: now,
    updatedAt: now,
    days: [
      {
        dayNumber: 1,
        spots: [
          {
            id: generateId(),
            name: '阜杭豆漿',
            category: '餐廳',
            time: '08:00',
            duration: '50 分鐘',
            mapsUrl: '',
            summary:
              '必點：厚餅夾蛋、甜豆漿、焦糖甜餅。\n避雷提醒：假日 08:30 後排隊常超過 40 分鐘，建議提早到華山市場二樓；週一公休不要撲空！',
            budget: 'NT$ 150',
          },
          {
            id: generateId(),
            name: '華山1914文化創意產業園區',
            category: '景點',
            time: '09:30',
            duration: '1.5 小時',
            mapsUrl: '',
            summary:
              '從阜杭豆漿步行約 8 分鐘即可抵達。\n適合早上光線柔和時拍紅磚建築，部分特展 11:00 才開門，可先逛選物店與咖啡廳。',
            budget: '免費入場（特展另計）',
          },
          {
            id: generateId(),
            name: '鼎泰豐 新生店',
            category: '餐廳',
            time: '11:45',
            duration: '1.5 小時',
            mapsUrl: '',
            summary:
              '必點：原味小籠包、排骨蛋炒飯、紅油抄手（蝦肉）、酸辣湯。\n小撇步：先用線上或現場抽號碼牌，等待時可去對面永康街晃晃。',
            budget: 'NT$ 750 / 人',
          },
          {
            id: generateId(),
            name: '大稻埕碼頭 & 迪化街',
            category: '購物',
            time: '14:30',
            duration: '2.5 小時',
            mapsUrl: '',
            summary:
              '逛老街文創小店、南北貨與台茶伴手禮（推霞海城隍廟周邊巷弄）。\n傍晚 17:00 左右走到大稻埕碼頭貨櫃市集看夕陽超美！',
            budget: 'NT$ 600',
          },
          {
            id: generateId(),
            name: '台北捷運 北門站 → 象山站',
            category: '交通',
            time: '17:40',
            duration: '35 分鐘',
            mapsUrl: '',
            summary:
              '從大稻埕步行至北門站搭綠線至中正紀念堂，轉紅線直達象山站（2 號出口）。\n記得帶悠遊卡或使用手機感應支付。',
            budget: 'NT$ 30',
          },
          {
            id: generateId(),
            name: '象山親山步道（六巨石觀景台）',
            category: '景點',
            time: '18:20',
            duration: '1.5 小時',
            mapsUrl: '',
            summary:
              '必看：台北 101 夜景與夕陽餘暉。\n避雷提醒：階梯較陡，建議穿好走的運動鞋並攜帶防蚊液與飲用水，上山約 20 分鐘。',
            budget: '免費',
          },
        ],
      },
    ],
  };
}
