#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Text to Markdown Converter
Converts extracted text to Markdown format following Markdown v1.1 specification
"""

import os
import re
from pathlib import Path

def process_markdown(text, title):
    """
    Process extracted text and format as Markdown
    Applies Markdown v1.1 formatting rules
    """
    lines = text.split('\n')
    markdown_lines = []

    # Add title
    markdown_lines.append(f"# {title}")
    markdown_lines.append("")
    markdown_lines.append("> 本文档由PDF自动转换为Markdown格式")
    markdown_lines.append("")

    # Process content
    empty_count = 0
    previous_section = None

    for i, line in enumerate(lines):
        line_stripped = line.strip()

        # Skip initial empty lines
        if not line_stripped:
            empty_count += 1
            if empty_count <= 2 and len(markdown_lines) > 3:
                markdown_lines.append("")
            continue
        else:
            empty_count = 0

        # Detect major section headers (uppercase or special patterns)
        if (len(line_stripped) > 5 and len(line_stripped) < 80 and
            (line_stripped.isupper() or
             re.match(r'^[0-9]+章|^第[0-9一二三四五六七八九十]+章|^Table|^图|^表', line_stripped))):
            if markdown_lines and markdown_lines[-1] != "":
                markdown_lines.append("")
            markdown_lines.append(f"## {line_stripped}")
            markdown_lines.append("")
            previous_section = line_stripped
            continue

        # Detect subsections
        if (len(line_stripped) > 3 and len(line_stripped) < 60 and
            re.match(r'^[0-9]+\.[0-9]*\s+|^[0-9]+\)\s+|^[A-Z][A-Za-z\s]*:', line_stripped)):
            if markdown_lines and markdown_lines[-1] != "":
                markdown_lines.append("")
            markdown_lines.append(f"### {line_stripped}")
            markdown_lines.append("")
            continue

        # Detect list items
        if line_stripped.startswith('-') or line_stripped.startswith('•') or line_stripped.startswith('*'):
            markdown_lines.append(f"- {line_stripped.lstrip('-•* ').strip()}")
            continue

        # Detect numbered lists
        if re.match(r'^[0-9]+\)\s+', line_stripped):
            markdown_lines.append(f"- {line_stripped}")
            continue

        # Regular content
        if line_stripped:
            # Check if it looks like a code block or technical content
            if any(char in line_stripped for char in ['<', '>', '::',  '{', '}']):
                markdown_lines.append(f"`{line_stripped}`")
            else:
                markdown_lines.append(line_stripped)

    # Clean up multiple consecutive empty lines
    result = []
    empty_count = 0
    for line in markdown_lines:
        if line == "":
            empty_count += 1
            if empty_count <= 2:
                result.append(line)
        else:
            empty_count = 0
            result.append(line)

    return '\n'.join(result)

def convert_to_markdown(input_file, output_file, title):
    """Convert extracted text to Markdown file"""
    print(f"Processing: {input_file}")

    try:
        # Read input file
        with open(input_file, 'r', encoding='utf-8') as f:
            text = f.read()

        # Process and format
        markdown_content = process_markdown(text, title)

        # Create output directory if needed
        output_dir = os.path.dirname(output_file)
        if output_dir and not os.path.exists(output_dir):
            os.makedirs(output_dir, exist_ok=True)
            print(f"Created output directory: {output_dir}")

        # Write output
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(markdown_content)

        print(f"Successfully created: {output_file}")
        return True

    except Exception as e:
        print(f"Error processing {input_file}: {e}")
        return False

def main():
    """Main conversion process"""
    conversions = [
        {
            'input': r"d:\usr\百信公司项目\pdf_to_kbase\temp_io.txt",
            'output': r"d:\usr\百信公司项目\pdf_to_kbase\TaiShan-200服务器资料\转换文档\20_IO卡_用户指南.md",
            'title': 'TM280 灵活IO卡 用户指南'
        },
        {
            'input': r"d:\usr\百信公司项目\pdf_to_kbase\temp_raid.txt",
            'output': r"d:\usr\百信公司项目\pdf_to_kbase\TaiShan-200服务器资料\转换文档\21_RAID卡_用户指南.md",
            'title': '华为服务器 RAID控制卡 用户指南（Arm）'
        }
    ]

    results = []
    print("=" * 70)
    print("PDF 到 Markdown 转换开始")
    print("=" * 70)
    print()

    for config in conversions:
        input_file = config['input']
        output_file = config['output']
        title = config['title']

        if not os.path.exists(input_file):
            print(f"ERROR: Input file not found: {input_file}")
            results.append((output_file, False, "输入文件不存在"))
            continue

        success = convert_to_markdown(input_file, output_file, title)
        results.append((output_file, success, "成功" if success else "失败"))
        print()

    # Summary report
    print("=" * 70)
    print("转换完成状态报告")
    print("=" * 70)
    for output_file, success, status in results:
        symbol = "[OK]" if success else "[FAILED]"
        print(f"{symbol} {output_file}")
        print(f"    状态: {status}")
        if success and os.path.exists(output_file):
            size = os.path.getsize(output_file)
            print(f"    文件大小: {size:,} 字节")
        print()

    return all(r[1] for r in results)

if __name__ == "__main__":
    import sys
    success = main()
    sys.exit(0 if success else 1)
