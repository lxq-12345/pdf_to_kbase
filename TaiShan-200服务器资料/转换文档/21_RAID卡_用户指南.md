# 华为服务器 RAID控制卡 用户指南（Arm）

> 本文档由PDF自动转换为Markdown格式

---

## 关于本文档

### 文档版本信息
- **版本**: 14
- **发布日期**: 2025-01-07
- **华为技术有限公司** © 2025

### 联系信息
- **网站**: https://www.huawei.com
- **技术支持**: support@huawei.com
- **客服热线**: 4008302118

---

## 文档修订历史

| 版本 | 发布日期 |
|------|--------|
| 14 | 2025-01-07 |
| 13 | 2024-12-31 |
| 12 | 2024-12-05 |
| 11 | 2024-11-13 |
| 10 | 2024-11-06 |

---

## 目录

- [第1章 RAID基础概念](#第1章-raid基础概念)
- [第2章 RAID控制卡对比](#第2章-raid控制卡对比)
- [第3章 产品规格](#第3章-产品规格)
- [第4章 配置说明](#第4章-配置说明)
- [第5章 驱动和固件](#第5章-驱动和固件)
- [第6章 RAID控制卡详细参数](#第6章-raid控制卡详细参数)

---

## 第1章 RAID基础概念

### 1.1 RAID概述

RAID（磁盘阵列）是数据存储的重要技术，通过多个磁盘的组合提高性能和可靠性。

### 1.2 RAID基本知识

#### RAID级别

RAID技术提供多种级别，满足不同的业务需求：

- **RAID 0**: 条带阵列，无冗余
  - 容量利用率：100%
  - 特点：最高性能，无容错能力

- **RAID 1**: 镜像阵列
  - 容量利用率：50%
  - 特点：完全冗余，故障恢复能力强

- **RAID 5**: 带奇偶校验的条带阵列
  - 容量利用率：(N-1)/N，N≥3
  - 特点：平衡性能和可靠性，支持单个磁盘故障

- **RAID 6**: 双奇偶校验条带阵列
  - 容量利用率：(N-2)/N，N≥4
  - 特点：支持双磁盘故障，更高的可靠性

- **RAID 10**: RAID 1+0组合
  - 容量利用率：50%
  - 特点：镜像和条带的组合，高性能高可靠性

- **RAID 50**: RAID 5+0组合
  - 特点：多个RAID 5组条带化

- **RAID 60**: RAID 6+0组合
  - 特点：多个RAID 6组条带化

### 1.3 RAID功能特性

#### 1.3.1 RAID类型说明

**数据分布方式**:

- RAID 0: 数据条带分布，无冗余
- RAID 1: 完全镜像，100%容量冗余
- RAID 5: RAID 5支持N-1个磁盘故障
- RAID 6: RAID 6支持N-2个磁盘故障
- RAID 10: RAID 1+0组合结构
- RAID 50: RAID 5组的条带化
- RAID 60: RAID 6组的条带化

#### 1.3.2 RAID I/O特性

RAID控制卡的I/O性能特征：

- **RAID 0**: 条带化数据读写，最高I/O性能
- **RAID 1**: 两倍目标驱动器I/O
- **RAID 5**: Cache支持读取性能优化
- **RAID 6**: 写操作需要计算奇偶校验，2次I/O
- **RAID 10**: RAID 0级别的I/O性能
- **RAID 50**: RAID 50 I/O性能
- **RAID 60**: 多个RAID 6组的条带化处理

#### 1.3.3 RAID成本对比

**成本计算公式**:

| RAID类型 | 容量成本 |
|---------|--------|
| RAID 0 | C = N × Price |
| RAID 1 | C = 2 × Price |
| RAID 5 | C = (N-1)/N × Price |
| RAID 6 | C = (N-2)/N × Price |
| RAID 10 | 50% 成本 |
| RAID 50 | 多个RAID 5组成本 |
| RAID 60 | 多个RAID 6组成本 |

### 1.4 RAID进阶概念

#### 1.4.1 RAID支持的磁盘数量

- RAID 1: 支持2-60个磁盘，RAID 0配置
- 支持热备盘


#### 1.4.2 RAID故障特性

**故障恢复机制**:

- RAID故障时的数据保护
- RAID故障恢复时间依赖于磁盘容量


#### 1.4.3 RAID性能表现

**性能特征**:

- RAID随机I/O性能
- RAID顺序I/O性能
- RAID CPU占用率: 0% - 100%范围

#### 1.4.4 RAID磁盘状态

**磁盘状态定义**:

| 状态代码 | 含义 |
|---------|------|
| AVL | Available - 可用 |
| Cfgincompat | 配置不兼容 |
| Copyback/Copybacking | 数据回写中 |
| DGD | Diagnosing Degraded - 降级诊断 |
| FLD | Failed - 已故障 |
| Fault | 故障 |
| Free | 空闲 |
| HSP | Hot Spare - 热备 |
| Inactive | 不活跃 |
| MIS | Missing - 丢失 |
| ONL | Online - 在线 |
| OKY | Optimal - 最优 |
| OSY | Out of Sync - 未同步 |
| RDY | Ready - 就绪 |
| RBLD | Rebuild/Rebuilding - 重建中 |
| SBY | Standby - 待命 |
| ugood/ucfggood | Unconfigured Good - 未配置良好 |
| ubad | Unconfigured Bad - 未配置故障 |

#### 1.4.5 RAID读策略

**读策略选项**:

- **Always Read Ahead**: 预读策略
  - CacheCache配置
  - RAID读性能优化


#### 1.4.6 RAID写策略

**写策略说明**:

- **Write Back**: Cache回写
  - RAID以Cache方式工作
  - 性能最优

- **Write Through**: 穿写
  - RAID以非Cache方式工作
  - 数据更安全

- **Write Back with BBU**: BBU支持的回写
  - RAID支持BBU备用电源
  - Cache数据保护

- **Write Back Enforce**: 强制回写
  - Always Write Back模式
  - RAID使用DDR Cache

#### 1.4.7 I/O特性

**I/O模式**:

- RAID I/O特性依赖于RAID级别


#### 1.4.8 RAID容量利用率

**RAID 1和RAID 10容量**:

- 100%容量冗余配置


#### 1.4.9 Foreign Configuration

**外来配置处理**:

- RAID外来配置识别
- RAID数据恢复机制


#### 1.4.10 混合RAID

**混合RAID支持**:

- RAID混合SAS/SATA磁盘
- RAID驱动器兼容性


#### 1.4.11 JBOD支持

**JBOD模式**:

- JBOD模式支持
- RAID和JBOD组合

---

## 第2章 RAID控制卡对比

### 2.1 RAID控制卡选型

#### RAID控制卡类型对比

| 指标 | IT | IR | iMR | MRa |
|------|-----|-----|------|------|
| Controller Hub | PCH | PCH | PCH | PCH |
| 缓存支持 | 支持 | 支持 | 支持 | 支持 |
| RAID功能 | 基础 | 完整 | 完整 | 完整 |
| BBU支持 | 否 | 是 | 是 | 是 |
| 热备支持 | 否 | 是 | 是 | 是 |

**具体型号**:

- **LSI产品系列**:
  - LSI SAS3108
  - Avago SAS3508
  - Avago SAS3516

- **其他产品**:
  - aMR (Advanced RAID)

---

## 第3章 产品规格

### 3.1 RAID控制卡规格

RAID控制卡的详细规格和性能指标。

---

## 第4章 配置说明

### 4.1 基本配置

RAID控制卡的基本配置步骤。

---

## 第5章 驱动和固件

### 5.1 驱动安装

#### 5.1.1 ComputingComponent iDriver驱动获取

**获取步骤**:

1. 从ComputingComponent中下载iDriver驱动
   - 支持ARM和x86架构
   - 检查系统版本和外部驱动版本

2. 驱动包内容
   - Driver File: 驱动文件
   - Card Name: 网卡名称
   - Driver Version: 驱动版本
   - FW Version: 固件版本

3. 验证驱动信息
   - 确认正确的架构版本

4. 下载驱动包
   - 获取iDriver包
   - 进行数字签名验证

#### 5.1.2 Linux系统驱动安装

**安装前准备**:

- 确保系统运行30秒以上
- 运行RPM安装

**安装步骤**:

1. 登录操作系统

2. 通过iBMC上传ISO
   - iBMC V5.01.00.00 Java界面
   - iBMC V5.01.00.00 HTML5界面

3. 挂载驱动光盘
   ```bash
   mount /dev/sr0 /mnt
   # 或其他光盘设备
   mount /dev/srX /mnt
   ```

4. 创建驱动目录
   ```bash
   mkdir /root/driver
   ```

5. 复制驱动文件
   ```bash
   cp -vr /mnt/* /root/driver/
   ```

6. 准备安装脚本
   ```bash
   cd /root/driver
   chmod +x install.sh
   ```

7. 运行安装脚本
   ```bash
   ./install.sh
   # 或使用bash
   bash install.sh
   ```

   **脚本菜单选项**:
   - 1: 安装
   - 2: 升级
   - H: 帮助
   - Q: 退出

8. 确认安装
   - 选择"1"并按Enter
   - 再次按Enter确认

9. 退出安装
   - 选择"q"并按Enter

10. 重启系统

#### 5.1.2.3 驱动升级步骤

**升级流程**:

1. 登录操作系统

2. 通过iBMC上传ISO

3. 挂载光盘和创建目录

4. 复制驱动文件到目录

5. 运行RPM安装
   ```bash
   # ARM架构
   cd /root/driver/rpms/aarch64
   # x86架构
   cd /root/driver/rpms/x86_64
   ```

6. 安装RPM包
   ```bash
   rpm -ivh xxx.rpm
   ```

7. 重启系统

#### 5.1.2.4 固件升级步骤

**固件升级流程**:

1. 登录操作系统
2. 通过iBMC上传ISO
3. 挂载和准备固件文件
4. 进入固件目录
5. 运行安装脚本
6. 验证升级结果
7. 重启系统

#### 5.1.2.5 驱动向下兼容升级

**向下兼容升级步骤**:

1. 登录系统
2. 上传ISO镜像
3. 创建驱动目录
4. 复制驱动文件
5. 进入RPM目录
   ```bash
   # ARM: /root/driver/rpms/aarch64
   # x86: /root/driver/rpms/x86_64
   ```

6. 降级升级命令
   ```bash
   rpm -Uvh xxx.rpm --oldpackage
   ```

7. 重启系统

#### 5.1.2.6 驱动卸载步骤

**卸载流程**:

1. 登录操作系统

2. 检查已安装驱动
   ```bash
   rpm -qa | grep raid
   ```

3. 卸载驱动包
   ```bash
   rpm -e driver_name
   ```

4. 重启系统

#### 5.1.3 RAID管理工具

**支持的管理工具**:

- **iDriver**: 华为驱动管理工具
- **StorCLI**: LSI/Avago RAID管理工具
- **Arcconf**: MSCC/Adaptec RAID管理工具
- **Hiraidadm**: HiRAID管理工具
- **Smart Provisioning**: 存储配置工具
- **SmartKit**: 智能管理工具

##### 5.1.3.1 iDriver管理界面

**iDriver功能**:

- TaiShan服务器RAID管理
- Web界面配置


##### 5.1.3.2 Web界面配置

**配置步骤**:

1. 登录操作系统
2. 访问RAID Web配置界面
3. 通过iBMC上传ISO镜像
4. 挂载驱动光盘
5. 创建驱动目录
6. 复制驱动文件

##### 5.1.3.4 StorCLI 工具

**StorCLI支持的RAID卡**:

- LSI SAS3108
- Avago SAS3508
- Avago SAS3516
- Avago SAS3408iMR
- Avago SAS3416iMR
- Avago MegaRAID SAS 9440-8i
- Avago MegaRAID SAS 9460-8i
- Avago MegaRAID SAS 9460-16i

**基本用法**:

1. 获取RAID卡信息
   ```bash
   ./storcli64_arm show
   ```

2. 下载固件
   ```bash
   ./storcli64_arm /cController_ID download file=xxx.rom [noverchk]
   ```

   示例 (Avago SAS3508):
   ```bash
   ./storcli64_arm /c0 download file=3508FW4.rom noverchk
   ```

3. 固件写入完成

##### 5.1.3.5 Arcconf 工具

**Arcconf支持的RAID卡**:

- MSCC SmartRAID 3152-8i
- MSCC SmartHBA 2100-8i
- Ramaxel FBGF-RAD PM8204
- Ramaxel FBGF-RAD PM8222

**基本用法**:

1. 列出控制器
   ```bash
   ./arcconf list
   ```

2. 固件更新
   ```bash
   ./arcconf romupdate Controller_ID xxx.bin noprompt
   ```

   示例 (MSCC SmartRAID 3152-8i):
   ```bash
   ./arcconf romupdate 1 SmartFWx100.bin noprompt
   ```

##### 5.1.3.6 Hiraidadm 工具

**Hiraidadm支持的RAID卡**:

- Huawei HiRAID SP686C
- Huawei HiRAID SP186

**基本命令**:

1. 显示所有控制器
   ```bash
   ./hiraidadm show allctrl
   ```

2. 固件更新
   ```bash
   ./hiraidadm c[Controller_ID] update fw file=xxx.img
   ```

3. 激活固件
   ```bash
   ./hiraidadm c[Controller_ID] active fw type=hot
   ```

##### 5.1.3.7 Smart Provisioning 工具

**Smart Provisioning功能**:

- RAID存储配置
- AArch64架构支持

##### 5.1.3.8 SmartKit 管理工具

**SmartKit功能**:

- Computing组件管理
- SmartKit功能导航

### 5.2 iBMC配置

**iBMC Web管理**:

- RAID Web管理界面
- SmartKit RAID配置
- Smart Provisioning RAID创建

---

## 第6章 RAID控制卡详细参数

### 6.1 RAID控制卡规格表

详细的RAID控制卡规格参数对比。

#### 主要型号规格

| 指标 | LSI SAS3008/108 | Avago SAS3508 | Avago SAS3516 |
|------|-----------------|---------------|---------------|
| 速率 | 12 Gbit/s | 12 Gbit/s | 12 Gbit/s |
| 缓存大小 | 2G | 2G | 64/32 |
| RAID级别 | 0/1/5/6 | 0/1/5/6 | 0/1/5/6 |

**其他型号**:

- Avago SAS3408iMR
- Avago SAS3416iMR
- Avago MegaRAID SAS 9440-8i
- Avago MegaRAID SAS 9460-8i
- Avago MegaRAID SAS 9460-16i

---

## 技术支持

### 获得帮助

- **官方网站**: https://www.huawei.com
- **技术支持**: support@huawei.com
- **热线电话**: 4008302118
- **安全信息**: https://www.huawei.com/cn/psirt/vul-response-process
- **安全公告**: https://securitybulletin.huawei.com/enterprise/cn/security-advisory

---

**文档结束**
