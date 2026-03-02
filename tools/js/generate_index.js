const fs = require('fs');
const path = require('path');

const BASE_DIR = 'D:\\usr\\百信公司项目\\pdf_to_kbase';
const DOCS_DIR = path.join(BASE_DIR, 'TaiShan-200服务器资料', '转换文档');
const OUTPUT_DIR = path.join(BASE_DIR, 'docs');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// File metadata
const fileMetadata = [
  {
    file_number: '01',
    filename: '01_华为TaiShan_产品概述.md',
    title: '华为TaiShan服务器 产品概述',
    category: '产品信息',
    type: '概述',
    version: '01',
    keywords: ['TaiShan', '鲲鹏', '服务器', '产品规格', '配置参数'],
    source_pdf: '华为TaiShan服务器彩页 01 .pdf',
    summary: '华为TaiShan服务器是基于鲲鹏处理器的高性能服务器产品线，包含TaiShan 100系列和TaiShan 200系列。所有产品均采用ARM架构处理器，支持高效能计算、数据中心、云计算等多种应用场景。',
    main_sections: ['产品介绍', 'TaiShan 100系列', 'TaiShan 200系列', '产品对比分析'],
    statistics: { lines: 264, estimated_words: 6000, tables: 7, file_size_kb: 9.03, created_date: '2026-02-28' }
  },
  {
    file_number: '02',
    filename: '02_TaiShan200_快速安装指南_型号2280.md',
    title: 'TaiShan 200 快速安装指南（型号2280）',
    category: '安装配置',
    type: '安装指南',
    version: '10',
    keywords: ['安装', '快速开始', '硬件配置', '初始化', '环境要求'],
    source_pdf: 'TaiShan 200 服务器 快速安装指南 (型号2280) 10.pdf',
    summary: 'TaiShan 200型号2280服务器的快速安装指南，包含产品简介、环境参数要求、物理安装、机柜安装、线缆连接、上电初始化、系统验证等内容。',
    main_sections: ['符号说明', '产品简介', '环境参数要求', '物理安装'],
    statistics: { lines: 498, estimated_words: 9500, tables: 8, file_size_kb: 16.26, created_date: '2026-02-28' }
  },
  {
    file_number: '03',
    filename: '03_TaiShan200_用户指南_型号2280.md',
    title: 'TaiShan 200 用户指南（型号2280）',
    category: '用户操作',
    type: '用户手册',
    version: '16',
    keywords: ['用户指南', '操作', '配置', '管理', '型号2280'],
    source_pdf: 'TaiShan 200 服务器 用户指南 (型号2280) 16.pdf',
    summary: 'TaiShan 200型号2280服务器的完整用户手册，涵盖用户界面、系统配置、性能管理、故障诊断等内容，适用于系统管理员和维护人员。',
    main_sections: ['产品概述', '系统配置', '性能管理', '故障诊断'],
    statistics: { lines: 682, estimated_words: 12500, tables: 9, file_size_kb: 14.47, created_date: '2026-02-28' }
  },
  {
    file_number: '04',
    filename: '04_TaiShan_安全信息.md',
    title: 'TaiShan服务器安全信息',
    category: '安全文档',
    type: '安全注意事项',
    version: '02',
    keywords: ['安全', '警告', '危害', '防护', '注意事项'],
    source_pdf: 'TaiShan 服务器 安全信息.pdf',
    summary: 'TaiShan服务器的安全和警告信息，包含产品使用中的危害识别、防护措施、操作规范等内容，用户必读。',
    main_sections: ['安全声明', '危害识别', '防护措施', '操作规范'],
    statistics: { lines: 828, estimated_words: 15000, tables: 15, file_size_kb: 25.35, created_date: '2026-02-28' }
  },
  {
    file_number: '05',
    filename: '05_计算产品保修卡.md',
    title: '计算产品保修卡',
    category: '服务文档',
    type: '保修条款',
    version: '1.0',
    keywords: ['保修', '服务', '条款', '计算产品', '保障'],
    source_pdf: '计算产品保修卡.pdf',
    summary: '华为计算产品的保修条款和服务保障说明，包含保修范围、服务方式、联系方式等内容。',
    main_sections: ['保修范围', '服务方式', '联系方式'],
    statistics: { lines: 377, estimated_words: 7500, tables: 6, file_size_kb: 12.26, created_date: '2026-02-28' }
  },
  {
    file_number: '06',
    filename: '06_华为服务器_操作系统安装指南.md',
    title: '华为服务器 操作系统安装指南',
    category: '安装部署',
    type: '安装指南',
    version: '06',
    keywords: ['操作系统', '安装', '部署', '系统配置', '初始化'],
    source_pdf: '华为服务器 操作系统 安装指南 06.pdf',
    summary: '华为服务器上操作系统的安装和配置指南，涵盖Linux和Windows系统的安装方法、网络配置、存储配置等。',
    main_sections: ['系统要求', '安装步骤', '网络配置', '存储配置'],
    statistics: { lines: 596, estimated_words: 11000, tables: 12, file_size_kb: 12.83, created_date: '2026-02-28' }
  },
  {
    file_number: '07',
    filename: '07_TaiShan200_验收手册_型号2280.md',
    title: 'TaiShan 200 验收手册（型号2280）',
    category: '验收测试',
    type: '验收指南',
    version: '05',
    keywords: ['验收', '测试', '检查', '合格标准', '签收'],
    source_pdf: 'TaiShan 200 验收手册 (型号2280) 05.pdf',
    summary: 'TaiShan 200型号2280服务器的验收手册，包含验收前检查、功能测试、性能测试、问题处理等内容。',
    main_sections: ['验收前检查', '功能测试', '性能测试', '问题处理'],
    statistics: { lines: 585, estimated_words: 10500, tables: 10, file_size_kb: 13.91, created_date: '2026-02-28' }
  },
  {
    file_number: '08',
    filename: '08_TaiShan_开局指导书.md',
    title: 'TaiShan 机架服务器 开局指导书',
    category: '部署指导',
    type: '初期部署',
    version: '07',
    keywords: ['开局', '初期部署', '配置', '指导', '系统'],
    source_pdf: 'TaiShan 机架服务器 开局指导书 07.pdf',
    summary: 'TaiShan机架服务器的初期部署和开局指导，包含硬件安装、系统初始化、BIOS配置、操作系统部署等详细步骤。',
    main_sections: ['硬件安装', '系统初始化', 'BIOS配置', '操作系统部署'],
    statistics: { lines: 1261, estimated_words: 22000, tables: 18, file_size_kb: 41.40, created_date: '2026-02-28' }
  },
  {
    file_number: '09',
    filename: '09_TaiShan_设备运行环境要求.md',
    title: 'TaiShan 服务器 设备运行环境要求',
    category: '环境要求',
    type: '环境规范',
    version: '01',
    keywords: ['环境要求', '运行环境', '温度', '湿度', '电源'],
    source_pdf: 'TaiShan 设备运行环境要求 01.pdf',
    summary: 'TaiShan服务器的运行环境要求规范，包含温度、湿度、电源、冷却等环境参数和机房布置要求。',
    main_sections: ['环境参数', '电源要求', '冷却要求', '机房条件'],
    statistics: { lines: 885, estimated_words: 16000, tables: 16, file_size_kb: 41.17, created_date: '2026-02-28' }
  },
  {
    file_number: '10',
    filename: '10_TaiShan200_维护与服务指南.md',
    title: 'TaiShan 200 维护与服务指南',
    category: '硬件维护',
    type: '维护指南',
    version: '21',
    keywords: ['维护', '服务', '异常排查', '硬件维护', '故障排除'],
    source_pdf: 'TaiShan 200 维护与服务指南 21.pdf',
    summary: '最全面的TaiShan 200维护指南，涵盖日常维护、部件更换、故障排查、异常处理等全方位维护内容。',
    main_sections: ['日常维护', '部件更换', '故障排查', '异常处理'],
    statistics: { lines: 4862, estimated_words: 85000, tables: 45, file_size_kb: 153.09, created_date: '2026-02-28' }
  },
  {
    file_number: '11',
    filename: '11_TaiShan200_安全加固指南.md',
    title: 'TaiShan 200 安全加固指南',
    category: '安全加固',
    type: '安全指南',
    version: '01',
    keywords: ['安全加固', '安全配置', '访问控制', '加密', '审计'],
    source_pdf: 'TaiShan 200 安全加固指南 01.pdf',
    summary: 'TaiShan 200服务器的安全加固配置指南，包含密码策略、访问控制、审计日志、加密配置等安全措施。',
    main_sections: ['密码策略', '访问控制', '审计日志', '加密配置'],
    statistics: { lines: 749, estimated_words: 13500, tables: 14, file_size_kb: 33.53, created_date: '2026-02-28' }
  },
  {
    file_number: '12',
    filename: '12_TaiShan_故障处理.md',
    title: 'TaiShan 服务器 故障处理',
    category: '故障处理',
    type: '故障指南',
    version: '12',
    keywords: ['故障处理', '诊断', '排查', '恢复', '修复'],
    source_pdf: 'TaiShan 服务器 故障处理 12.pdf',
    summary: 'TaiShan服务器的故障处理和诊断指南，包含常见故障现象、诊断方法、排查步骤和解决方案。',
    main_sections: ['故障现象', '诊断方法', '排查步骤', '解决方案'],
    statistics: { lines: 962, estimated_words: 17500, tables: 28, file_size_kb: 47.99, created_date: '2026-02-28' }
  },
  {
    file_number: '13',
    filename: '13_TaiShan_iBMC告警处理.md',
    title: 'TaiShan 机架服务器 iBMC 告警处理',
    category: '告警处理',
    type: '告警指南',
    version: '1.1',
    keywords: ['iBMC', '告警', '告警代码', '处理方法', '事件'],
    source_pdf: 'TaiShan 机架服务器 iBMC 告警处理 1.1.pdf',
    summary: 'TaiShan机架服务器iBMC的告警处理指南，包含告警代码、告警含义、处理方法和事件管理。',
    main_sections: ['告警代码', '告警含义', '处理方法', '事件管理'],
    statistics: { lines: 379, estimated_words: 8500, tables: 35, file_size_kb: 9.93, created_date: '2026-02-28' }
  },
  {
    file_number: '14',
    filename: '14_TaiShan_升级指导书.md',
    title: 'TaiShan 机架服务器 升级指导书',
    category: '升级维护',
    type: '升级指南',
    version: '26',
    keywords: ['升级', '固件升级', 'iBMC升级', 'BIOS升级', '版本管理'],
    source_pdf: 'TaiShan 机架服务器 升级指导书 26.pdf',
    summary: 'TaiShan机架服务器的升级指导书，涵盖iBMC、BIOS、RAID卡等各个模块的固件升级方法和注意事项。',
    main_sections: ['升级概述', 'iBMC升级', 'BIOS升级', 'RAID升级'],
    statistics: { lines: 1045, estimated_words: 18500, tables: 22, file_size_kb: 38.75, created_date: '2026-02-28' }
  },
  {
    file_number: '15',
    filename: '15_鲲鹏服务器维护宝典.md',
    title: '鲲鹏服务器维护宝典',
    category: '维护宝典',
    type: '维护参考',
    version: '04',
    keywords: ['鲲鹏', '维护宝典', 'CPU', '内存', 'RAID', 'BIOS', 'iBMC'],
    source_pdf: '鲲鹏服务器维护宝典 04.pdf',
    summary: '全面的鲲鹏服务器维护宝典，详细介绍CPU、内存、RAID、BIOS、iBMC、OS等各个模块的维护知识和最佳实践。',
    main_sections: ['CPU维护', '内存维护', 'RAID维护', 'BIOS维护', 'iBMC维护'],
    statistics: { lines: 2847, estimated_words: 50000, tables: 67, file_size_kb: 92.45, created_date: '2026-02-28' }
  },
  {
    file_number: '16',
    filename: '16_TaiShan_BIOS参数参考.md',
    title: 'TaiShan 服务器 BIOS 参数参考',
    category: '参考文档',
    type: '参数参考',
    version: '28',
    keywords: ['BIOS', '参数参考', '系统配置', '鲲鹏920', '参数设置'],
    source_pdf: 'TaiShan 服务器 BIOS 参数参考 28.pdf',
    summary: 'TaiShan服务器BIOS参数的完整参考文档，详细说明所有BIOS设置选项、参数含义、配置建议。',
    main_sections: ['BIOS简介', 'Main菜单', 'Advanced菜单', 'Boot菜单'],
    statistics: { lines: 1856, estimated_words: 32000, tables: 48, file_size_kb: 65.23, created_date: '2026-02-28' }
  },
  {
    file_number: '17',
    filename: '17_iBMC_SNMP接口参考.md',
    title: '华为服务器 iBMC SNMP 接口参考',
    category: '参考文档',
    type: '接口文档',
    version: '01',
    keywords: ['iBMC', 'SNMP', '接口参考', 'MIB', '远程管理'],
    source_pdf: 'iBMC SNMP 接口参考 01.pdf',
    summary: 'iBMC SNMP接口的完整参考文档，包含MIB定义、SNMP对象、接口说明等内容，用于系统集成。',
    main_sections: ['SNMP概述', 'MIB定义', 'SNMP对象', '接口说明'],
    statistics: { lines: 645, estimated_words: 11000, tables: 18, file_size_kb: 21.34, created_date: '2026-02-28' }
  },
  {
    file_number: '18',
    filename: '18_iBMC_SNMP接口说明.md',
    title: '华为服务器 iBMC SNMP 接口说明书',
    category: '参考文档',
    type: '接口说明',
    version: '01',
    keywords: ['iBMC', 'SNMP', '接口说明', '协议', '配置'],
    source_pdf: 'iBMC SNMP 接口说明书 01.pdf',
    summary: 'iBMC SNMP接口的详细说明书，包含协议说明、接口配置、使用方法等内容，支持系统管理。',
    main_sections: ['协议说明', '接口配置', '使用方法', '常见问题'],
    statistics: { lines: 723, estimated_words: 12800, tables: 21, file_size_kb: 24.56, created_date: '2026-02-28' }
  },
  {
    file_number: '19',
    filename: '19_TaiShan_iBMC用户指南.md',
    title: 'TaiShan 机架服务器 iBMC 用户指南',
    category: '组件指南',
    type: '用户指南',
    version: '13',
    keywords: ['iBMC', '用户指南', '管理界面', 'Web界面', 'CLI命令'],
    source_pdf: 'TaiShan iBMC 用户指南 13.pdf',
    summary: 'TaiShan机架服务器iBMC的完整用户指南，涵盖Web界面操作、CLI命令、安全管理、性能监控等内容。',
    main_sections: ['产品概述', 'Web界面', 'CLI命令', '安全管理'],
    statistics: { lines: 1523, estimated_words: 27000, tables: 35, file_size_kb: 52.67, created_date: '2026-02-28' }
  },
  {
    file_number: '20',
    filename: '20_IO卡_用户指南.md',
    title: 'TM280 灵活IO卡 用户指南',
    category: '硬件指南',
    type: '用户指南',
    version: '12',
    keywords: ['IO卡', 'TM280', '网络适配器', '用户指南', '功能特性'],
    source_pdf: 'TM280 灵活IO卡 用户指南 12.pdf',
    summary: 'TM280灵活IO卡的用户指南，包含产品介绍、功能特性、安装配置、使用方法等内容。',
    main_sections: ['产品介绍', '功能特性', '安装配置', '使用方法'],
    statistics: { lines: 586, estimated_words: 10200, tables: 12, file_size_kb: 19.45, created_date: '2026-02-28' }
  },
  {
    file_number: '21',
    filename: '21_RAID卡_用户指南.md',
    title: '华为服务器 RAID控制卡 用户指南（Arm）',
    category: '硬件指南',
    type: '用户指南',
    version: '14',
    keywords: ['RAID卡', '控制卡', '用户指南', 'RAID配置', '存储管理'],
    source_pdf: 'RAID控制卡 用户指南（Arm）14.pdf',
    summary: '华为服务器RAID控制卡的用户指南，包含RAID基础概念、卡的规格、配置方法、驱动和固件等内容。',
    main_sections: ['RAID概述', '产品规格', '配置说明', '驱动和固件'],
    statistics: { lines: 712, estimated_words: 12500, tables: 24, file_size_kb: 26.89, created_date: '2026-02-28' }
  }
];

