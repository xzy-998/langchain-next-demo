import type { BossKind } from './types.ts';

// 默认序章独白：展示在开局遮罩中，可在编辑器“故事与提示”分区替换。
export const DEFAULT_INTRO =
  '裂隙在午夜重新睁开，余烬像雪一样落下。\n你是最后一位逐烬者，身后没有归途。\n握紧武器——在黎明到来之前，把深渊赶回它该待的地方。';

// 默认结局文案：通关时展示在结算面板中。
export const DEFAULT_ENDING =
  '裂隙在余烬中缓缓合拢，裂隙深处的低语终于沉寂。\n你收起武器，把最后一点火星留在风里，转身走向下一道黎明。';

// 波次旁白池：未在波次中填写旁白时，按波次序轮换使用。
export const WAVE_NARRATOR_POOL: string[] = [
  '余烬在风中低语，裂隙又一次呼吸。',
  '远处传来甲胄与骨骼摩擦的声响。',
  '地面裂开细缝，暗红色的光从深处渗出。',
  '敌潮没有尽头，但你的剑也未卷刃。',
  '夜色更深了，连风都学会了屏息。',
  '有什么东西正从暗处注视着这里。',
  '灰烬盘旋而起，像一场倒着下的雪。',
  '每一步都踩在旧日的残骸上，别停下。',
  '空气变得灼热，敌人在集结。',
  '它们不怕死，但你会让它们学会畏惧。',
  '裂隙的低语越来越清晰，握紧武器。',
  '黎明还很远，先活过这一波。',
];

// 首领波次的通用旁白。
export const BOSS_NARRATOR_LINE = '大地在震颤……有什么庞然大物正在苏醒。';

// 波次旁白默认取值：按波次序在旁白池中轮换。
export function pickPoolNarrator(index: number): string {
  const size = WAVE_NARRATOR_POOL.length;
  return WAVE_NARRATOR_POOL[((index % size) + size) % size];
}

// 剧情文本库：整套故事预设，可在编辑器内容库中一键套用。
export interface StoryPack {
  id: string;
  name: string;
  glyph: string;
  description: string;
  intro: string;
  ending: string;
  bossEntrances: Partial<Record<BossKind, string>>;
  waveLines: string[];
}

