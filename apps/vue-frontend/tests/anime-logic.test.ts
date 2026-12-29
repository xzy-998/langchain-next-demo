import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { outputFrames, transitionFrames, parseSrt, subtitlesToSrt } from "../src/views/anime/video-edit-types.ts";
import { clipTimeline, clipOutputFrames, clipTransitionFrames } from "../../../src/anime/anime-edit.types.ts";

const FPS_MATRIX = [1, 2, 5, 8, 10, 12, 24, 30, 60];
const SOURCE_FRAME_COUNTS = [1, 2, 3, 10, 24];
const SPEEDS = [0.25, 0.5, 1, 1.5, 2, 3, 4];

function makeClip(sourceFps, startFrame, frameCount, extra = {}) {
  return { id: "clip", sourceFps, startFrame, endFrame: startFrame + frameCount - 1, speed: 1, ...extra };
}

function frontendTimeline(clips, fps) {
  const plan = [];
  let cursor = 0;
  for (const [index, clip] of clips.entries()) {
    const length = outputFrames(clip, fps);
    const entryTransition = transitionFrames(clip, fps, index > 0 ? plan[index - 1].length : undefined);
    const offset = index === 0 ? 0 : cursor - entryTransition;
    plan.push({ clip, length, transitionFrames: entryTransition, offset });
    cursor = offset + length;
  }
  return { plan, frameCount: cursor };
}

function withoutId(subtitle) {
  const { id, ...rest } = subtitle;
  return rest;
}

function subtitle(id, startTime, endTime, text, extra = {}) {
  return { id, startTime, endTime, text, fontSize: 4, color: "#ffffff", position: "bottom", background: true, ...extra };
}

test("outputFrames：fps × 源帧数(1/2/3/10/24) × speed(0.25~4) 全矩阵符合量化公式", () => {
  let checked = 0;
  for (const fps of FPS_MATRIX) {
    for (const frameCount of SOURCE_FRAME_COUNTS) {
      for (const speed of SPEEDS) {
        for (const startFrame of [1, 17, 100]) {
          const clip = makeClip(24, startFrame, frameCount, { speed });
          const expected = Math.max(1, Math.round((clip.endFrame - clip.startFrame + 1) / clip.sourceFps / clip.speed * fps));
          assert.equal(outputFrames(clip, fps), expected, `fps=${fps} frames=${frameCount} speed=${speed} start=${startFrame}`);
          checked++;
        }
      }
    }
  }
  assert.equal(checked, 9 * 5 * 7 * 3);
});

test("outputFrames：不同 sourceFps、单帧闭区间至少 1 帧与典型变速数值", () => {
  for (const sourceFps of [8, 12, 23.976, 24, 30, 60]) {
    for (const fps of FPS_MATRIX) {
      for (const speed of SPEEDS) {
        const clip = makeClip(sourceFps, 7, 10, { speed });
        const expected = Math.max(1, Math.round((clip.endFrame - clip.startFrame + 1) / clip.sourceFps / clip.speed * fps));
        assert.equal(outputFrames(clip, fps), expected, `sourceFps=${sourceFps} fps=${fps} speed=${speed}`);
      }
    }
  }

  // 单帧闭区间：按公式可能舍入为 0 时仍至少保留 1 帧。
  const single = makeClip(24, 5, 1, { speed: 4 });
  assert.equal(Math.round(1 / 24 / 4 * 1), 0);
  assert.equal(outputFrames(single, 1), 1);
  assert.equal(outputFrames(single, 2), 1);
  assert.equal(outputFrames(single, 60), Math.max(1, Math.round(1 / 24 / 4 * 60)));
  for (const fps of FPS_MATRIX) assert.ok(outputFrames(single, fps) >= 1);

  const base = makeClip(24, 1, 24);
  assert.equal(outputFrames(base, 24), 24);
  assert.equal(outputFrames({ ...base, speed: 2 }, 24), 12);
  assert.equal(outputFrames({ ...base, speed: 0.25 }, 24), 96);
  assert.equal(outputFrames({ ...base, speed: 0.5 }, 12), 24); // 慢放一半，12fps 输出仍为 24 帧

  const short = makeClip(24, 1, 10, { speed: 4 });
  assert.equal(Math.round(10 / 24 / 4 * 1), 0);
  assert.equal(outputFrames(short, 1), 1);
});

test("transitionFrames：无 transition、未传前段长度、0 与负转场均返回 0", () => {
  for (const fps of FPS_MATRIX) {
    const plain = makeClip(24, 1, 48);
    assert.equal(transitionFrames(plain, fps, 10), 0);
    assert.equal(transitionFrames({ ...plain, transition: 0 }, fps, 10), 0);
    assert.equal(transitionFrames({ ...plain, transition: 1.5 }, fps, undefined), 0);
    assert.equal(transitionFrames({ ...plain, transition: 1.5 }, fps), 0);
    for (const negative of [-0.01, -0.5, -1, -5]) {
      assert.equal(transitionFrames({ ...plain, transition: negative }, fps, 100), 0, `fps=${fps} transition=${negative}`);
    }
  }
});

