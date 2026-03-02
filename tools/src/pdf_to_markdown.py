#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
PDF to Markdown Converter
Converts PDF files to Markdown format following Markdown v1.1 specification
"""

import os
import subprocess
import sys
import re
from pathlib import Path

def extract_text_from_pdf(pdf_path):
    """
    Extract text from PDF using pdftotext
    """
    try:
        result = subprocess.run(
            ["pdftotext", "-", pdf_path],
            capture_output=True,
            text=True,
            encoding='utf-8'
        )
        if result.returncode != 0:
            print(f"Error extracting text from {pdf_path}: {result.stderr}")
            return None
        return result.stdout
    except Exception as e:
        print(f"Error running pdftotext: {e}")
        return None

def format_text_as_markdown(text, title=""):
    """
    Format extracted text as Markdown
    Applies Markdown v1.1 formatting rules
    """
    lines = text.split('\n')
    markdown_lines = []

    # Add title if provided
    if title:
        markdown_lines.append(f"# {title}")
        markdown_lines.append("")

    # Add table of contents header if document is long
    if len(lines) > 100:
        markdown_lines.append("## 目录")
        markdown_lines.append("")

    # Process the content
    current_section = None
    in_code_block = False

    for i, line in enumerate(lines):
        line = line.rstrip()

        # Skip empty lines at the beginning
        if not line and not markdown_lines:
            continue

        # Detect section headers (usually lines with all caps or numbered)
        if re.match(r'^[A-Z\u4E00-\u9FFF].*[A-Z\u4E00-\u9FFF]$', line) and len(line) > 3 and len(line) < 100:
            if markdown_lines and markdown_lines[-1] != "":
                markdown_lines.append("")
            markdown_lines.append(f"## {line}")
            markdown_lines.append("")
            current_section = line
            continue

        # Detect numbered sections
        if re.match(r'^[0-9]+[\.\s]+', line) and len(line) > 5 and len(line) < 100:
            if markdown_lines and markdown_lines[-1] != "":
                markdown_lines.append("")
            markdown_lines.append(f"### {line}")
            markdown_lines.append("")
            continue

        # Handle code blocks or technical content
        if line.strip().startswith('>>>') or line.strip().startswith('```'):
            if not in_code_block:
                markdown_lines.append("```")
                in_code_block = True
            else:
                markdown_lines.append("```")
                in_code_block = False
            continue

        # Format bullet points
        if line.strip().startswith('-') or line.strip().startswith('*'):
            markdown_lines.append(f"- {line.strip().lstrip('-*').strip()}")
            continue

        # Add regular text
        if line.strip():
            markdown_lines.append(line)
        else:
            if markdown_lines and markdown_lines[-1] != "":
                markdown_lines.append("")

    # Clean up multiple consecutive empty lines
    result = []
    empty_count = 0
    for line in markdown_lines:
        if line == "":
            empty_count += 1
            if empty_count <= 1:
                result.append(line)
        else:
            empty_count = 0
            result.append(line)

    return '\n'.join(result)

def convert_pdf_to_markdown(pdf_path, output_path, title=""):
    """
    Main conversion function
    """
    print(f"Processing: {pdf_path}")

    # Extract text from PDF
    text = extract_text_from_pdf(pdf_path)
    if text is None:
        print(f"Failed to extract text from {pdf_path}")
        return False

    # Format as Markdown
    markdown_content = format_text_as_markdown(text, title)

    # Ensure output directory exists
    output_dir = os.path.dirname(output_path)
    if output_dir and not os.path.exists(output_dir):
        os.makedirs(output_dir, exist_ok=True)
        print(f"Created output directory: {output_dir}")

    # Write to file
    try:
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(markdown_content)
        print(f"Successfully converted to: {output_path}")
        return True
    except Exception as e:
        print(f"Error writing to {output_path}: {e}")
        return False

def main():
    """
    Main program
    """
    conversions = [
        {
            'input': r"d:\usr\百信公司项目\pdf_to_kbase\TaiShan-200服务器资料\10用户指南\TM280 灵活IO卡 用户指南 12.pdf",
            'output': r"d:\usr\百信公司项目\pdf_to_kbase\TaiShan-200服务器资料\转换文档\20_IO卡_用户指南.md",
            'title': 'TM280 灵活IO卡 用户指南'
        },
        {
            'input': r"d:\usr\百信公司项目\pdf_to_kbase\TaiShan-200服务器资料\10用户指南\华为服务器 RAID控制卡 用户指南（Arm）14.pdf",
            'output': r"d:\usr\百信公司项目\pdf_to_kbase\TaiShan-200服务器资料\转换文档\21_RAID卡_用户指南.md",
            'title': '华为服务器 RAID控制卡 用户指南'
        }
    ]

    results = []
    for config in conversions:
        pdf_path = config['input']
        output_path = config['output']
        title = config['title']

        if not os.path.exists(pdf_path):
            print(f"Error: Input file not found: {pdf_path}")
            results.append((pdf_path, False, "Input file not found"))
            continue

        success = convert_pdf_to_markdown(pdf_path, output_path, title)
        results.append((output_path, success, "Success" if success else "Failed"))

    # Print summary
    print("\n" + "="*70)
    print("转换完成状态报告")
    print("="*70)
    for path, success, status in results:
        symbol = "✓" if success else "✗"
        print(f"{symbol} {path}")
        print(f"  状态: {status}")

    return all(r[1] for r in results)

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
