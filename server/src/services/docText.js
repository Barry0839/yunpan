import WordExtractor from 'word-extractor';

const extractor = new WordExtractor();

/**
 * 提取 Word 97-2003(.doc) / .docx 正文纯文本。
 * 浏览器无法直接渲染 .doc 二进制格式，这里做文本级降级预览，
 * .docx 则由前端 docx-preview 还原排版。
 */
export async function extractWordText(fullPath) {
  const doc = await extractor.extract(fullPath);
  return doc.getBody();
}