test("transitionFrames：round(t*fps) 量化与上限 floor(min(prev,len)/2) 钳制", () => {
  // 取足够长的片段，使上限不生效，只检查 round(t*fps) 量化。
  for (const fps of FPS_MATRIX) {
    for (const transition of [0.01, 0.1, 0.25, 0.3, 0.5, 0.75, 1, 1.5, 2, 3]) {
      const clip = makeClip(fps, 1, 1000, { transition });
      const expected = Math.max(0, Math.round(transition * fps));
      assert.equal(outputFrames(clip, fps), 1000);
      assert.equal(transitionFrames(clip, fps, 1000), expected, `fps=${fps} transition=${transition}`);
      assert.equal(clipTransitionFrames(clip, fps, 1000), expected);
    }
  }

  assert.equal(transitionFrames(makeClip(10, 1, 100, { transition: 0.25 }), 10, 100), 3); // 2.5 -> 3
  assert.equal(transitionFrames(makeClip(10, 1, 100, { transition: 0.01 }), 10, 100), 0);
  assert.equal(transitionFrames(makeClip(24, 1, 100, { transition: 0.01 }), 24, 100), 0); // 0.24 -> 0
  assert.equal(transitionFrames(makeClip(5, 1, 100, { transition: 0.1 }), 5, 100), 1); // 0.5 -> 1
  assert.equal(transitionFrames(makeClip(8, 1, 100, { transition: 0.25 }), 8, 100), 2);

  // 上限取 floor(min(previousLength, 当前长度) / 2)。
  // fps=10 时 makeClip(10,1,L) 的输出长度恰为 L，transition=2 需要 20 帧。
  assert.equal(transitionFrames(makeClip(10, 1, 10, { transition: 2 }), 10, 6), 3); // floor(6/2)
  assert.equal(transitionFrames(makeClip(10, 1, 5, { transition: 2 }), 10, 10), 2); // floor(5/2)
  assert.equal(transitionFrames(makeClip(10, 1, 10, { transition: 2 }), 10, 10), 5); // floor(10/2)
  assert.equal(transitionFrames(makeClip(10, 1, 10, { transition: 2 }), 10, 1), 0); // floor(1/2)
  assert.equal(transitionFrames(makeClip(10, 1, 10, { transition: 2 }), 10, 0), 0);
  assert.equal(transitionFrames(makeClip(10, 1, 10, { transition: 2 }), 10, 5), 2); // floor(5/2)
  assert.equal(transitionFrames(makeClip(10, 1, 4, { transition: 2 }), 10, 9), 2); // min 是当前长度 4
  assert.equal(transitionFrames(makeClip(10, 1, 10, { transition: 100 }), 10, 100), 5);

  // 上限场景下前后端仍保持一致。
  for (const [length, previousLength] of [[1, 1], [2, 3], [3, 2], [5, 10], [10, 5], [10, 10], [24, 7], [60, 30]]) {
    for (const fps of [10, 24, 30, 60]) {
      const clip = makeClip(fps, 1, length, { transition: 2 });
      assert.equal(transitionFrames(clip, fps, previousLength), clipTransitionFrames(clip, fps, previousLength), `fps=${fps} len=${length} prev=${previousLength}`);
    }
  }
});

test("transitionFrames：与后端 clipTransitionFrames 在多维矩阵下逐项一致", () => {
  let cases = 0;
  for (const fps of FPS_MATRIX) {
    for (const clipLength of [1, 2, 3, 5, 10, 24, 60]) {
      for (const transition of [undefined, 0, -1, 0.1, 0.25, 0.3, 0.5, 1, 2, 5]) {
        for (const previousLength of [undefined, 0, 1, 2, 3, 5, 10, 24, 60]) {
          const clip = makeClip(fps, 1, clipLength, transition === undefined ? {} : { transition });
          const front = transitionFrames(clip, fps, previousLength);
          const back = clipTransitionFrames(clip, fps, previousLength);
          assert.equal(front, back, `fps=${fps} len=${clipLength} transition=${transition} prev=${previousLength}`);
          assert.ok(Number.isInteger(front) && front >= 0);
          if (previousLength !== undefined) {
            assert.ok(front <= Math.floor(Math.min(previousLength, outputFrames(clip, fps)) / 2));
          }
          cases++;
        }
      }
    }
  }
  assert.equal(cases, 9 * 7 * 10 * 9);
});

