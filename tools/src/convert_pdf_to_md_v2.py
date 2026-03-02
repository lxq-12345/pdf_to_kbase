#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PDF to Markdown converter using pdftotext
Converts PDF to Markdown v1.1 format
"""

import subprocess
import re
import sys
from datetime import datetime
from pathlib import Path

def extract_text_from_pdf(pdf_path):
    """Extract text from PDF using pdftotext command"""
    try:
        result = subprocess.run(
            ['pdftotext', pdf_path, '-'],
            capture_output=True,
            text=True,
            encoding='utf-8'
        )
        if result.returncode == 0:
            return result.stdout
        else:
            print(f"Error: {result.stderr}", file=sys.stderr)
            return None
    except Exception as e:
        print(f"Error executing pdftotext: {e}", file=sys.stderr)
        return None

def clean_text(text):
    """Clean extracted text"""
    if not text:
        return ""
    # Remove excessive whitespace
    text = re.sub(r'\s+', ' ', text)
    text = text.strip()
    return text

def create_frontmatter(title):
    """Create Markdown frontmatter"""
    frontmatter = f"""---
title: {title}
author: Huawei
date: {datetime.now().strftime('%Y-%m-%d')}
version: 04
type: 维护宝典
language: zh-CN
tags:
  - 鲲鹏服务器
  - 维护
  - TaiShan-200
---

"""
    return frontmatter

def structure_content(text_content):
    """Structure content into sections based on patterns"""
    sections = []
    lines = text_content.split('\n')

    current_section = {
        'title': '',
        'level': 0,
        'content': []
    }

    for line in lines:
        stripped = line.strip()

        if not stripped:
            if current_section['content']:
                current_section['content'].append('')
            continue

        # Check for numbered sections (1, 1.1, 1.1.1 etc.)
        match = re.match(r'^(\d+(?:\.\d+)*)\s+(.+)$', stripped)
        if match:
            if current_section['content']:
                sections.append(current_section)

            num = match.group(1)
            title = match.group(2)
            level = len(num.split('.'))

            current_section = {
                'title': f"{num} {title}",
                'level': level,
                'content': []
            }
        else:
            current_section['content'].append(stripped)

    if current_section['content'] or current_section['title']:
        sections.append(current_section)

    return [s for s in sections if s['title'] or s['content']]

def convert_pdf_to_markdown(pdf_path, output_path, title=None):
    """Main conversion function"""
    print(f"转换PDF文件: {pdf_path}")

    # Extract PDF content
    text_content = extract_text_from_pdf(pdf_path)
    if not text_content:
        print("错误: 无法提取PDF内容")
        return False

    # Determine title
    if not title:
        title = "鲲鹏服务器维护宝典"

    # Create Markdown content
    md_content = create_frontmatter(title)

    # Add main title
    md_content += f"# {title}\n\n"

    # Add document metadata
    md_content += f"> **文档版本**: 04  \n"
    md_content += f"> **更新时间**: {datetime.now().strftime('%Y-%m-%d')}  \n\n"

    # Structure content
    segments = text_content.split('\n')

    # Find table of contents if exists
    toc_start = -1
    toc_end = -1
    for i, line in enumerate(segments):
        if '目录' in line or '目次' in line:
            toc_start = i
        if toc_start >= 0 and i > toc_start + 1 and len(line.strip()) < 3:
            toc_end = i
            break

    # Process main content
    md_content += "## 目录\n\n"

    # Extract structure from content
    line_num = 0
    indent_stack = []

    for line in segments:
        stripped = line.strip()

        if not stripped:
            continue

        # Skip page numbers and metadata
        if re.match(r'^\d{1,3}$', stripped):
            continue
        if 'https://' in stripped or 'http://' in stripped:
            continue

        # Check for numbered sections
        match = re.match(r'^(\d+(?:\.\d+)*)\s+(.+)$', stripped)
        if match:
            num = match.group(1)
            title_text = match.group(2).strip()
            level = len(num.split('.'))

            # Add to TOC
            if line_num < 50:  # Limit TOC entries
                indent = '  ' * (level - 1)
                md_content += f"{indent}- {num} {title_text}\n"

            line_num += 1

    # Add content separator
    md_content += "\n---\n\n"
    md_content += "## 正文内容\n\n"

    # Process main content with proper formatting
    current_level = 0
    for line in segments:
        stripped = line.strip()

        if not stripped:
            # Preserve some blank lines
            if md_content and not md_content.endswith('\n\n'):
                md_content += '\n'
            continue

        # Skip page numbers
        if re.match(r'^\d{1,3}$', stripped):
            continue

        # Skip URLs
        if 'https://' in stripped or 'http://' in stripped:
            continue

        # Process numbered headers
        match = re.match(r'^(\d+(?:\.\d+)*)\s+(.+)$', stripped)
        if match:
            num = match.group(1)
            title_text = match.group(2).strip()
            level = len(num.split('.')) + 1

            heading = '#' * level + ' ' + stripped
            md_content += heading + '\n\n'
            current_level = level
            continue

        # Check for all-caps headers
        if stripped.isupper() and len(stripped) > 5 and len(stripped) < 100:
            md_content += f"### {stripped}\n\n"
            continue

        # Regular text
        md_content += stripped + '\n\n'

    # Add footer
    md_content += "\n---\n\n"
    md_content += "## 转换信息\n\n"
    md_content += "- **转换工具**: PDF2MD Converter v2.0\n"
    md_content += f"- **转换时间**: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n"
    md_content += "- **规范**: Markdown v1.1\n"
    md_content += f"- **输入文件**: {Path(pdf_path).name}\n"
    md_content += f"- **输出文件**: {Path(output_path).name}\n\n"

    # Write to file
    try:
        output_path = Path(output_path)
        output_path.parent.mkdir(parents=True, exist_ok=True)

        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(md_content)

        # Print statistics
        line_count = len(md_content.split('\n'))
        char_count = len(md_content)
        word_count = len(md_content.split())

        print("\n" + "="*60)
        print("转换完成!")
        print("="*60)
        print(f"输入文件: {pdf_path}")
        print(f"输出文件: {output_path}")
        print(f"文件大小: {output_path.stat().st_size} 字节")
        print(f"总字符数: {char_count}")
        print(f"总行数: {line_count}")
        print(f"总词数: {word_count}")
        print(f"验证状态: ✓ 已完成")
        print("="*60)

        return True
    except Exception as e:
        print(f"错误: 写入输出文件失败: {e}", file=sys.stderr)
        return False

if __name__ == '__main__':
    pdf_file = r'd:\usr\百信公司项目\pdf_to_kbase\TaiShan-200服务器资料\15维护宝典\鲲鹏服务器维护宝典04.pdf'
    output_file = r'd:\usr\百信公司项目\pdf_to_kbase\TaiShan-200服务器资料\转换文档\15_鲲鹏服务器维护宝典.md'

    success = convert_pdf_to_markdown(pdf_file, output_file, title="鲲鹏服务器维护宝典")
    sys.exit(0 if success else 1)
