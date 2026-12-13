// ============================================================
// 把模型自己写出来的两段拆开
// ------------------------------------------------------------
// 有些免费源（Pollinations、Gemini、Groq…）没有独立的 reasoning
// 通道：不管怎么问，它们只回一串正文，思考过程拿不到。
// 于是换个办法 —— 让模型把推理写在正文前面，两段都用标记隔开：
//
//   ### THINKING
//   （2-4 句推理）
//   ### ANSWER
//   （给用户的正文）
//
// 服务端把 ### THINKING 段送进「思考过程」卡片，### ANSWER 段才是
// 回答。模型不听话（没按格式写）就退回老样子：整段都当正文，
// 一个字都不丢。
// ============================================================

'use strict';

const THINK_HEAD = '### THINKING';
const ANSWER_HEAD = '### ANSWER';

// 一直没等到 THINKING 标记 —— 超过这个长度就不等了，整段当正文。
const MAX_PROBE = 240;
// 思考段一直没等到 ANSWER 标记 —— 超过这个长度也当正文。
const MAX_THINK = 4000;

function makeSectionSplitter(onThink, onAnswer) {
  let phase = 'seek';   // seek → think → answer
  let buf = '';

  function asAnswer(text) {
    phase = 'answer';
    buf = '';
    if (text) onAnswer(text);
  }

  return {
    // 喂进来一段正文，它自己知道该去思考段还是正文段。
    push(text) {
      if (phase === 'answer') { onAnswer(text); return; }
      buf += String(text || '');

      if (phase === 'seek') {
        const i = buf.indexOf(THINK_HEAD);
        if (i < 0) {
          if (buf.length > MAX_PROBE) asAnswer(buf);
          return;
        }
        // 标记前面只允许有空白 —— 前面有正文就说明模型没按格式写，
        // 整段当正文（别把内容拆错地方，也别把它丢了）。
        if (!/^\s*$/.test(buf.slice(0, i))) { asAnswer(buf); return; }
        buf = buf.slice(i + THINK_HEAD.length);
        phase = 'think';
      }

      const j = buf.indexOf(ANSWER_HEAD);
      if (j >= 0) {
        const think = buf.slice(0, j).trim();
        const rest = buf.slice(j + ANSWER_HEAD.length);
        buf = '';
        phase = 'answer';
        if (think) onThink(think);
        if (rest) onAnswer(rest);
        return;
      }
      // 思考段还没收尾：再等等；太长就当正文。
      if (buf.length > MAX_THINK) asAnswer(buf);
    },

    // 流结束了：还剩什么就当正文给出去，别把内容吞了。
    flush() {
      if (phase === 'answer' || !buf) return;
      let rest = buf;
      // 模型只写了 THINKING、没写 ANSWER —— 去掉标记当正文。
      if (rest.indexOf(THINK_HEAD) === 0) rest = rest.slice(THINK_HEAD.length);
      asAnswer(rest);
    }
  };
}

// ============================================================
// 剥掉思考段落开头的「标签行」
// ------------------------------------------------------------
// 模型经常在推理前面自己写一行 Reasoning: / reasoning /
// 思考过程：之类的标签。这行对用户没有意义，而且会跟卡片
// 自己的标题叠在一起 —— 卡片上只剩三个点，标签也得一起去掉。
// 只看第一行：推理正文里如果真的提到 reasoning 这个词，
// 那是内容的一部分，不该动。
const THINK_LABELS = [
  'reasoning', 'reasoning:', 'reasoning trace', 'thinking', 'thinking:',
  'thought', 'thoughts', 'thought process', 'chain of thought',
  '思考', '思考:', '思考过程', '思考过程:', '推理', '推理:', '推理过程',
];

// 去掉 markdown 的 ** * _ 和空白，只留纯文字来比对。
function normalizeHead(line) {
  return String(line)
    .replace(/^[\s#*_~>\-]+/, '')
    .replace(/[\s#*_~]+$/, '')
    .replace(/[:：]$/, '')
    .trim()
    .toLowerCase();
}

// 剥掉首行的标签（如果有）。返回剩下的思考正文。
function stripThinkLabel(text) {
  if (typeof text !== 'string' || !text) return text;
  const nl = text.indexOf('\n');
  const first = nl >= 0 ? text.slice(0, nl) : text;
  const rest = nl >= 0 ? text.slice(nl + 1) : '';
  const head = normalizeHead(first);
  if (!head) return text;
  if (THINK_LABELS.includes(head)) return rest.replace(/^\s+/, '');
  return text;
}

module.exports = { makeSectionSplitter, THINK_HEAD, ANSWER_HEAD, stripThinkLabel };