test("clipTimeline 一致性：首段转场被忽略、上限钳制与逐段累计", () => {
  const fps = 10;
  const clips = [
    makeClip(10, 1, 10, { id: "a", transition: 5 }), // 首段转场忽略
    makeClip(10, 1, 3, { id: "b", transition: 10 }), // 上限 floor(min(10,3)/2)=1
    makeClip(10, 1, 2, { id: "c", transition: 0.5 }), // 上限 floor(min(3,2)/2)=1
    makeClip(10, 1, 4, { id: "d" }), // 无转场
  ];
  const front = frontendTimeline(clips, fps);
  const back = clipTimeline(clips, fps);
  assert.deepEqual(front, back);

  assert.deepEqual(
    front.plan.map((entry) => ({ id: entry.clip.id, length: entry.length, transitionFrames: entry.transitionFrames, offset: entry.offset })),
    [
      { id: "a", length: 10, transitionFrames: 0, offset: 0 },
      { id: "b", length: 3, transitionFrames: 1, offset: 9 },
      { id: "c", length: 2, transitionFrames: 1, offset: 11 },
      { id: "d", length: 4, transitionFrames: 0, offset: 13 },
    ],
  );
  assert.equal(front.frameCount, 17);

  assert.deepEqual(frontendTimeline([], 24), { plan: [], frameCount: 0 });
  assert.deepEqual(clipTimeline([], 24), { plan: [], frameCount: 0 });
});

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("clipTimeline 一致性：80 组确定性多片段序列前端累计与后端 plan 完全一致", () => {
  const sourceFpsPool = [8, 12, 24, 30, 60];
  const frameCountPool = [1, 2, 3, 5, 10, 24, 48, 120];
  const speedPool = [0.25, 0.5, 1, 1.5, 2, 3, 4];
  const transitionPool = [undefined, 0, -0.5, 0.1, 0.25, 0.5, 1, 2, 5, 10];
  const startPool = [1, 2, 5, 10, 24, 50];

  let sequences = 0;
  const coverage = { speedVaried: false, cropped: false, clamped: false, firstClipTransitionIgnored: false, lengthVaried: false };
  for (let seed = 1; seed <= 80; seed++) {
    const random = mulberry32(seed);
    const pick = (pool) => pool[Math.floor(random() * pool.length)];
    const fps = pick(FPS_MATRIX);
    const clipCount = 1 + Math.floor(random() * 7);
    const clips = [];
    for (let index = 0; index < clipCount; index++) {
      const startFrame = pick(startPool);
      const frameCount = pick(frameCountPool);
      const speed = pick(speedPool);
      const transition = pick(transitionPool);
      const sourceFps = pick(sourceFpsPool);
      const clip = {
        id: `seed-${seed}-clip-${index}`,
        sourceFps,
        startFrame,
        endFrame: startFrame + frameCount - 1,
        speed,
      };
      if (transition !== undefined) clip.transition = transition;
      clips.push(clip);
    }

    const front = frontendTimeline(clips, fps);
    const back = clipTimeline(clips, fps);
    assert.deepEqual(front, back, `seed=${seed} fps=${fps}`);

    assert.equal(front.plan.length, clips.length);
    for (const [index, entry] of front.plan.entries()) {
      const clip = clips[index];
      assert.equal(entry.clip, clip);
      assert.ok(Number.isInteger(entry.length) && entry.length >= 1);
      assert.ok(Number.isInteger(entry.offset) && entry.offset >= 0);
      assert.ok(Number.isInteger(entry.transitionFrames) && entry.transitionFrames >= 0);
      if (clip.speed !== 1) coverage.speedVaried = true;
      if (clip.startFrame !== 1 || clip.endFrame - clip.startFrame + 1 < 24) coverage.cropped = true;
      if (entry.length !== clips[0] && entry.length < 24) coverage.lengthVaried = true;
      if (clip.transition !== undefined && clip.transition > 0 && entry.transitionFrames < Math.round(clip.transition * fps)) coverage.clamped = true;
      if (index === 0) {
        if (clip.transition !== undefined && clip.transition > 0) coverage.firstClipTransitionIgnored = true;
        assert.equal(entry.transitionFrames, 0, "首段转场必须忽略");
        assert.equal(entry.offset, 0, "首段必须从 0 开始");
      } else {
        const previous = front.plan[index - 1];
        assert.ok(entry.offset > previous.offset);
        assert.ok(entry.offset <= previous.offset + previous.length);
        assert.equal(entry.offset, previous.offset + previous.length - entry.transitionFrames);
      }
    }
    const last = front.plan[front.plan.length - 1];
    assert.equal(front.frameCount, last.offset + last.length);
    sequences++;
  }
  assert.equal(sequences, 80);
  assert.deepEqual(
    Object.fromEntries(Object.entries(coverage).map(([key, value]) => [key, Boolean(value)])),
    { speedVaried: true, cropped: true, clamped: true, firstClipTransitionIgnored: true, lengthVaried: true },
  );
});

