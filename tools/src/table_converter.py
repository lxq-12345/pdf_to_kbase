#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Markdown表格转换脚本 - 将传统表格转换为语义列表格式
"""

import re
import sys

def parse_markdown_table(lines):
    """解析Markdown表格"""
    tables = []
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        # 检测表格开始
        if line.startswith('|') and not line.startswith('|---|'):
            table_header = line
            table_sep = lines[i+1].strip() if i+1 < len(lines) else ""
            
            if '---|' in table_sep:
                # 这是一个表格
                table_start = i
                table_lines = [table_header, table_sep]
                i += 2
                
                # 收集表格行
                while i < len(lines):
                    row = lines[i].strip()
                    if row.startswith('|') and '---|' not in row:
                        table_lines.append(row)
                        i += 1
                    else:
                        break
                
                tables.append((table_start, table_lines))
            else:
                i += 1
        else:
            i += 1
    
    return tables

def extract_table_cells(table_line):
    """从表格行中提取单元格内容"""
    cells = [cell.strip() for cell in table_line.split('|')[1:-1]]
    return cells

print("表格转换脚本已准备好")
print("可用函数: parse_markdown_table(), extract_table_cells()")
