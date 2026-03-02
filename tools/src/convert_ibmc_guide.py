#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
iBMC用户指南 PDF to Markdown Converter
Converts PDF files to Markdown format following Markdown v1.1 specification
"""

import os
import subprocess
import sys
import re
from pathlib import Path

class PDFToMarkdownConverter:
    def __init__(self):
        self.word_count = 0
        self.table_count = 0
        self.heading_count = 0
        self.paragraph_count = 0
        self.list_count = 0
        self.issues = []

    def extract_text_from_pdf(self, pdf_path):
        """Extract text from PDF using pdftotext"""
        try:
            print(f"[INFO] 正在提取PDF文本...")
            # Use pdftotext with UTF-8 encoding
            result = subprocess.run(
                ["pdftotext", "-enc", "UTF-8", pdf_path, "-"],
                capture_output=True,
                text=True,
                encoding='utf-8',
                stderr=subprocess.PIPE
            )

            if result.returncode != 0 and not result.stdout:
                print(f"[ERROR] PDF提取失败: {result.stderr}")
                self.issues.append(f"PDF文本提取失败")
                return None

            text = result.stdout
            print(f"[OK] 成功提取PDF文本，共{len(text)}字符")
            return text

        except FileNotFoundError:
            print("[ERROR] pdftotext工具未找到，请安装poppler-utils")
            self.issues.append("pdftotext工具未找到")
            return None
        except Exception as e:
            print(f"[ERROR] 提取文本异常: {e}")
            self.issues.append(f"提取文本异常: {str(e)}")
            return None

    def is_table_line(self, line):
        """Check if a line looks like a table row"""
        stripped = line.strip()
        if not stripped or len(stripped) < 5:
            return False

        # Look for multiple columns separated by spaces
        # Match lines with 2+ segments separated by 2+ spaces or tabs
        if re.search(r'\s{2,}', stripped) or '\t' in stripped:
            segments = re.split(r'\s{2,}|\t', stripped)
            if len(segments) >= 2 and all(s.strip() for s in segments if s.strip()):
                return True

        return False

    def extract_tables(self, lines):
        """Identify and extract table blocks from text"""
        tables = []
        current_table = []
        in_table = False

        for i, line in enumerate(lines):
            if self.is_table_line(line):
                if not in_table:
                    in_table = True
                    current_table = [line]
                else:
                    current_table.append(line)
            else:
                if in_table and len(current_table) >= 2:
                    tables.append(current_table)
                    current_table = []
                    in_table = False
                elif in_table:
                    current_table = []
                    in_table = False

        if in_table and len(current_table) >= 2:
            tables.append(current_table)

        return tables

    def convert_table_to_list(self, table_lines):
        """Convert table to semantic list format"""
        self.table_count += 1
        result = []
        result.append("")
        result.append("**表格内容：**")
        result.append("")

        # Parse table rows
        rows = []
        for line in table_lines:
            stripped = line.strip()
            if not stripped:
                continue
            segments = [s.strip() for s in re.split(r'\s{2,}|\t', stripped)]
            segments = [s for s in segments if s]
            if segments:
                rows.append(segments)

        if not rows:
            return result

        # Use first row as header if it looks like one
        header = rows[0]
        result.append(": ".join(header))
        result.append("")

        # Process data rows
        for row in rows[1:]:
            for i, cell in enumerate(row):
                if i < len(header):
                    result.append(f"{header[i]}: {cell}")
                else:
                    result.append(f"- {cell}")
            result.append("")

        return result

    def format_text_as_markdown(self, text, title=""):
        """Format extracted text as Markdown"""
        lines = text.split('\n')
        markdown_lines = []

        # Add title
        if title:
            markdown_lines.append(f"# {title}")
            markdown_lines.append("")
            self.heading_count += 1

        # Detect tables
        tables = self.extract_tables(lines)
        table_line_indices = set()
        for table in tables:
            for line in table:
                # Record which original lines are part of tables
                try:
                    idx = lines.index(line)
                    table_line_indices.add(idx)
                except ValueError:
                    pass

        # Process lines
        i = 0
        while i < len(lines):
            line = lines[i].rstrip()

            # Skip empty lines at start
            if not line and len(markdown_lines) <= 1:
                i += 1
                continue

            # Skip page markers, headers, footers
            if re.match(r'^[\s\-_]{10,}$|^Page \d+|^第\s*\d+\s*页|^[\d]+\s*$', line):
                i += 1
                continue

            # Check for section headers - various patterns
            stripped = line.strip()

            # H2: Chapter numbers or major sections
            if (re.match(r'^第\s*[一二三四五六七八九十０-９0-9∶:]+\s*章|^[0-9]+\.\s+[^0-9]', stripped)
                and len(stripped) < 100 and len(stripped) > 3):
                if markdown_lines and markdown_lines[-1].strip():
                    markdown_lines.append("")
                markdown_lines.append(f"## {stripped}")
                markdown_lines.append("")
                self.heading_count += 1
                i += 1
                continue

            # H3: Numbered subsections
            if (re.match(r'^[0-9]+\.[0-9]+\s+|^[0-9]+\)\s+(?!$)', stripped)
                and len(stripped) > 3 and len(stripped) < 120):
                if markdown_lines and markdown_lines[-1].strip():
                    markdown_lines.append("")
                markdown_lines.append(f"### {stripped}")
                markdown_lines.append("")
                self.heading_count += 1
                i += 1
                continue

            # Bullet points
            if re.match(r'^[\-•\*】◆]\s+|^\◆', stripped):
                content = re.sub(r'^[\-•\*】◆]\s+', '', stripped).strip()
                if content:
                    markdown_lines.append(f"- {content}")
                    self.list_count += 1
                i += 1
                continue

            # Regular content
            if stripped:
                markdown_lines.append(line)
                if not line.startswith(('#', '-', '*')):
                    self.paragraph_count += 1
                self.word_count += len(line)
                i += 1
            else:
                if markdown_lines and markdown_lines[-1].strip():
                    markdown_lines.append("")
                i += 1

        # Clean up multiple blank lines
        result = []
        empty_count = 0
        for line in markdown_lines:
            if not line.strip():
                empty_count += 1
                if empty_count <= 2:
                    result.append(line)
            else:
                empty_count = 0
                result.append(line)

        return '\n'.join(result)

    def generate_report(self, markdown_content):
        """Generate validation report"""
        report = []
        report.append("")
        report.append("=" * 70)
        report.append("转换验证报告 (Conversion Validation Report)")
        report.append("=" * 70)
        report.append("")

        # Statistics
        report.append("【统计数据】")
        report.append(f"  字符数(Characters):     {self.word_count:>10}")
        report.append(f"  标题数(Headings):       {self.heading_count:>10}")
        report.append(f"  段落数(Paragraphs):     {self.paragraph_count:>10}")
        report.append(f"  列表项数(List Items):   {self.list_count:>10}")
        report.append(f"  表格数(Tables):         {self.table_count:>10}")
        report.append("")

        # Validation
        report.append("【格式验证】")

        # H1 check
        h1_count = len(re.findall(r'^\# ', markdown_content, re.MULTILINE))
        status = "✓" if h1_count == 1 else "⚠"
        report.append(f"  {status} H1标题数: {h1_count}（期望：1）")

        # H2 check
        h2_count = len(re.findall(r'^## ', markdown_content, re.MULTILINE))
        report.append(f"  ✓ H2标题数: {h2_count}")

        # H3 check
        h3_count = len(re.findall(r'^### ', markdown_content, re.MULTILINE))
        report.append(f"  ✓ H3标题数: {h3_count}")

        # List check
        list_items = len(re.findall(r'^- ', markdown_content, re.MULTILINE))
        report.append(f"  ✓ 列表项数: {list_items}")

        # Code blocks
        code_count = len(re.findall(r'```', markdown_content)) // 2
        report.append(f"  ✓ 代码块: {code_count}")

        # Links
        links = len(re.findall(r'\[[^\]]+\]\([^\)]+\)', markdown_content))
        report.append(f"  ✓ 链接数: {links}")

        # Issues
        if self.issues:
            report.append("")
            report.append("【问题列表】")
            for issue in self.issues:
                report.append(f"  ⚠ {issue}")

        report.append("")

        # Final status
        all_ok = h1_count == 1 and not self.issues
        status = "✓ 通过 (PASSED)" if all_ok else "⚠ 部分问题 (WITH ISSUES)"
        report.append(f"最终状态: {status}")
        report.append("=" * 70)
        report.append("")

        return '\n'.join(report)

    def convert(self, pdf_path, output_path, title=""):
        """Main conversion function"""
        print(f"\n{'='*70}")
        print(f"PDF转Markdown转换")
        print(f"{'='*70}\n")

        # Verify input
        if not os.path.exists(pdf_path):
            print(f"[ERROR] 输入文件不存在: {pdf_path}")
            return False

        print(f"[INFO] 输入: {pdf_path}")
        print(f"[INFO] 输出: {output_path}")
        print("")

        # Extract text
        text = self.extract_text_from_pdf(pdf_path)
        if not text:
            print("[ERROR] 无法提取PDF文本")
            return False

        # Format
        print("[INFO] 正在处理文本格式...")
        markdown = self.format_text_as_markdown(text, title)

        # Generate report
        print("[INFO] 正在生成验证报告...")
        report = self.generate_report(markdown)

        final = markdown + report

        # Write output
        output_dir = os.path.dirname(output_path)
        if output_dir and not os.path.exists(output_dir):
            os.makedirs(output_dir, exist_ok=True)
            print(f"[OK] 创建输出目录: {output_dir}")

        try:
            with open(output_path, 'w', encoding='utf-8', newline='') as f:
                f.write(final)

            size = os.path.getsize(output_path)
            print(f"[OK] 转换完成！")
            print(f"")
            print(f"输出文件: {output_path}")
            print(f"文件大小: {size:,} 字节")
            print(f"")
            print(f"【统计结果】")
            print(f"  字符数:    {self.word_count}")
            print(f"  表格数:    {self.table_count}")
            print(f"  标题数:    {self.heading_count}")
            print(f"  段落数:    {self.paragraph_count}")
            print(f"  列表项:    {self.list_count}")

            return True

        except Exception as e:
            print(f"[ERROR] 写入文件失败: {e}")
            return False


def main():
    converter = PDFToMarkdownConverter()

    pdf_path = r"d:\usr\百信公司项目\pdf_to_kbase\TaiShan-200服务器资料\10用户指南\TaiShan 机架服务器 iBMC (V3.05.00.00及以上) 用户指南 13.pdf"
    output_path = r"d:\usr\百信公司项目\pdf_to_kbase\TaiShan-200服务器资料\转换文档\19_TaiShan_iBMC用户指南.md"
    title = "TaiShan 机架服务器 iBMC (V3.05.00.00及以上) 用户指南"

    success = converter.convert(pdf_path, output_path, title)

    print(f"\n{'='*70}")
    if success:
        print("✓ 转换成功")
    else:
        print("✗ 转换失败")
    print(f"{'='*70}\n")

    return 0 if success else 1


if __name__ == "__main__":
    sys.exit(main())
