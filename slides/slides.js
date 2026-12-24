import { mountSlides, phone, grid, poll } from '../js/slides-kit.js';
import { planSvg } from '../js/plan.js';
const view = (id, evening, v) => `<div class="pf">${planSvg({ mine: id, taken: [1, 5, 10], evening, press: false, view: v })}</div>`;
const still = (d) => `../?still&lang=zh&d=${encodeURIComponent(JSON.stringify(d))}`;
mountSlides({ name: '呼吸律动', colour: '#d3ec6a', slides: [
  { zh: ['开健身工作室？', '选好课表直接锁位'], en: 'Running a fitness studio? Pick a spot, lock it in.', sub: '示例：虚构的普拉提工作室「呼吸律动」', body: phone('../?ns=slides&lang=zh', { x: 215, y: 508, w: 470, title: '呼吸律动顾客端' }) },
  { zh: ['四种位置', '点一下就锁'], en: 'Four kinds of spot, one tap to claim.', sub: '看不看得清镜子，离窗多远，一眼就知道', body: grid([
    { html: view(5, false, '-6 186 320 206'), zh: '靠窗有光', en: 'By the window' }, { html: view(2, false, '20 24 320 206'), zh: '前排看镜子', en: 'Front row' },
    { html: view(3, true, '80 24 320 206'), zh: '贴着教练', en: 'By the coach' }, { html: view(12, true, '78 232 320 206'), zh: '后排角落', en: 'Back corner' }]) },
  { zh: ['白天和晚上', '感觉不一样'], en: 'Lights follow the class. Pay once or by pack.', sub: '灯光跟着课变，单次和次卡一点就换', body: phone(still({ time: '10:00', free: 2, pay: 'one' }), { x: 38, y: 512, w: 402, h: 656, title: '白天' }) + phone(still({ time: '18:30', free: 4, pay: 'pack' }), { x: 460, y: 512, w: 402, h: 656, title: '晚上' }) },
  { zh: ['上课的时候', '你爱站哪里？'], en: 'Where do you like to be in class?', sub: '评论区打数字告诉我', body: poll([['靠窗有光', 'By the window'], ['前排看镜子', 'Front row'], ['贴着教练', 'Next to the coach'], ['后排角落', 'Back corner']]) },
  { zh: ['客人选好', '你这边就收到'], en: 'They choose. Your roster fills in.', sub: '谁在哪个位置，谁的腰要注意，上课前就知道', body: phone('../?ns=slides&lang=zh#owner', { x: 215, y: 508, w: 470, title: '呼吸律动店主端' }) },
] });
