# PDF to Knowledge Base Conversion Project

This project converts TaiShan-200 server PDF documentation to structured Markdown knowledge base using a multi-stage processing pipeline.

## Architecture Overview

**Core Pipeline**: PDF → (Column Detection) → DOCX Intermediate → Markdown
- **Single-column PDFs**: Direct text extraction via `pdf_normal_clean`
- **Multi-column PDFs**: PNG rendering → OCR → DOCX via `pdf_png_ocr_clean`  
- **Final processing**: DOCX cleanup and slice tagging via `docx_clean_slice_tag`

### Key Processing Flow
1. **Column Detection**: `slice/pdf_column_detector.py` analyzes layout (DPI=300, MIN_GAP=160, THRESHOLD_RATIO=0.25)
2. **Route Selection**: Single-column → direct text extraction; Multi-column → OCR pipeline
3. **DOCX Generation**: Intermediate format for semantic structure preservation
4. **Markdown Finalization**: Table conversion + frontmatter + spec compliance

## Key Components

### Production Tools (`tools/`)
- **`src/convert_pdf_to_md_v2.py`**: ✅ **Primary conversion script** (v1.1 spec compliant)
- **`src/pdf_to_markdown.py`**: Legacy main orchestrator
- **`src/table_converter.py`**: CRITICAL - semantic list conversion (never markdown tables)
- **`src/improve_markdown.py`**: Post-processing optimization
- **`scripts/`**: Bash automation for batch processing

### Development Workspace (`slice/`)
- **`doc-prep.py`**: 🔧 **Main experimental controller** with full pipeline
- **`slice/bk/`**: 100+ development iterations - **preserve as backup reference**
- **Configuration**: `doc-prep.ini` with extensive tunable parameters
- **Testing**: Various specialized test scripts for debugging components

### Configuration System (`slice/bk/doc-prep.ini`)
**Critical Settings**:
```ini
[PdfCleanPolicy]
clean_cover_pages = true
clean_header_footer = true  
freq_threshold = 0.5        # Header/footer detection threshold

[DocCleanPolicy] 
output_table_format = 2     # Markdown format (semantic lists)
merge_table = true          # Reconstruct split tables
clean_soft_break_tag = true # Handle PDF line breaks

[ColumnsPolicy]
DPI = 300                   # OCR resolution
MIN_GAP = 160              # Column detection sensitivity
THRESHOLD_RATIO = 0.25     # Valley detection threshold
```

## Document Standards (Markdown v1.1 Spec)

### Required YAML Frontmatter
```yaml
---
title: Complete document title
category: Document classification  
type: Document type (指南/手册/参考/概述)
model: TaiShan 200 型号2280
version: Version from original PDF
date: 2026-02-28
keywords: [keyword1, keyword2, keyword3]
source_pdf: Original PDF filename
---
```

### Heading Hierarchy
- **One H1 only**: Document title after frontmatter
- **H2**: Main chapters (## 1 简介)
- **H3**: Subsections (### 1.1 环境参数)
- **H4**: Detail items (avoid H5+)

### Table Conversion Strategy ⚠️ CRITICAL
**NEVER use markdown table syntax** - Always convert to semantic lists:
```markdown
<!-- ❌ WRONG: Markdown tables -->
| 参数 | 值 |
|------|-----|
| 温度 | 5°C~35°C |

<!-- ✅ CORRECT: Semantic lists -->
**环境参数**:
- 温度: 5°C~35°C
- 湿度: 10%~90%
- 海拔: <5000m
```

**Conversion Patterns by Complexity**:
- **Simple 2D data**: `- key: value` format  
- **Complex specs**: Structured bullets with grouping
- **Multi-dimensional**: Complete sentences with context

## Development Workflows

### Primary Commands
```bash
# Single file conversion (production)
python tools/src/convert_pdf_to_md_v2.py input.pdf output.md

# Experimental development pipeline
python slice/doc-prep.py --cfg slice/bk/doc-prep.ini

# Column detection analysis
python slice/pdf_column_detector.py input.pdf
```

### Development Environment Patterns
- **Experimental Development**: Use `slice/bk/` directory with 100+ iteration scripts
- **Temp Files**: Use `slice/tmp/` directory, avoid `*_cwd` patterns in root
- **Backup Strategy**: Preserve `slice/bk/` iterations for reference
- **Configuration Testing**: Modify `slice/bk/doc-prep.ini` for parameter tuning

### Debugging Workflows
1. **Column Detection Issues**: Check DPI/MIN_GAP/THRESHOLD_RATIO in config
2. **OCR Problems**: Analyze intermediate PNG files in `slice/tmp/images/`  
3. **Table Conversion**: Use `table_converter.py` standalone for debugging
4. **Header/Footer Cleaning**: Adjust `freq_threshold` and `line_prefix_len`

### Quality Verification Pipeline
- **Spec Compliance**: Must pass Markdown v1.1 validation
- **Frontmatter Check**: Required for knowledge base indexing
- **Character Encoding**: UTF-8 with proper Chinese support
- **Success Metrics**: 100% conversion rate, 9.7/10 quality target
- **Table Verification**: All tables must be semantic lists (see `docs/表格转换验证报告.md`)

## External Dependencies
- **PDF tools**: pdfplumber, PyMuPDF (fitz), pdftotext system command
- **DOCX processing**: python-docx
- **OCR**: PaddleOCR for multi-column/scanned PDFs  
- **Config**: configparser for INI file handling
- **Text Processing**: Regular expressions for Chinese character handling

## Project Conventions & Patterns

### Development Staging
- **3-phase approach**: 试点 (pilot) → 扩展 (extend) → 完整 (complete)
- **Quality Gates**: Each phase requires 100% pass rate before proceeding
- **Version Control**: Markdown v1.1 spec compliance mandatory

### File Organization Patterns
- **Backup Strategy**: `bk/` subdirectories preserve development iterations
- **Temp Management**: Use `tmp/` folders, never `*_cwd` in root directory
- **Source Preservation**: Keep original PDFs in structured `TaiShan-200服务器资料/` tree
- **Documentation**: Generate conversion reports in `docs/` with quality metrics

### Coding Patterns
- **Config-Driven**: All processing parameters externalized to INI files
- **Modular Pipeline**: Each stage (PDF→DOCX→Markdown) independently testable
- **Error Handling**: Graceful fallback from OCR to direct text extraction
- **Chinese Text**: UTF-8 encoding with proper character boundary handling
- **Table Detection**: Semantic structure over visual formatting