test("parseSrt：去 BOM、CRLF、无序号块、多行文本与默认字段", () => {
  const srt = "\uFEFF1\r\n00:00:01,000 --> 00:00:02,500\r\n第一行\r\n<b>第二行</b>\r\n\r\n00:00:03,000 --> 00:00:04,000\r\n{\\an8}无序号块\r\n\r\n3\r\n00:00:05,000 --> 00:00:06,000\r\n第三段";
  const subtitles = parseSrt(srt);
  assert.equal(subtitles.length, 3);

  const defaults = { fontSize: 4, color: "#ffffff", position: "bottom", background: true };
  assert.deepEqual(withoutId(subtitles[0]), { startTime: 1, endTime: 2.5, text: "第一行\n<b>第二行</b>", ...defaults });
  assert.deepEqual(withoutId(subtitles[1]), { startTime: 3, endTime: 4, text: "{\\an8}无序号块", ...defaults });
  assert.deepEqual(withoutId(subtitles[2]), { startTime: 5, endTime: 6, text: "第三段", ...defaults });

  for (const item of subtitles) {
    assert.deepEqual(Object.keys(item).sort(), ["background", "color", "endTime", "fontSize", "id", "position", "startTime", "text"]);
    assert.match(item.id, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  }
  assert.equal(new Set(subtitles.map((item) => item.id)).size, 3);
});

test("parseSrt：时间码边界与毫秒精度", () => {
  const boundaries = parseSrt("1\n00:00:00,000 --> 00:00:00,001\n零起点\n\n2\n01:02:03,004 --> 23:59:59,999\n全天");
  assert.equal(boundaries.length, 2);
  assert.equal(boundaries[0].startTime, 0);
  assert.equal(boundaries[0].endTime, 0.001);
  assert.equal(boundaries[1].startTime, 1 * 3600 + 2 * 60 + 3 + 4 / 1000);
  assert.equal(boundaries[1].endTime, 23 * 3600 + 59 * 60 + 59 + 999 / 1000);

  const oneMs = parseSrt("00:00:01,000 --> 00:00:01,001\n一毫秒");
  assert.equal(oneMs[0].startTime, 1);
  assert.equal(oneMs[0].endTime, 1 + 1 / 1000);
  assert.ok(Math.abs(oneMs[0].endTime - oneMs[0].startTime - 0.001) < 1e-12);

  // 块之间的空行允许包含空格与制表符，也允许多个连续空行。
  const spaced = parseSrt("1\n00:00:00,000 --> 00:00:01,000\n甲\n \t \n\n2\n00:00:02,000 --> 00:00:03,000\n乙");
  assert.equal(spaced.length, 2);
  assert.deepEqual(spaced.map((item) => item.text), ["甲", "乙"]);
  assert.equal(spaced[1].startTime, 2);
});

test("parseSrt：HTML 标签与 ASS 控制码按纯文本原样保留", () => {
  const text = "<b>粗体</b> & <i>斜体</i>\n  {\\an8}\\N 第二行\n<script>alert(1)</script>";
  const subtitles = parseSrt(`1\n00:00:00,500 --> 00:00:02,000\n${text}`);
  assert.equal(subtitles.length, 1);
  assert.equal(subtitles[0].text, text);
  assert.equal(subtitles[0].startTime, 0.5);
  assert.equal(subtitles[0].endTime, 2);
});

test("parseSrt：非法时间码、起止倒置、空输入与缺正文均抛错", () => {
  assert.throws(() => parseSrt(""), /SRT 须包含 1–200 条字幕/);
  assert.throws(() => parseSrt("  \n\t \n"), /SRT 须包含 1–200 条字幕/);
  assert.throws(() => parseSrt("\uFEFF"), /SRT 须包含 1–200 条字幕/);

  const malformed = [
    "00:00:60,000 --> 00:00:61,000\n甲",
    "00:00:01.000 --> 00:00:02.000\n甲",
    "0:00:01,000 --> 0:00:02,000\n甲",
    "100:00:01,000 --> 100:00:02,000\n甲",
    "00:60:00,000 --> 01:00:01,000\n甲",
    "00:00:00,000 --> 00:00:01,000 多余\n甲",
    "not a timestamp\n甲",
    "1\nnot a timestamp\n甲",
    "1\n00:00:01,000 --> 00:00:02,000",
    "00:00:01,000 --> 00:00:02,000\n   ",
    "1\n00:00:01,000 --> 00:00:02,000\n   ",
    "说明文字\n00:00:01,000 --> 00:00:02,000\n甲",
    "1\n00:00:01,000-->\n00:00:02,000\n甲",
  ];
  for (const bad of malformed) {
    assert.throws(() => parseSrt(bad), /第 1 条 SRT 格式无效/, JSON.stringify(bad));
  }

  const reversed = [
    "00:00:01,000 --> 00:00:01,000\n甲",
    "00:00:02,000 --> 00:00:01,999\n甲",
  ];
  for (const bad of reversed) {
    assert.throws(() => parseSrt(bad), /第 1 条字幕的结束时间须晚于开始时间/, JSON.stringify(bad));
  }

  assert.throws(
    () => parseSrt("1\n00:00:00,000 --> 00:00:01,000\n甲\n\n2\n00:00:03,000 --> 00:00:02,000\n乙"),
    /第 2 条字幕的结束时间须晚于开始时间/,
  );
  assert.throws(
    () => parseSrt("1\n00:00:00,000 --> 00:00:01,000\n甲\n\n2\n00:00:02,000 --> 00:00:03,000"),
    /第 2 条 SRT 格式无效/,
  );
});

test("parseSrt：200 条可解析且 id 唯一，201 条被拒绝", () => {
  const build = (count) => Array.from({ length: count }, (_, index) => `${index + 1}\n00:00:00,000 --> 00:00:01,000\n字幕 ${index + 1}`).join("\n\n");
  const accepted = parseSrt(build(200));
  assert.equal(accepted.length, 200);
  assert.equal(new Set(accepted.map((item) => item.id)).size, 200);
  assert.equal(accepted[0].text, "字幕 1");
  assert.equal(accepted[199].text, "字幕 200");
  assert.throws(() => parseSrt(build(201)), /SRT 须包含 1–200 条字幕/);
});

test("subtitlesToSrt：乱序按开始时间排序、补零格式与毫秒进位", () => {
  const input = [
    subtitle("c", 65.007, 66, "第三"),
    subtitle("a", 0, 1.5, "第一\n第二行"),
    subtitle("b", 1.2345, 2.0004, "<b>标签</b>"),
  ];
  const snapshot = JSON.parse(JSON.stringify(input));
  const output = subtitlesToSrt(input);
  const expected = "1\n00:00:00,000 --> 00:00:01,500\n第一\n第二行\n\n2\n00:00:01,235 --> 00:00:02,000\n<b>标签</b>\n\n3\n00:01:05,007 --> 00:01:06,000\n第三\n";
  assert.equal(output, expected);
  assert.deepEqual(input, snapshot, "输入数组的顺序与内容不应被修改");

  assert.equal(subtitlesToSrt([subtitle("r1", 0.9996, 2.0004, "进位")]), "1\n00:00:01,000 --> 00:00:02,000\n进位\n");
  assert.equal(subtitlesToSrt([subtitle("r2", 59.9996, 61.0004, "跨分")]), "1\n00:01:00,000 --> 00:01:01,000\n跨分\n");
  assert.equal(subtitlesToSrt([subtitle("r3", 3599.9996, 3601.2, "跨时")]), "1\n01:00:00,000 --> 01:00:01,200\n跨时\n");
  assert.equal(subtitlesToSrt([subtitle("r4", 0.0004, 0.0005, "零点五")]), "1\n00:00:00,000 --> 00:00:00,001\n零点五\n");
  assert.equal(subtitlesToSrt([subtitle("r5", 9.009, 59.999, "补零")]), "1\n00:00:09,009 --> 00:00:59,999\n补零\n");
});

test("subtitlesToSrt：与 parseSrt 往返保持时间与文本，不输出内部字段", () => {
  const input = [
    subtitle("verify-id-2", 2.753, 4.001, "第二行\n<b>多行</b>", {
      fontSize: 9,
      color: "#abcdef",
      position: "top",
      background: false,
      font: "kai",
      fontWeight: "bold",
      outline: true,
    }),
    subtitle("verify-id-1", 0.5, 2.25, String.raw`{\an8}第一行`, {
      fontSize: 3,
      color: "#123456",
      position: "center",
      background: true,
    }),
  ];
  const srt = subtitlesToSrt(input);
  for (const token of ["verify-id-1", "verify-id-2", "#abcdef", "#123456", "fontSize", "color", "position", "background", "fontWeight", "outline", "font", "kai", "bold", "top", "center"]) {
    assert.ok(!srt.includes(token), `导出 SRT 不应包含内部字段或样式值：${token}`);
  }

  const parsed = parseSrt(srt);
  assert.equal(parsed.length, 2);
  assert.deepEqual(
    parsed.map((item) => ({ startTime: item.startTime, endTime: item.endTime, text: item.text })),
    [
      { startTime: 0.5, endTime: 2.25, text: String.raw`{\an8}第一行` },
      { startTime: 2.753, endTime: 4.001, text: "第二行\n<b>多行</b>" },
    ],
  );
  for (const item of parsed) {
    assert.equal(item.fontSize, 4);
    assert.equal(item.color, "#ffffff");
    assert.equal(item.position, "bottom");
    assert.equal(item.background, true);
    assert.notEqual(item.id, "verify-id-1");
    assert.notEqual(item.id, "verify-id-2");
  }
  assert.equal(new Set(parsed.map((item) => item.id)).size, 2);
  assert.equal(subtitlesToSrt([]), "");
});

// ---------------------------------------------------------------------------
// 静态契约检查：前端直接引用的 API 路由与后端 AnimeController 路由定义比对
// ---------------------------------------------------------------------------

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, "../../..");
const INDEX_SOURCE = readFileSync(join(repositoryRoot, "apps/vue-frontend/src/views/anime/index.vue"), "utf8");
const EDITOR_SOURCE = readFileSync(join(repositoryRoot, "apps/vue-frontend/src/views/anime/components/video-editor.vue"), "utf8");
const CONTROLLER_SOURCE = readFileSync(join(repositoryRoot, "src/anime/anime.controller.ts"), "utf8");

