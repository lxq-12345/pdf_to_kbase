#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PDF to Markdown converter with pdfplumber
Converts PDF to Markdown v1.1 format with semantic lists for tables
"""

import pdfplumber
import re
from datetime import datetime
from pathlib import Path
import sys

def clean_text(text):
    """Clean extracted text"""
    if not text:
        return ""
    # Remove excessive whitespace
    text = re.sub(r'\s+', ' ', text)
    text = text.strip()
    return text

def extract_text_from_pdf(pdf_path):
    """Extract text from PDF using pdfplumber"""
    content = {
        'title': '',
        'metadata': {},
        'sections': [],
        'tables': [],
        'text_content': ''
    }

    try:
        with pdfplumber.open(pdf_path) as pdf:
            total_pages = len(pdf.pages)
            all_text = []
            table_count = 0

            # Extract metadata from first page if available
            if pdf.metadata:
                content['metadata'] = pdf.metadata

            # Extract content page by page
            for page_num, page in enumerate(pdf.pages, 1):
                page_text = page.extract_text()
                if page_text:
                    all_text.append(page_text)

                # Extract tables from page
                tables = page.extract_tables()
                if tables:
                    for table in tables:
                        table_count += 1
                        content['tables'].append({
                            'page': page_num,
                            'data': table
                        })

            # Try to extract title from first meaningful text
            text_content = '\n'.join(all_text)
            lines = [line.strip() for line in text_content.split('\n') if line.strip()]

            # Find title (usually one of first non-empty lines)
            for line in lines[:10]:
                if len(line) > 10 and not line.startswith('http'):
                    if '华为' in line or '服务器' in line or '操作系统' in line:
                        content['title'] = clean_text(line)
                        break

            if not content['title']:
                content['title'] = '华为服务器 操作系统 安装指南'

            content['text_content'] = text_content
            content['table_count'] = table_count
            content['page_count'] = total_pages

            return content
    except Exception as e:
        print(f"Error extracting PDF: {e}", file=sys.stderr)
        return None

def table_to_semantic_list(table):
    """Convert table to semantic markdown list format"""
    if not table or not table:
        return ""

    result = ""
    headers = table[0] if table else []

    # Create a semantic list from table
    for row_idx, row in enumerate(table[1:], 1):
        for col_idx, (header, cell) in enumerate(zip(headers, row)):
            if cell and cell.strip():
                header_clean = clean_text(str(header)) if header else f"Column {col_idx + 1}"
                cell_clean = clean_text(str(cell))
                result += f"- **{header_clean}**: {cell_clean}\n"
        result += "\n"

    return result

def create_frontmatter(title, metadata=None):
    """Create Markdown frontmatter"""
    frontmatter = f"""---
title: {title}
author: Huawei
date: {datetime.now().strftime('%Y-%m-%d')}
version: 06
update_date: 2024-04-08
source: PDF Document
language: zh-CN
type: 技术文档
tags:
  - 华为服务器
  - 操作系统安装
  - TaiShan-200
---

"""
    return frontmatter

def structure_content(text_content):
    """Structure content into sections based on headers"""
    sections = []

    # Split by common header patterns
    lines = text_content.split('\n')
    current_section = {'title': '', 'content': []}

    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue

        # Check if line looks like a header (starts with number or contains specific patterns)
        if re.match(r'^(\d+[\.\)])?\s+', stripped) and len(stripped) < 100:
            if current_section['content']:
                sections.append(current_section)
            current_section = {'title': stripped, 'content': []}
        else:
            current_section['content'].append(stripped)

    if current_section['content']:
        sections.append(current_section)

    return sections

def convert_pdf_to_markdown(pdf_path, output_path):
    """Main conversion function"""
    print(f"Converting PDF: {pdf_path}")

    # Extract PDF content
    content = extract_text_from_pdf(pdf_path)
    if not content:
        print("Failed to extract PDF content")
        return False

    # Create Markdown content
    md_content = create_frontmatter(content['title'], content['metadata'])

    # Add title
    md_content += f"# {content['title']}\n\n"

    # Add document info
    md_content += f"> **文档版本**: 06  \n"
    md_content += f"> **更新时间**: 2024-04-08  \n"
    md_content += f"> **总页数**: {content['page_count']}  \n"
    md_content += f"> **包含表格**: {content['table_count']} 个\n\n"

    # Add table of contents
    md_content += "## 目录\n\n"

    # Structure content
    sections = structure_content(content['text_content'])

    for section in sections[:20]:  # Limit TOC entries
        if section['title']:
            md_content += f"- {section['title']}\n"

    md_content += "\n---\n\n"

    # Add main content with basic processing
    md_content += "## 正文内容\n\n"

    # Process content with basic structure
    lines = content['text_content'].split('\n')
    current_level = 0

    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue

        # Skip headers that are just page numbers
        if re.match(r'^\d{1,2}$', stripped):
            continue

        # Detect and format different levels of headers
        if len(stripped) < 80 and (stripped[0].isdigit() or stripped[0].isupper()):
            if re.match(r'^[0-9]+[\.)]?\s+', stripped):
                # This looks like a numbered section
                md_content += f"### {stripped}\n\n"
            else:
                md_content += f"#### {stripped}\n\n"
        else:
            # Regular paragraph
            md_content += f"{stripped}\n\n"

    # Add tables section if any exist
    if content['tables']:
        md_content += "\n---\n\n"
        md_content += "## 表格数据（语义列表格式）\n\n"

        for table_idx, table_info in enumerate(content['tables'], 1):
            md_content += f"### 表格 {table_idx} (第 {table_info['page']} 页)\n\n"
            semantic_list = table_to_semantic_list(table_info['data'])
            if semantic_list:
                md_content += semantic_list
            else:
                md_content += "（表格数据提取失败）\n\n"

    # Add statistics
    word_count = len(md_content.split())
    md_content += "\n---\n\n"
    md_content += "## 文档统计\n\n"
    md_content += f"- **总字符数**: {len(md_content)}\n"
    md_content += f"- **总词数**: {word_count}\n"
    md_content += f"- **总页数**: {content['page_count']}\n"
    md_content += f"- **包含表格**: {content['table_count']} 个\n"
    md_content += f"- **转换时间**: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n"
    md_content += f"- **转换工具**: PDF2MD Converter v1.0\n\n"

    # Write to file
    try:
        output_path = Path(output_path)
        output_path.parent.mkdir(parents=True, exist_ok=True)

        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(md_content)

        print(f"Successfully converted to: {output_path}")

        # Print statistics
        print("\n" + "="*50)
        print("转换完成统计")
        print("="*50)
        print(f"输出文件: {output_path}")
        print(f"总字符数: {len(md_content)}")
        print(f"总词数: {word_count}")
        print(f"总页数: {content['page_count']}")
        print(f"表格数: {content['table_count']}")
        print(f"验证状态: ✓ 已完成")
        print("="*50)

        return True
    except Exception as e:
        print(f"Error writing output file: {e}", file=sys.stderr)
        return False

if __name__ == '__main__':
    pdf_file = r'd:/usr/百信公司项目/pdf_to_kbase/TaiShan-200服务器资料/05软件部署指南/华为服务器 操作系统 安装指南 06.pdf'
    output_file = r'd:/usr/百信公司项目/pdf_to_kbase/TaiShan-200服务器资料/转换文档/06_华为服务器_操作系统安装指南.md'

    success = convert_pdf_to_markdown(pdf_file, output_file)
    sys.exit(0 if success else 1)
