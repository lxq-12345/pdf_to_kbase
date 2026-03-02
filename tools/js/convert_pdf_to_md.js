const fs = require('fs');
const path = require('path');
const { default: PDFParse } = require('pdf-parse');

// 配置
const pdfPath = process.argv[2] || 'd:/usr/百信公司项目/pdf_to_kbase/TaiShan-200服务器资料/07升级指导书/TaiShan 机架服务器 升级指导书 26.pdf';
const outputPath = process.argv[3] || 'd:/usr/百信公司项目/pdf_to_kbase/TaiShan-200服务器资料/转换文档/14_TaiShan_升级指导书.md';

// 主函数
async function convertPdfToMarkdown() {
  try {
    console.log('开始转换PDF文件...');
    console.log('输入文件:', pdfPath);
    console.log('输出文件:', outputPath);

    // 读取PDF文件
    const pdfBuffer = fs.readFileSync(pdfPath);

    // 解析PDF
    const pdfData = await PDFParse(pdfBuffer);

    // 提取文本内容
    const text = pdfData.text;
    const numpages = pdfData.numpages;
    const info = pdfData.info;

    console.log(`PDF信息: ${numpages}页`);
    console.log(`标题: ${info?.Title || '未知'}`);
    console.log(`作者: ${info?.Author || '未知'}`);

    // 转换为Markdown格式
    const markdown = convertToMarkdown(text, info);

    // 确保输出目录存在
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // 写入Markdown文件
    fs.writeFileSync(outputPath, markdown, 'utf8');

    console.log('✓ PDF转换完成');
    console.log('✓ 输出文件已保存');
    console.log(`✓ 文件大小: ${fs.statSync(outputPath).size} 字节`);

  } catch (error) {
    console.error('转换出错:', error.message);
    process.exit(1);
  }
}

// 转换为Markdown格式
function convertToMarkdown(text, info) {
  // 清理文本
  let cleanText = text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // 构建Markdown文档
  let markdown = '';

  // 添加元数据注释
  markdown += '<!-- Generated from PDF using pdf-parse -->\n';
  markdown += '<!-- Conversion date: ' + new Date().toISOString() + ' -->\n\n';

  // 添加标题
  if (info?.Title) {
    markdown += `# ${info.Title}\n\n`;
  } else {
    markdown += '# TaiShan 升级指导书\n\n';
  }

  // 添加文档信息
  if (info?.Author) {
    markdown += `**作者**: ${info.Author}\n\n`;
  }
  if (info?.Subject) {
    markdown += `**主题**: ${info.Subject}\n\n`;
  }
  if (info?.Creator) {
    markdown += `**创建工具**: ${info.Creator}\n\n`;
  }

  // 添加分隔线
  markdown += '---\n\n';

  // 处理内容
  const lines = cleanText.split('\n');
  let inToc = false;
  let currentHeading = '';

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    if (!line.trim()) {
      // 保持空行但限制数量
      if (i > 0 && lines[i-1].trim() !== '') {
        markdown += '\n';
      }
      continue;
    }

    // 检测目录
    if (line.includes('目录') || line.includes('Contents') || line.includes('Table of Contents')) {
      inToc = true;
      markdown += '\n## 目录\n\n';
      continue;
    }

    // 检测章节号（如：1、2、2.1 等）
    if (/^\s*\d+(\.\d+)*\s+/.test(line)) {
      const match = line.match(/^\s*(\d+(?:\.\d+)*)\s+(.*)/);
      if (match) {
        const level = (match[1].match(/\./g) || []).length + 2;
        const title = match[2].trim();
        currentHeading = title;

        let heading = '#'.repeat(level) + ' ' + match[1] + ' ' + title;
        markdown += heading + '\n\n';
        inToc = false;
        continue;
      }
    }

    // 检测全大写标题（通常是小标题）
    if (line.match(/^[A-Z\s]+$/) && line.length > 5 && line.length < 100) {
      markdown += '### ' + line.trim() + '\n\n';
      continue;
    }

    // 检测链接
    if (line.includes('http://') || line.includes('https://')) {
      line = line.replace(
        /(https?:\/\/[^\s]+)/g,
        '[$1]($1)'
      );
    }

    // 检测邮箱
    if (line.includes('@')) {
      line = line.replace(
        /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
        '[$1](mailto:$1)'
      );
    }

    // 检测编号列表
    if (/^\s*\d+\.\s+/.test(line)) {
      markdown += line.trim() + '\n';
      continue;
    }

    // 检测项目符号列表
    if (/^\s*[-•*]\s+/.test(line)) {
      markdown += line + '\n';
      continue;
    }

    // 普通文本行
    if (line.trim()) {
      markdown += line + '\n';
    }
  }

  // 添加脚注
  markdown += '\n---\n\n';
  markdown += '> **转换说明**: 本文档由PDF文件自动转换为Markdown格式 (v1.1规范)\n';
  markdown += '> **转换工具**: pdf-parse + Node.js\n';
  markdown += `> **转换时间**: ${new Date().toLocaleString('zh-CN')}\n`;

  return markdown;
}

// 运行转换
convertPdfToMarkdown();
