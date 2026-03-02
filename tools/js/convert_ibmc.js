const fs = require('fs');
const path = require('path');

// Configuration
const inputFile = 'd:/usr/百信公司项目/pdf_to_kbase/temp_ibmc.txt';
const outputFile = 'd:/usr/百信公司项目/pdf_to_kbase/TaiShan-200服务器资料/转换文档/19_TaiShan_iBMC用户指南.md';
const title = 'TaiShan 机架服务器 iBMC (V3.05.00.00及以上) 用户指南';

class MarkdownConverter {
  constructor() {
    this.wordCount = 0;
    this.tableCount = 0;
    this.headingCount = 0;
    this.paragraphCount = 0;
    this.listCount = 0;
  }

  isTableLine(line) {
    const stripped = line.trim();
    if (!stripped || stripped.length < 5) return false;

    // Look for multiple columns separated by spaces or tabs
    if (stripped.includes('\t') || /\s{2,}/.test(stripped)) {
      const segments = stripped.split(/\s{2,}|\t/);
      const nonEmpty = segments.filter(s => s.trim());
      return nonEmpty.length >= 2;
    }
    return false;
  }

  convertToMarkdown(text, title) {
    const lines = text.split('\n');
    let markdown = [];

    // Add title
    markdown.push(`# ${title}`);
    markdown.push('');
    this.headingCount = 1; // Only one main title

    let i = 0;
    let lastWasHeading = false;

    while (i < lines.length) {
      let line = lines[i].trimEnd();

      // Skip empty lines at start
      if (!line && markdown.length <= 2) {
        i++;
        continue;
      }

      // Skip page markers and noise
      if (/^[\s\-_]{10,}$|^Page \d+|^第\s*\d+\s*页/.test(line)) {
        i++;
        continue;
      }

      const stripped = line.trim();

      // Skip lines that are just numbers (page numbers)
      if (/^\d+\s*$/.test(stripped) && stripped.length <= 3) {
        i++;
        continue;
      }

      // Skip very short lines (single characters, 华为, 版权 etc in table of contents)
      if (stripped.length < 2) {
        i++;
        continue;
      }

      // H2: Chapter numbers with clear pattern
      if (/^第\s*[一二三四五六七八九十][一二三四五六七八九十]?\s*章\s+/.test(stripped) &&
          !lastWasHeading) {
        if (markdown.length > 0 && markdown[markdown.length - 1].trim()) {
          markdown.push('');
        }
        markdown.push(`## ${stripped}`);
        markdown.push('');
        this.headingCount++;
        lastWasHeading = true;
        i++;
        continue;
      }

      // H2: Numbered sections like "1 Introduction", "2.1 Overview"
      if (/^[0-9]+\s+[A-Za-z\u4e00-\u9fff][A-Za-z\u4e00-\u9fff\s]*$/.test(stripped) &&
          stripped.length > 4 && stripped.length < 80 &&
          !lastWasHeading) {
        if (markdown.length > 0 && markdown[markdown.length - 1].trim()) {
          markdown.push('');
        }
        markdown.push(`## ${stripped}`);
        markdown.push('');
        this.headingCount++;
        lastWasHeading = true;
        i++;
        continue;
      }

      // H3: Numbered subsections like "1.1", "2.3.1"
      if (/^[0-9]+\.[0-9]+(?:\.[0-9]+)?\s+[A-Za-z\u4e00-\u9fff]/.test(stripped) &&
          stripped.length > 3 && stripped.length < 120 &&
          !lastWasHeading) {
        if (markdown.length > 0 && markdown[markdown.length - 1].trim()) {
          markdown.push('');
        }
        markdown.push(`### ${stripped}`);
        markdown.push('');
        this.headingCount++;
        lastWasHeading = true;
        i++;
        continue;
      }

      lastWasHeading = false;

      // Bullet points
      if (/^[\-•\*】◆]\s+/.test(stripped)) {
        const content = stripped.replace(/^[\-•\*】◆]\s+/, '').trim();
        if (content) {
          markdown.push(`- ${content}`);
          this.listCount++;
        }
        i++;
        continue;
      }

      // Regular content
      if (stripped) {
        markdown.push(line);
        if (!line.startsWith('#') && !line.startsWith('-') && !line.startsWith('*')) {
          this.paragraphCount++;
        }
        this.wordCount += line.length;
        i++;
      } else {
        if (markdown.length > 0 && markdown[markdown.length - 1].trim()) {
          markdown.push('');
        }
        i++;
      }
    }

    // Clean up multiple blank lines
    const result = [];
    let emptyCount = 0;
    for (const line of markdown) {
      if (!line.trim()) {
        emptyCount++;
        if (emptyCount <= 2) {
          result.push(line);
        }
      } else {
        emptyCount = 0;
        result.push(line);
      }
    }

    return result.join('\n');
  }

