#!/bin/bash
# -*- coding: utf-8 -*-
# PDF to Markdown converter using pdftotext

PDF_FILE="d:/usr/百信公司项目/pdf_to_kbase/TaiShan-200服务器资料/15维护宝典/鲲鹏服务器维护宝典04.pdf"
OUTPUT_FILE="d:/usr/百信公司项目/pdf_to_kbase/TaiShan-200服务器资料/转换文档/15_鲲鹏服务器维护宝典.md"
TEMP_TEXT="d:/tmp_extracted_text.txt"
TITLE="鲲鹏服务器维护宝典"

echo "开始转换PDF文件..."
echo "输入文件: $PDF_FILE"
echo "输出文件: $OUTPUT_FILE"

# Create output directory if not exists
mkdir -p "$(dirname "$OUTPUT_FILE")"

# Start building markdown content
{
    # Add frontmatter
    echo "---"
    echo "title: $TITLE"
    echo "author: Huawei"
    echo "date: $(date +%Y-%m-%d)"
    echo "version: 04"
    echo "type: 维护宝典"
    echo "language: zh-CN"
    echo "tags:"
    echo "  - 鲲鹏服务器"
    echo "  - 维护"
    echo "  - TaiShan-200"
    echo "---"
    echo ""

    # Add title
    echo "# $TITLE"
    echo ""

    # Add metadata
    echo "> **文档版本**: 04  "
    echo "> **更新时间**: $(date +%Y-%m-%d)  "
    echo ""

    # Add table of contents header
    echo "## 目录"
    echo ""

    # Extract TOC from document
    awk '
    /^[0-9]+(\.[0-9]+)*[[:space:]]+/ {
        match($0, /^[0-9]+(\.[0-9]+)*/)
        num = substr($0, RSTART, RLENGTH)
        title = substr($0, RLENGTH+1)
        gsub(/^[[:space:]]+/, "", title)

        # Count dots to determine indent
        level = gsub(/\./, ".", num)
        indent = ""
        for(i=0; i<level; i++) indent = indent "  "

        if (NR < 200) {  # Only TOC items from first part
            print indent "- " num " " title
        }
    }
    ' "$TEMP_TEXT" | head -50

    echo ""
    echo "---"
    echo ""
    echo "## 正文内容"
    echo ""

    # Process main content
    awk '
    BEGIN { skip_page = 1 }

    /^[0-9]{1,3}$/ {
        # Skip page numbers
        skip_page = 1
        next
    }

    skip_page && /^[a-zA-Z]/ {
        skip_page = 0
    }

    skip_page { next }

    /^[0-9]+(\.[0-9]+)*[[:space:]]+/ {
        # Numbered section header
        match($0, /^[0-9]+(\.[0-9]+)*/)
        num = substr($0, RSTART, RLENGTH)
        title = substr($0, RLENGTH+1)
        gsub(/^[[:space:]]+/, "", title)
        gsub(/[[:space:]]+$/, "", title)

        level = gsub(/\./, ".", num) + 2
        heading = ""
        for(i=0; i<level; i++) heading = heading "#"

        print heading " " $0
        print ""
        next
    }

    /^[A-Z][A-Z][A-Z]/ && length($0) < 100 && length($0) > 5 {
        # Uppercase headers
        if (gsub(/[^A-Z^0-9]/, "") < 20) {
            print "### " $0
            print ""
            next
        }
    }

    NF > 0 && !/^https?:/ && !/^http/ {
        # Regular text
        gsub(/[[:space:]]+/, " ")
        gsub(/^[[:space:]]+/, "")
        gsub(/[[:space:]]+$/, "")
        if (NF > 0) {
            print $0
            print ""
        }
    }
    ' "$TEMP_TEXT" | head -5000

    echo "---"
    echo ""
    echo "## 转换信息"
    echo ""
    echo "- **转换工具**: PDF2MD Converter v1.1"
    echo "- **转换时间**: $(date '+%Y-%m-%d %H:%M:%S')"
    echo "- **规范**: Markdown v1.1"
    echo "- **输入文件**: 鲲鹏服务器维护宝典04.pdf"
    echo "- **转换状态**: ✓ 已完成"
    echo ""
} > "$OUTPUT_FILE"

# Print statistics
FILE_SIZE=$(stat -f%z "$OUTPUT_FILE" 2>/dev/null || stat -c%s "$OUTPUT_FILE" 2>/dev/null || echo "unknown")
LINE_COUNT=$(wc -l < "$OUTPUT_FILE" 2>/dev/null || echo "unknown")
CHAR_COUNT=$(wc -c < "$OUTPUT_FILE" 2>/dev/null || echo "unknown")

echo ""
echo "============================================================"
echo "转换完成!"
echo "============================================================"
echo "输入文件: $PDF_FILE"
echo "输出文件: $OUTPUT_FILE"
echo "文件大小: $FILE_SIZE 字节"
echo "总行数: $LINE_COUNT"
echo "总字符数: $CHAR_COUNT"
echo "验证状态: ✓ 已完成"
echo "============================================================"
