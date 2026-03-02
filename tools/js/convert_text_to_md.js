const fs = require('fs');
const path = require('path');

// 配置
const inputFile = 'd:/usr/百信公司项目/pdf_to_kbase/TaiShan-200服务器资料/转换文档/temp_content.txt';
const outputFile = 'd:/usr/百信公司项目/pdf_to_kbase/TaiShan-200服务器资料/转换文档/14_TaiShan_升级指导书.md';

function convertToMarkdown() {
  try {
    console.log('开始转换文本到Markdown...');

    // 读取文本文件
    const text = fs.readFileSync(inputFile, 'utf8');

    // 构建Markdown
    let markdown = '';

    // 添加元数据
    markdown += '<!-- Generated from PDF using pdftotext -->\n';
    markdown += '<!-- Conversion date: ' + new Date().toISOString() + ' -->\n\n';

    // 提取标题
    markdown += '# TaiShan 机架服务器 升级指导书\n\n';

    // 添加版本信息
    markdown += '**版本**: 26\n';
    markdown += '**发布日期**: 2025-01-25\n';
    markdown += '**产品**: TaiShan 200 服务器\n';
    markdown += '**编号**: Huawei 518129\n\n';

    // 添加联系信息
    markdown += '## 联系信息\n\n';
    markdown += '- **官网**: https://www.huawei.com\n';
    markdown += '- **客服邮箱**: support@huawei.com\n';
    markdown += '- **客服热线**: 4008302118\n\n';

    // 处理PDF内容
    const lines = text.split('\n');
    let currentSection = '';
    let contentStarted = false;
    let lastWasEmpty = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // 跳过封面和空行
      if (!contentStarted && (line.includes('TaiShan') || line.includes('2025') || !line)) {
        continue;
      }

      // 检测目录开始
      if ((line.includes('目录') || line.includes('Table of Contents')) && !contentStarted) {
        markdown += '\n## 目录\n\n';
        contentStarted = true;
        lastWasEmpty = false;
        continue;
      }

      // 处理空行
      if (!line) {
        if (!lastWasEmpty && contentStarted) {
          markdown += '\n';
          lastWasEmpty = true;
        }
        continue;
      }

      lastWasEmpty = false;

      // 跳过纯数字行（页码）和特殊符号
      if (/^\d+$/.test(line) || line.length < 2 || line.match(/^\s*\.+\s*$/)) {
        continue;
      }

      // 检测章节（数字开头）
      if (/^\d+(\.\d+)*\s+/.test(line)) {
        const match = line.match(/^(\d+(?:\.\d+)*)\s+(.*)/);
        if (match) {
          const level = (match[1].match(/\./g) || []).length + 2;
          const title = match[2];
          currentSection = title;
          markdown += '\n' + '#'.repeat(level) + ' ' + match[1] + ' ' + title + '\n\n';
          continue;
        }
      }

      // 处理超链接和邮箱
      let processedLine = line;
      processedLine = processedLine.replace(/https?:\/\/[^\s]+/g, function(url) {
        return '[' + url + '](' + url + ')';
      });
      processedLine = processedLine.replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, function(email) {
        return '[' + email + '](mailto:' + email + ')';
      });

      // 添加内容行
      if (processedLine.length > 1 && contentStarted) {
        markdown += processedLine + '\n';
      }
    }

    // 添加尾注
    markdown += '\n---\n\n';
    markdown += '## 转换说明\n\n';
    markdown += '- **格式**: Markdown v1.1规范\n';
    markdown += '- **转换工具**: pdftotext + Node.js\n';
    markdown += '- **转换时间**: ' + new Date().toLocaleString('zh-CN') + '\n';
    markdown += '- **源文件**: TaiShan 机架服务器 升级指导书 26.pdf\n';
    markdown += '- **原文件大小**: 2.1 MB\n';

    // 创建输出目录
    const outputDir = path.dirname(outputFile);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // 写入文件
    fs.writeFileSync(outputFile, markdown, 'utf8');

    const stats = fs.statSync(outputFile);
    console.log('✓ 转换完成');
    console.log('✓ 输出文件: ' + outputFile);
    console.log('✓ 文件大小: ' + (stats.size / 1024).toFixed(2) + ' KB');
    console.log('✓ 文档行数: ' + markdown.split('\n').length);

  } catch (error) {
    console.error('转换失败: ' + error.message);
    process.exit(1);
  }
}

convertToMarkdown();
