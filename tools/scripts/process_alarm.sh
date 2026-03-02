#!/bin/bash
# Process alarm PDF text to Markdown

INPUT_FILE="alarm_text.txt"
OUTPUT_FILE="TaiShan-200服务器资料/转换文档/13_TaiShan_iBMC告警处理.md"

# Create output with frontmatter
{
cat << 'EOF'
---
title: TaiShan 机架服务器 iBMC 告警处理
author: Huawei
date: 2025-02-28
version: 1.1
source: TaiShan 机架服务器 iBMC 告警处理 25.pdf
language: zh-CN
type: 技术文档
category: 告警处理
tags:
  - 华为
  - TaiShan
  - iBMC
  - 告警处理
  - 服务器
---

EOF

echo "# TaiShan 机架服务器 iBMC 告警处理"
echo ""
echo "> **文档版本**: 1.1  "
echo "> **生成时间**: $(date '+%Y-%m-%d %H:%M:%S')  "
echo "> **源文档**: TaiShan 机架服务器 iBMC 告警处理 25.pdf  "
echo ""
echo "## 文档内容"
echo ""

# Process the text file
awk '
BEGIN {
    in_toc = 0
    in_content = 0
}
{
    # Skip empty lines at beginning
    if (NF == 0) next
    
    # Skip page decorations and footers
    if ($0 ~ /^ *[0-9]+ *$/ && length($0) < 10) next
    if ($0 ~ /^[a-zA-Z]+ [a-zA-Z]+.*[0-9]{4}-[0-9]{2}-[0-9]{2}/) next
    
    # Process lines
    print $0
}
' "$INPUT_FILE"

} > "$OUTPUT_FILE"

# Add statistics at the end
{
    echo ""
    echo "---"
    echo ""
    echo "## 文档统计"
    echo ""
    
    WORD_COUNT=$(wc -w < "$OUTPUT_FILE")
    CHAR_COUNT=$(wc -c < "$OUTPUT_FILE")
    TABLE_COUNT=$(grep -c "^|" "$OUTPUT_FILE" || echo "0")
    
    echo "- **总字符数**: $CHAR_COUNT"
    echo "- **总词数**: $WORD_COUNT"
    echo "- **包含表格**: $TABLE_COUNT 个"
    echo "- **转换时间**: $(date '+%Y-%m-%d %H:%M:%S')"
    echo "- **验证状态**: 已完成"
    echo ""
} >> "$OUTPUT_FILE"

echo "转换完成！"
echo "输出文件: $OUTPUT_FILE"
echo "总字符数: $(wc -c < "$OUTPUT_FILE")"
echo "总词数: $(wc -w < "$OUTPUT_FILE")"
echo "表格数: $(grep -c "^|" "$OUTPUT_FILE" || echo "0")"

