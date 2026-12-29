// 預設範例旅程：台北二日遊（示範景點間交通估算、多選交通工具、以及飯店起訖規則）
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
            time: '09:05',
            duration: '1.5 小時',
            mapsUrl: '',
            summary:
              '適合早上光線柔和時拍紅磚建築，部分特展 11:00 才開門，可先逛選物店與咖啡廳。',
            budget: '免費入場（特展另計）',
            transitFromPrev: {
              modes: ['步行'],
              durationMinutes: 10,
              note: '沿忠孝東路一段步行約 8～10 分鐘',
            },
          },
          {
            id: generateId(),
            name: '鼎泰豐 新生店',
            category: '餐廳',
            time: '11:00',
            duration: '1.5 小時',
            mapsUrl: '',
            summary:
              '必點：原味小籠包、排骨蛋炒飯、紅油抄手（蝦肉）、酸辣湯。\n小撇步：先抽號碼牌，等待時可去對面永康街晃晃。',
            budget: 'NT$ 750 / 人',
            transitFromPrev: {
              modes: ['步行', '捷運'],
              durationMinutes: 20,
              note: '忠孝新生站搭橘線至東門站 3 號出口',
            },
          },
          {
            id: generateId(),
            name: '大稻埕碼頭 & 迪化街',
            category: '購物',
            time: '13:15',
            duration: '2.5 小時',
            mapsUrl: '',
            summary:
              '逛老街文創小店、南北貨與台茶伴手禮（推霞海城隍廟周邊巷弄）。\n傍晚走到大稻埕碼頭貨櫃市集看夕陽超美！',
            budget: 'NT$ 600',
            transitFromPrev: {
              modes: ['捷運', '步行'],
              durationMinutes: 30,
              note: '東門站轉乘至北門站，步行進入迪化街',
            },
          },
          {
            id: generateId(),
            name: '象山親山步道（六巨石觀景台）',
            category: '景點',
            time: '16:40',
            duration: '1.5 小時',
            mapsUrl: '',
            summary:
              '必看：台北 101 夕陽與夜景。\n避雷提醒：階梯較陡，建議穿好走的運動鞋並攜帶防蚊液與飲用水，上山約 20 分鐘。',
            budget: '免費',
            transitFromPrev: {
              modes: ['步行', '捷運'],
              durationMinutes: 40,
              note: '北門站搭綠線至中正紀念堂，轉紅線至象山站 2 號出口',
            },
          },
          {
            id: generateId(),
            name: '台北時代寓所（Hotel Resonance Taipei）',
            category: '住宿',
            time: '18:45',
            duration: '過夜休息',
            mapsUrl: '',
            summary:
              'Day 1 最後一站回飯店 Check-in 休息。\n一樓即為星巴克時代寓所門市，隔天早上吃早餐或搭捷運（善導寺站）都非常方便。',
            budget: '已預訂',
            transitFromPrev: {
              modes: ['捷運', '步行'],
              durationMinutes: 25,
              note: '象山站搭紅線至台北車站轉板南線至善導寺站',
            },
          },
        ],
      },
      {
        dayNumber: 2,
        spots: [
          {
            id: generateId(),
            name: '台北時代寓所（Hotel Resonance Taipei）',
            category: '住宿',
            time: '09:00',
            duration: '20 分鐘',
            mapsUrl: '',
            summary:
              'Day 2 第一站從飯店退房出發，行李可先寄放櫃檯或帶至台北車站置物櫃。',
            budget: '',
          },
          {
            id: generateId(),
            name: '國立故宮博物院',
            category: '景點',
            time: '10:00',
            duration: '2.5 小時',
            mapsUrl: '',
            summary:
              '必看：翠玉白菜、肉形石、清明上河圖特展。\n提醒：館內冷氣較強可帶薄外套，建議租借語音導覽。',
            budget: 'NT$ 150',
            transitFromPrev: {
              modes: ['捷運', '公車'],
              durationMinutes: 35,
              note: '搭捷運紅線至士林站，轉紅 30 公車直達故宮正館',
            },
          },
          {
            id: generateId(),
            name: '士林夜市周邊午餐（忠誠號蚵仔煎）',
            category: '餐廳',
            time: '13:00',
            duration: '1 小時',
            mapsUrl: '',
            summary:
              '必點：蚵仔煎、生炒花枝羹、臭豆腐。\n避開傍晚尖峰時段，中午過來用餐免大排長龍。',
            budget: 'NT$ 250',
            transitFromPrev: {
              modes: ['公車', '步行'],
              durationMinutes: 20,
              note: '搭乘紅 30 或 815 公車返回捷運劍潭／士林站周邊',
            },
          },
          {
            id: generateId(),
            name: '台北車站（搭高鐵／台鐵返家）',
            category: '交通',
            time: '14:40',
            duration: '30 分鐘',
            mapsUrl: '',
            summary:
              '返家日最後一站！預留 30 分鐘取行李與採買台鐵便當／微熱山丘伴手禮，安心搭車回家。',
            budget: '依車票另計',
            transitFromPrev: {
              modes: ['捷運', '步行'],
              durationMinutes: 25,
              note: '士林站搭淡水信義線直達台北車站',
            },
          },
        ],
      },
    ],
  };
}
