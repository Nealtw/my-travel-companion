// 預設範例旅程：台北二日遊（示範每站多組交通選項切換、時間連動與飯店起訖規則）
import type { Trip } from '../types';

/** 產生簡易唯一識別碼 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/** 建立範例旅程：「台北二日遊（範例旅程）」 */
export function createSampleTrip(): Trip {
  const now = Date.now();
  return {
    id: generateId(),
    title: '台北二日遊（範例旅程）',
    createdAt: now,
    updatedAt: now,
    days: [
      {
        dayNumber: 1,
        date: 'Day 1',
        hotel: '台北時代寓所',
        spots: [
          {
            id: generateId(),
            name: '阜杭豆漿',
            category: '餐廳',
            time: '08:00',
            duration: '50 分鐘',
            mapsUrl: '',
            summary:
              '必點：厚餅夾蛋、甜豆漿、焦糖甜餅。\n避雷提醒：假日 08:30 後排隊常超過 40 分鐘，週一公休不要撲空！',
            budget: 'NT$ 150',
            selectedTransportIndex: 0,
            transportToNext: [
              { label: '步行沿忠孝東路一段', minutes: 10, cost: '免費' },
              { label: '計程車', minutes: 5, cost: '約 NT$ 100' },
            ],
          },
          {
            id: generateId(),
            name: '華山1914文化創意產業園區',
            category: '景點',
            time: '09:05',
            duration: '90 分鐘',
            mapsUrl: '',
            summary:
              '早上光線柔和好拍紅磚建築，部分特展 11:00 才開門，可先逛選物店與咖啡廳。',
            budget: '免費入場',
            selectedTransportIndex: 0,
            transportToNext: [
              { label: '捷運（忠孝新生站 → 東門站）＋步行', minutes: 20, cost: 'NT$ 20' },
              { label: '計程車直達', minutes: 10, cost: '約 NT$ 130' },
              { label: '步行散步前往', minutes: 35, cost: '免費' },
            ],
          },
          {
            id: generateId(),
            name: '鼎泰豐 新生店',
            category: '餐廳',
            time: '11:00',
            duration: '90 分鐘',
            mapsUrl: '',
            summary:
              '必點：原味小籠包、排骨蛋炒飯、紅油抄手（蝦肉）、酸辣湯。\n小撇步：先抽號碼牌，等待時可逛永康街。',
            budget: 'NT$ 750 / 人',
            selectedTransportIndex: 0,
            transportToNext: [
              { label: '捷運至北門站＋步行進迪化街', minutes: 30, cost: 'NT$ 25' },
              { label: '計程車直達大稻埕', minutes: 18, cost: '約 NT$ 220' },
              { label: '公車（信義幹線轉乘）', minutes: 45, cost: 'NT$ 15' },
            ],
          },
          {
            id: generateId(),
            name: '大稻埕碼頭 & 迪化街',
            category: '購物',
            time: '13:15',
            duration: '150 分鐘',
            mapsUrl: '',
            summary:
              '逛老街文創小店、南北貨與台茶伴手禮；傍晚走到大稻埕碼頭貨櫃市集看夕陽超美！',
            budget: 'NT$ 600',
            selectedTransportIndex: 0,
            transportToNext: [
              { label: '捷運（北門站轉紅線至象山站）', minutes: 40, cost: 'NT$ 30' },
              { label: '計程車直達登山口', minutes: 25, cost: '約 NT$ 320' },
              { label: '公車（信義線公車）', minutes: 60, cost: 'NT$ 15' },
            ],
          },
          {
            id: generateId(),
            name: '象山親山步道（六巨石觀景台）',
            category: '景點',
            time: '16:30',
            duration: '90 分鐘',
            mapsUrl: '',
            summary:
              '必看：台北 101 夕陽與夜景。\n避雷提醒：階梯較陡，建議穿好走運動鞋並帶飲用水。',
            budget: '免費',
            selectedTransportIndex: 0,
            transportToNext: [
              { label: '捷運至善導寺站步行回飯店', minutes: 25, cost: 'NT$ 25' },
              { label: '計程車直達飯店', minutes: 15, cost: '約 NT$ 220' },
            ],
          },
          {
            id: generateId(),
            name: '回飯店休息（台北時代寓所）',
            category: '住宿',
            time: '18:30',
            duration: '',
            mapsUrl: '',
            summary: 'Day 1 最後一站回飯店休息，一樓即為星巴克時代寓所門市。',
            budget: '已預訂',
          },
        ],
      },
      {
        dayNumber: 2,
        date: 'Day 2（回程日）',
        hotel: '—（回程日）',
        spots: [
          {
            id: generateId(),
            name: '飯店退房出發（台北時代寓所）',
            category: '住宿',
            time: '09:00',
            duration: '',
            mapsUrl: '',
            summary: 'Day 2 第一站退房出發，行李可寄放櫃檯或台北車站置物櫃。',
            budget: '',
            selectedTransportIndex: 0,
            transportToNext: [
              { label: '捷運紅線至士林站＋轉紅 30 公車', minutes: 40, cost: 'NT$ 40' },
              { label: '計程車直達故宮正館', minutes: 25, cost: '約 NT$ 320' },
            ],
          },
          {
            id: generateId(),
            name: '國立故宮博物院',
            category: '景點',
            time: '09:50',
            duration: '150 分鐘',
            mapsUrl: '',
            summary:
              '必看：翠玉白菜、肉形石。館內冷氣較強可帶薄外套，建議租借語音導覽。',
            budget: 'NT$ 150',
            selectedTransportIndex: 0,
            transportToNext: [
              { label: '公車紅 30 至士林站＋捷運至台北車站', minutes: 35, cost: 'NT$ 35' },
              { label: '計程車直達台北車站', minutes: 25, cost: '約 NT$ 300' },
            ],
          },
          {
            id: generateId(),
            name: '台北車站（買伴手禮、搭車返家）',
            category: '交通',
            time: '13:00',
            duration: '30 分鐘',
            mapsUrl: '',
            summary: '返家日最後一站！預留 30 分鐘取行李與採買伴手禮，安心回家。',
            budget: '依車票另計',
          },
        ],
      },
    ],
  };
}