function parseControllerRoutes(source) {
  const routes = [];
  const decorator = /@(Get|Post|Put|Patch|Delete)\("([^"]*)"\)/g;
  let match;
  while ((match = decorator.exec(source))) {
    routes.push({
      method: match[1].toUpperCase(),
      path: match[2],
      segments: match[2].split("/").filter(Boolean),
    });
  }
  return routes;
}

function getLineAt(source, offset) {
  const start = source.lastIndexOf("\n", offset - 1) + 1;
  let end = source.indexOf("\n", offset);
  if (end === -1) end = source.length;
  return source.slice(start, end);
}

function skipQuoted(text, start) {
  const quote = text[start];
  for (let index = start + 1; index < text.length; index++) {
    if (text[index] === "\\") {
      index++;
      continue;
    }
    if (text[index] === quote) return index;
  }
  return text.length - 1;
}

function splitTopLevel(text) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '"' || char === "'" || char === "`") {
      index = skipQuoted(text, index);
      continue;
    }
    if (char === "(" || char === "{" || char === "[") depth++;
    else if (char === ")" || char === "}" || char === "]") depth--;
    else if (char === "," && depth === 0) {
      parts.push(text.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}

function unquoteLiteral(literal) {
  if (literal.startsWith("`")) return literal.slice(1, -1);
  if (literal.startsWith('"')) {
    try {
      return JSON.parse(literal);
    } catch {
      return literal.slice(1, -1);
    }
  }
  return literal.slice(1, -1);
}

function extractRequestCalls(source) {
  const calls = [];
  const needle = "request";
  let index = 0;
  while ((index = source.indexOf(needle, index)) !== -1) {
    const before = source[index - 1] ?? "";
    const after = source[index + needle.length] ?? "";
    if (/[\w$]/.test(before) || /[\w$]/.test(after)) {
      index += needle.length;
      continue;
    }
    if (/function\s*$/.test(source.slice(Math.max(0, index - 20), index))) {
      index += needle.length;
      continue;
    }
    let cursor = index + needle.length;
    while (/\s/.test(source[cursor] ?? "")) cursor++;
    if (source[cursor] === "<") {
      let depth = 0;
      do {
        if (source[cursor] === "<") depth++;
        else if (source[cursor] === ">") depth--;
        cursor++;
      } while (cursor < source.length && depth > 0);
      while (/\s/.test(source[cursor] ?? "")) cursor++;
    }
    if (source[cursor] !== "(") {
      index += needle.length;
      continue;
    }
    let depth = 0;
    let end = cursor;
    for (; end < source.length; end++) {
      const char = source[end];
      if (char === '"' || char === "'" || char === "`") {
        end = skipQuoted(source, end);
        continue;
      }
      if (char === "(") depth++;
      else if (char === ")") {
        depth--;
        if (depth === 0) break;
      }
    }
    calls.push({ argsText: source.slice(cursor + 1, end), offset: index });
    index = end + 1;
  }
  return calls;
}

function extractStringLiterals(expression) {
  const literals = [];
  for (let index = 0; index < expression.length; index++) {
    const char = expression[index];
    if (char !== '"' && char !== "'" && char !== "`") continue;
    const end = skipQuoted(expression, index);
    literals.push(expression.slice(index, end + 1));
    index = end;
  }
  return literals;
}

function stripQueryAndHash(path) {
  let depth = 0;
  for (let index = 0; index < path.length; index++) {
    if (path[index] === "$" && path[index + 1] === "{") {
      depth++;
      index++;
      continue;
    }
    if (path[index] === "}" && depth > 0) {
      depth--;
      continue;
    }
    if (depth === 0 && (path[index] === "?" || path[index] === "#")) return path.slice(0, index);
  }
  return path;
}

function findNearestPrecedingUnion(source, offset, paramName) {
  const functionPattern = /(?:async\s+)?function\s+\w+\s*\(([^)]*)\)/g;
  let match;
  let chosen = null;
  while ((match = functionPattern.exec(source))) {
    if (match.index > offset) break;
    const paramPattern = new RegExp(`(?:^|,)\\s*${paramName}\\s*:\\s*((?:"[^"]+"\\s*\\|?\\s*)+)`);
    const paramMatch = match[1].match(paramPattern);
    if (paramMatch) chosen = [...paramMatch[1].matchAll(/"([^"]+)"/g)].map((item) => item[1]);
  }
  return chosen;
}