export const STORY_PACKS: StoryPack[] = [
  {
    id: 'ember-epic',
    name: '余烬史诗',
    glyph: '烬',
    description: '经典的裂隙守卫叙事：余烬、逐烬者与守望黎明。',
    intro: DEFAULT_INTRO,
    ending: DEFAULT_ENDING,
    bossEntrances: {
      golem: '“熔炉的看门人，从不允许活人靠近炉心。”',
      warden: '“霜狱的锁链，锁住的从来不是囚犯。”',
      matriarch: '“蛛网已织好，就等一只不自量力的飞蛾。”',
      overlord: '“跪下吧，裂隙之上，只有一位君王。”',
      mirage: '“看清楚了——哪一个才是我？”',
      arbiter: '“踏入此阵者，皆要接受万箭裁决。”',
      eliteking: '“王座之下，尽是未竟的挑战者。”',
      houndmaster: '“别急着跑——我的狗已经记住你的味道了。”',
      dealerking: '“下注吧，反正你赢走的迟早会还回来。”',
      archivist: '“第 404 号藏品：一位不该读到这里的读者。”',
      bellkeeper: '“钟声还没停，你就不算迟到。”',
      spirelord: '“塔顶只有一个人能站着——你猜是谁？”',
      ramking: '“城墙挡不住我，几座小塔更不行。”',
    },
    waveLines: [
      '第一声号角在灰烬中响起。',
      '敌影从裂隙边缘涌出，带着硫磺的气味。',
      '地面微颤，黑暗里有东西在磨牙。',
      '别回头，它们就在你身后。',
      '火光映亮半边天，也照出了敌人的轮廓。',
      '余烬越烧越旺，像在为谁送行。',
      '它们在试探你的底线，别让它们得逞。',
      '风停了，只剩下心跳和脚步。',
      '远方传来低沉的鼓点，像心跳，也像丧钟。',
      '黎明尚未到来，你还在原地。',
    ],
  },
  {
    id: 'frost-elegy',
    name: '霜狱悲歌',
    glyph: '霜',
    description: '冷峻悲怆的霜狱叙事：寒霜、锁链与被遗忘的守望者。',
    intro: '霜狱的雪从不停歇，每一片都压着一段未竟的誓言。\n你从冰封的牢底醒来，手中的武器比记忆更冷。\n穿过风雪，找到那道裂隙的源头——然后，让钟声停下。',
    ending: '霜狱的钟声第一次安静下来，风雪在身后合拢。\n你把最后一段誓言留在冰里，头也不回地走向微光。',
    bossEntrances: {
      golem: '“炉火未冷，我这份守卫便永不卸任。”',
      warden: '“我守的不是牢笼，是牢笼之外的人间。”',
      matriarch: '“冰层之下，你听见的每一句低语都是我的名字。”',
      overlord: '“雪落无声，正适合埋葬无名者。”',
      mirage: '“风雪遮住了脸，你猜我是谁？”',
      arbiter: '“钟声三响，霜狱开审。”',
      eliteking: '“霜狱的精英，都曾在这里学会臣服。”',
      houndmaster: '“风雪会盖住脚印，却盖不住你的气味。”',
      dealerking: '“冰封的筹码，也照样能下注。”',
      archivist: '“这一页写着你的结局，要听我念吗？”',
      bellkeeper: '“钟声一响，风雪也得守时。”',
      spirelord: '“塔顶的风，比牢底更冷。”',
      ramking: '“冰墙在我锤下，和纸没有两样。”',
    },
    waveLines: [
      '风雪推开了霜狱的第一道门。',
      '冰缝里渗出的不是水，是某种更黑的东西。',
      '锁链在风中作响，像有人在远处拖行。',
      '你的呼吸在夜里结霜，敌影却越来越近。',
      '钟楼的指针停了一瞬，随即继续走动。',
      '它们踏碎了冰面，也踏碎了许多旧梦。',
      '寒气更重了，握紧武器，别让手僵住。',
      '风雪里传来低沉的咏唱。',
      '脚下的冰层在微微发颤。',
      '离钟楼只剩最后几步了。',
    ],
  },
  {
    id: 'bloodmoon-rite',
    name: '血月祭典',
    glyph: '月',
    description: '狂野的月下祭典叙事：血月、祭坛与不肯低头的凡人。',
    intro: '血月升起的那一刻，整座城邦都听见了祭鼓。\n他们说你生来就该献祭，可你偏要把祭刀握在自己手里。\n今夜，让祭典的鼓声为敌人而鸣。',
    ending: '血月沉入山脊，祭鼓声碎成满地余烬。\n你站在祭坛中央，第一次发现黎明的颜色并不刺眼。',
    bossEntrances: {
      golem: '“祭坛的基石，以千百人的骸骨砌成。”',
      warden: '“今夜无人能擅离祭场。”',
      matriarch: '“月下的每一根丝线，都牵着你的名字。”',
      overlord: '“血月为我们加冕，也为你们送葬。”',
      mirage: '“祭典开始了，猜猜哪一个才是祭品？”',
      arbiter: '“鼓声落定，裁决即刻生效。”',
      eliteking: '“祭典的压轴，是让所有精英一起登场。”',
      houndmaster: '“血月之下，猎犬比祭司更早闻到血。”',
      dealerking: '“今夜赌注只有一个——你的命。”',
      archivist: '“祭典的账本上，你的名字排在第一页。”',
      bellkeeper: '“鼓声停下之前，钟声不会先响。”',
      spirelord: '“尖塔是祭坛的尖顶，而我坐在最上面。”',
      ramking: '“祭场的围墙，正好让我热热身。”',
    },
    waveLines: [
      '第一通祭鼓敲响，血月爬上城头。',
      '他们点燃了火盆，却不知火会烧向谁。',
      '祭场四周的帷幕后，脚步声越来越密。',
      '血月的光落在刀刃上，像一层薄薄的霜。',
      '鼓点催着人向前，别让节奏压过心跳。',
      '有人在远处朗诵你的名字，声音发颤。',
      '祭品从四面的阴影中涌出。',
      '这一波，就当是祭典的献礼。',
      '鼓声越来越快，血月也越来越亮。',
      '祭典的高潮将近，握紧你的祭刀。',
    ],
  },
];

// 按编号查找剧情预设。
export function getStoryPack(id: string): StoryPack | undefined {
  return STORY_PACKS.find((pack) => pack.id === id);
}

// 对波次旁白做随机洗牌式填充：按偏移量轮换旁白池，保证同一偏移下结果确定。
export function waveNarratorsFromPool(offset: number, count: number): string[] {
  const lines: string[] = [];
  for (let index = 0; index < count; index += 1) {
    lines.push(pickPoolNarrator(offset + index));
  }
  return lines;
}
