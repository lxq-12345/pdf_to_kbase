const mammoth = require('mammoth');
const fs = require('fs');
const path = require('path');

// 输入和输出文件路径
const inputFile = 'd:\\usr\\百信公司项目\\pdf_to_kbase\\TaiShan-200服务器资料\\17接口参考\\华为服务器 iBMC SNMP 接口说明书 01.docx';
const outputDir = 'd:\\usr\\百信公司项目\\pdf_to_kbase\\TaiShan-200服务器资料\\转换文档';
const outputFile = path.join(outputDir, '18_iBMC_SNMP接口说明.md');

// 确保输出目录存在
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

// 转换函数
async function convertDocxToMarkdown() {
    try {
        console.log('开始转换文档...');
        console.log('输入文件:', inputFile);

        // 读取DOCX文件
        const result = await mammoth.convertToHtml({ path: inputFile });
        const html = result.value;

        // 简单的HTML到Markdown转换
        let markdown = htmlToMarkdown(html);

        // 保存Markdown文件
        fs.writeFileSync(outputFile, markdown, 'utf-8');

        console.log('转换完成!');
        console.log('输出文件:', outputFile);
        console.log('文件大小:', fs.statSync(outputFile).size, 'bytes');

    } catch (error) {
        console.error('转换失败:', error.message);
        process.exit(1);
    }
}

// 简单的HTML到Markdown转换函数
function htmlToMarkdown(html) {
    let markdown = html;

    // 处理标题
    markdown = markdown.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n');
    markdown = markdown.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n');
    markdown = markdown.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n');
    markdown = markdown.replace(/<h4[^>]*>(.*?)<\/h4>/gi, '#### $1\n\n');
    markdown = markdown.replace(/<h5[^>]*>(.*?)<\/h5>/gi, '##### $1\n\n');
    markdown = markdown.replace(/<h6[^>]*>(.*?)<\/h6>/gi, '###### $1\n\n');

    // 处理段落
    markdown = markdown.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n');

    // 处理加粗
    markdown = markdown.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
    markdown = markdown.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');

    // 处理斜体
    markdown = markdown.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
    markdown = markdown.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');

    // 处理删除线
    markdown = markdown.replace(/<del[^>]*>(.*?)<\/del>/gi, '~~$1~~');
    markdown = markdown.replace(/<s[^>]*>(.*?)<\/s>/gi, '~~$1~~');

    // 处理链接
    markdown = markdown.replace(/<a[^>]*href=['"](.*?)['"][^>]*>(.*?)<\/a>/gi, '[$2]($1)');

    // 处理列表项
    markdown = markdown.replace(/<ul[^>]*>(.*?)<\/ul>/gi, '$1');
    markdown = markdown.replace(/<ol[^>]*>(.*?)<\/ol>/gi, '$1');
    markdown = markdown.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n');

    // 处理换行
    markdown = markdown.replace(/<br\s*\/?>/gi, '\n');
    markdown = markdown.replace(/&nbsp;/g, ' ');

    // 处理其他HTML实体
    markdown = markdown.replace(/&amp;/g, '&');
    markdown = markdown.replace(/&lt;/g, '<');
    markdown = markdown.replace(/&gt;/g, '>');
    markdown = markdown.replace(/&quot;/g, '"');
    markdown = markdown.replace(/&#39;/g, "'");

    // 清理多余的空行
    markdown = markdown.replace(/\n{3,}/g, '\n\n');

    // 移除剩余的HTML标签
    markdown = markdown.replace(/<[^>]+>/g, '');

    return markdown.trim();
}

// 运行转换
convertDocxToMarkdown();