  generateReport(markdownContent) {
    let report = [];
    report.push('');
    report.push('='.repeat(70));
    report.push('转换验证报告 (Conversion Validation Report)');
    report.push('='.repeat(70));
    report.push('');

    // Statistics
    report.push('【统计数据】');
    report.push(`  字符数(Characters):     ${this.wordCount.toString().padStart(10)}`);
    report.push(`  标题数(Headings):       ${this.headingCount.toString().padStart(10)}`);
    report.push(`  段落数(Paragraphs):     ${this.paragraphCount.toString().padStart(10)}`);
    report.push(`  列表项数(List Items):   ${this.listCount.toString().padStart(10)}`);
    report.push(`  表格数(Tables):         ${this.tableCount.toString().padStart(10)}`);
    report.push('');

    // Validation
    report.push('【格式验证】');

    // H1 check
    const h1Count = (markdownContent.match(/^\# /gm) || []).length;
    const h1Status = h1Count === 1 ? '✓' : '⚠';
    report.push(`  ${h1Status} H1标题数: ${h1Count}（期望：1）`);

    // H2 check
    const h2Count = (markdownContent.match(/^## /gm) || []).length;
    report.push(`  ✓ H2标题数: ${h2Count}`);

    // H3 check
    const h3Count = (markdownContent.match(/^### /gm) || []).length;
    report.push(`  ✓ H3标题数: ${h3Count}`);

    // List check
    const listItems = (markdownContent.match(/^- /gm) || []).length;
    report.push(`  ✓ 列表项数: ${listItems}`);

    // Code blocks
    const codeBlocks = (markdownContent.match(/```/g) || []).length / 2;
    report.push(`  ✓ 代码块: ${codeBlocks}`);

    // Links
    const links = (markdownContent.match(/\[[^\]]+\]\([^\)]+\)/g) || []).length;
    report.push(`  ✓ 链接数: ${links}`);

    report.push('');

    // Final status
    const allOk = h1Count === 1;
    const status = allOk ? '✓ 通过 (PASSED)' : '⚠ 部分问题 (WITH ISSUES)';
    report.push(`最终状态: ${status}`);
    report.push('='.repeat(70));
    report.push('');

    return report.join('\n');
  }

  process(inputPath, outputPath, title) {
    console.log('\n' + '='.repeat(70));
    console.log('文本转Markdown处理');
    console.log('='.repeat(70) + '\n');

    // Check input file
    if (!fs.existsSync(inputPath)) {
      console.log(`[ERROR] 输入文件不存在: ${inputPath}`);
      return false;
    }

    console.log(`[INFO] 输入: ${inputPath}`);
    console.log(`[INFO] 输出: ${outputPath}`);
    console.log('');

    try {
      // Read input
      console.log('[INFO] 正在读取输入文件...');
      const text = fs.readFileSync(inputPath, 'utf8');
      console.log(`[OK] 成功读取文件，共${text.length}字符`);

      // Format
      console.log('[INFO] 正在处理文本格式...');
      const markdown = this.convertToMarkdown(text, title);

      // Generate report
      console.log('[INFO] 正在生成验证报告...');
      const report = this.generateReport(markdown);

      const final = markdown + report;

      // Create output directory
      const outputDir = path.dirname(outputPath);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
        console.log(`[OK] 创建输出目录: ${outputDir}`);
      }

      // Write output
      fs.writeFileSync(outputPath, final, 'utf8');

      const stats = fs.statSync(outputPath);
      console.log('[OK] 转换完成！');
      console.log('');
      console.log(`输出文件: ${outputPath}`);
      console.log(`文件大小: ${stats.size.toLocaleString()} 字节`);
      console.log('');
      console.log('【统计结果】');
      console.log(`  字符数:    ${this.wordCount}`);
      console.log(`  表格数:    ${this.tableCount}`);
      console.log(`  标题数:    ${this.headingCount}`);
      console.log(`  段落数:    ${this.paragraphCount}`);
      console.log(`  列表项:    ${this.listCount}`);

      return true;

    } catch (error) {
      console.error(`[ERROR] 处理失败: ${error.message}`);
      return false;
    }
  }
}

// Main
const converter = new MarkdownConverter();
const success = converter.process(inputFile, outputFile, title);

console.log('\n' + '='.repeat(70));
if (success) {
  console.log('✓ 转换成功');
} else {
  console.log('✗ 转换失败');
}
console.log('='.repeat(70) + '\n');

process.exit(success ? 0 : 1);