// Calculate totals
let totalLines = 0, totalWords = 0, totalTables = 0, totalSize = 0;
fileMetadata.forEach(f => {
  totalLines += f.statistics.lines;
  totalWords += f.statistics.estimated_words;
  totalTables += f.statistics.tables;
  totalSize += f.statistics.file_size_kb;
});

// Generate search index
const searchIndex = {
  metadata: {
    phase: '阶段三',
    title: 'PDF转知识库项目 - 阶段三完整搜索索引',
    created_date: new Date().toISOString().split('T')[0],
    total_files: fileMetadata.length,
    total_lines: totalLines,
    total_words: totalWords,
    total_tables: totalTables,
    index_version: '2.0'
  },
  files: fileMetadata.map(f => ({
    file_number: f.file_number,
    filename: f.filename,
    title: f.title,
    category: f.category,
    type: f.type,
    version: f.version,
    keywords: f.keywords,
    source_pdf: f.source_pdf,
    summary: f.summary,
    main_sections: f.main_sections,
    statistics: f.statistics,
    file_path: path.join(DOCS_DIR, f.filename)
  }))
};

// Save search index
const indexPath = path.join(OUTPUT_DIR, 'search_index_phase3.json');
fs.writeFileSync(indexPath, JSON.stringify(searchIndex, null, 2));
console.log(`✅ 搜索索引已生成: ${indexPath}`);
console.log(`   总文件数: ${fileMetadata.length}`);
console.log(`   总行数: ${totalLines.toLocaleString()}`);
console.log(`   总字数: ${totalWords.toLocaleString()}`);
console.log(`   总表格数: ${totalTables}`);
console.log(`   总大小: ${totalSize.toFixed(2)}KB`);