function findNearestPrecedingPathValues(source, offset) {
  const pattern = /const\s+path\s*=\s*batch\s*\?\s*"([^"]+)"\s*:\s*`([^`]+)`/g;
  let match;
  let chosen = null;
  while ((match = pattern.exec(source))) {
    if (match.index > offset) break;
    chosen = [match[1], match[2]];
  }
  return chosen;
}

function resolveDynamicValue(expression, context) {
  const compact = expression.replace(/\s+/g, "");
  if (compact === "path") return findNearestPrecedingPathValues(context.source, context.offset) ?? [":param"];
  if (compact === "action") return findNearestPrecedingUnion(context.source, context.offset, "action") ?? [":param"];
  if (compact === "kind") {
    const union = findNearestPrecedingUnion(context.source, context.offset, "kind");
    if (!union) return [":param"];
    const excluded = new Set([...context.line.matchAll(/kind\s*===\s*"([^"]+)"/g)].map((item) => item[1]));
    const values = union.filter((value) => !excluded.has(value));
    return values.length ? values : [":param"];
  }
  if (/^(?:props\.)?apiBase$/.test(compact)) return [""];
  return [":param"];
}

function expandDynamicTokens(path, context, depth = 0) {
  if (depth > 8) throw new Error(`路由动态段展开层级过深：${path}`);
  const match = /\$\{([^{}]*)\}/.exec(path);
  if (!match) return [path];
  const replacements = resolveDynamicValue(match[1], context);
  const results = [];
  for (const replacement of replacements) {
    const next = path.slice(0, match.index) + replacement + path.slice(match.index + match[0].length);
    results.push(...expandDynamicTokens(next, context, depth + 1));
  }
  return [...new Set(results)];
}

function normalizeRouteLiteral(literal, source, offset, line) {
  let path = literal;
  path = path.replace(/^\$\{\s*(?:props\.)?apiBase\s*\}\/api\/anime\//, "");
  path = path.replace(/^\/?api\/anime\//, "");
  path = stripQueryAndHash(path);
  const expanded = expandDynamicTokens(path, { source, offset, line });
  return expanded.map((value) => value.replace(/^\/+|\/+$/g, "")).filter(Boolean);
}

function isRequestHelperTemplate(content) {
  return /^\$\{\s*(?:props\.)?apiBase\s*\}\/api\/anime\/\$\{\s*path\s*\}$/.test(content);
}

function collectRequestRoutes(source, file) {
  const routes = [];
  for (const call of extractRequestCalls(source)) {
    const args = splitTopLevel(call.argsText).map((part) => part.trim());
    const first = args[0] ?? "";
    const second = args[1] ?? "";
    const literals = extractStringLiterals(first).map(unquoteLiteral);
    if (!literals.length) continue;
    const methods = [...second.matchAll(/"(GET|POST|PUT|PATCH|DELETE)"/g)].map((item) => item[1]);
    const methodList = methods.length ? [...new Set(methods)] : ["GET"];
    let pairs;
    if (literals.length === 1) {
      pairs = methodList.map((method) => ({ method, literal: literals[0] }));
    } else if (literals.length === methodList.length) {
      pairs = literals.map((literal, index) => ({ method: methodList[index], literal }));
    } else {
      pairs = literals.flatMap((literal) => methodList.map((method) => ({ method, literal })));
    }
    const line = getLineAt(source, call.offset);
    for (const { method, literal } of pairs) {
      if (isRequestHelperTemplate(literal)) continue;
      for (const normalized of normalizeRouteLiteral(literal, source, call.offset, line)) {
        routes.push({ method, segments: normalized.split("/").filter(Boolean), file, raw: literal });
      }
    }
  }
  return routes;
}

function collectUrlRoutes(source, file) {
  const routes = [];
  const literalPattern = /`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'/g;
  let match;
  while ((match = literalPattern.exec(source))) {
    const literal = match[0];
    let content = unquoteLiteral(literal);
    // Vue 模板属性会把反引号模板再包在双引号内（:src="`...`"），提取后去掉外层反引号。
    if (literal.startsWith('"') && content.startsWith("`") && content.endsWith("`") && content.length >= 2) {
      content = content.slice(1, -1);
    }
    if (!content.includes("/api/anime/")) continue;
    if (isRequestHelperTemplate(content)) continue;
    const line = getLineAt(source, match.index);
    let method = "GET";
    const fetchMethod = line.match(/method:\s*"(GET|POST|PUT|PATCH|DELETE)"/);
    const xhrMethod = line.match(/xhr\.open\("(GET|POST|PUT|PATCH|DELETE)"/);
    if (fetchMethod) method = fetchMethod[1];
    else if (xhrMethod) method = xhrMethod[1];
    for (const normalized of normalizeRouteLiteral(content, source, match.index, line)) {
      routes.push({ method, segments: normalized.split("/").filter(Boolean), file, raw: content });
    }
  }
  return routes;
}

function routeKey(route) {
  return `${route.method} /${route.segments.join("/")}`;
}

function routeMatches(frontend, controller) {
  if (frontend.method !== controller.method) return false;
  if (frontend.segments.length !== controller.segments.length) return false;
  return controller.segments.every((controllerSegment, index) => {
    const frontendSegment = frontend.segments[index];
    if (!frontendSegment) return false;
    if (controllerSegment.startsWith(":")) return true;
    if (frontendSegment.startsWith(":")) return true;
    return frontendSegment === controllerSegment;
  });
}

function collectFrontendRoutes() {
  const all = [
    ...collectRequestRoutes(INDEX_SOURCE, "index.vue"),
    ...collectUrlRoutes(INDEX_SOURCE, "index.vue"),
    ...collectRequestRoutes(EDITOR_SOURCE, "video-editor.vue"),
    ...collectUrlRoutes(EDITOR_SOURCE, "video-editor.vue"),
  ];
  const unique = new Map();
  for (const route of all) {
    const key = routeKey(route);
    if (!unique.has(key)) unique.set(key, { ...route, sources: new Set([route.file]) });
    else unique.get(key).sources.add(route.file);
  }
  return { all, unique: [...unique.values()] };
}

test("静态契约：前端直接引用的 API 路由均能在 AnimeController 找到匹配定义", () => {
  const controllerRoutes = parseControllerRoutes(CONTROLLER_SOURCE);
  assert.ok(CONTROLLER_SOURCE.includes('@Controller("api/anime")'), "控制器基础路径应为 api/anime");
  assert.ok(controllerRoutes.length >= 50, `控制器路由数量异常：${controllerRoutes.length}`);

  const { all, unique } = collectFrontendRoutes();
  assert.ok(all.length >= 60, `提取的前端路由引用过少，提取逻辑可能失效：${all.length}`);
  assert.ok(unique.length >= 40, `去重后的前端路由数量异常：${unique.length}`);
  assert.ok(unique.some((route) => route.sources.has("index.vue")), "未提取到 index.vue 的路由");
  assert.ok(unique.some((route) => route.sources.has("video-editor.vue")), "未提取到 video-editor.vue 的路由");

  const keys = new Set(unique.map(routeKey));
  const requiredRoutes = [
    ["POST", "models/continue-story"],
    ["POST", "models/check-text"],
    ["POST", "models"],
    ["PUT", "settings"],
    ["GET", "settings"],
    ["GET", "request-logs"],
    ["GET", "capabilities"],
    ["GET", "tasks"],
    ["GET", "projects"],
    ["POST", "projects"],
    ["POST", "projects/import"],
    ["POST", "projects/import-backup"],
    ["POST", "projects/batch-delete"],
    ["GET", "projects/:param"],
    ["PATCH", "projects/:param"],
    ["DELETE", "projects/:param"],
    ["POST", "projects/:param/duplicate"],
    ["PATCH", "projects/:param/storyboard"],
    ["POST", "projects/:param/plan"],
    ["POST", "projects/:param/generate"],
    ["POST", "projects/:param/pause"],
    ["POST", "projects/:param/export"],
    ["POST", "projects/:param/export-gif"],
    ["PATCH", "projects/:param/context"],
    ["DELETE", "projects/:param/context"],
    ["GET", "projects/:param/context.png"],
    ["POST", "projects/:param/references"],
    ["GET", "projects/:param/references/:param/image"],
    ["DELETE", "projects/:param/references/:param"],
    ["POST", "projects/:param/frames/regenerate-batch"],
    ["POST", "projects/:param/frames/:param/regenerate"],
    ["POST", "projects/:param/frames/:param/restore"],
    ["GET", "projects/:param/frames/:param"],
    ["GET", "projects/:param/frames/:param/thumbnail.png"],
    ["GET", "projects/:param/frames/:param/history"],
    ["GET", "projects/:param/frames/:param/history/:param"],
    ["GET", "projects/:param/frames/1"],
    ["GET", "projects/:param/frames/1/thumbnail.png"],
    ["GET", "projects/:param/film"],
    ["GET", "projects/:param/film.gif"],
    ["GET", "projects/:param/originals.zip"],
    ["GET", "projects/:param/storyboard.json"],
    ["GET", "projects/:param/backup.zip"],
    ["GET", "media"],
    ["POST", "media/video"],
    ["POST", "media/audio"],
    ["GET", "media/:param/content"],
    ["GET", "media/:param/thumbnail.png"],
    ["GET", "media/:param/waveform"],
    ["GET", "edits"],
    ["POST", "edits"],
    ["GET", "edits/:param"],
    ["PATCH", "edits/:param"],
    ["POST", "edits/:param/export"],
    ["POST", "edits/:param/cancel"],
    ["GET", "edits/:param/film.mp4"],
  ];
  for (const [method, path] of requiredRoutes) {
    assert.ok(keys.has(`${method} /${path}`), `缺少预期提取路由：${method} /${path}`);
  }

  const missing = [];
  for (const route of unique) {
    if (!controllerRoutes.some((controller) => routeMatches(route, controller))) {
      missing.push({
        method: route.method,
        path: `/${route.segments.join("/")}`,
        raw: route.raw,
        sources: [...route.sources],
      });
    }
  }
  assert.deepEqual(missing, [], `以下前端代码引用的路由在 AnimeController 中找不到匹配定义：${JSON.stringify(missing)}`);
});
