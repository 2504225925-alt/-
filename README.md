# 智慧养老服务平台

面向智慧养老场景的响应式静态 Web 原型，提供机构管理端以及患者/家属服务端，用于展示健康档案、照护预约和运营管理等流程。页面中的人员、健康指标和运营数据均为演示内容。

## 项目简介

平台围绕“健康管理、生活照护、服务协同”提供两类使用界面：

- 患者/家属端：浏览健康概况与测量记录、查看照护安排、完成日常提醒、提交服务预约并查看演示工单。
- 新增患者体验：电子围栏、跌倒守护、AI健康顾问、养老服务商城独立页面；提供 SOS 二次确认、家庭动态、视频关怀提示、健康趋势、用药提醒和紧急联系人演示。
- 管理端：查看老人档案、健康监测、服务工单、设备状态、报警信息及报表统计；`patient-operations.html` 展示患者端生成的本地演示动态。

本项目是前端静态原型，不包含后端、数据库或真实业务接口。演示交互与数据不能用于医疗判断、真实定位、紧急响应或真实支付。

## 新增页面与交互

- `patient-geofence.html`：围栏开关、模拟位置范围、家庭动态、紧急联系人及 SOS 确认。
- `patient-fall.html`：跌倒守护设备模拟状态、安全确认、视频通话提示、SOS 确认和联系人。
- `patient-advisor.html`：本地预设聊天回复、健康趋势和可保存的用药提醒。
- `patient-market.html`：服务展示与联系申请；申请保存为患者端工单，并记入管理端动态。
- `patient-operations.html`：读取同一浏览器 localStorage 中的患者演示事件，可刷新或清空。

## 页面导航

### 患者 / 家属端

- `login.html`：登录页面与角色选择（仅页面跳转演示）
- `patient.html`：患者首页与常用服务入口
- `patient-health.html`：健康档案与趋势
- `patient-service.html`：服务预约与演示工单
- `patient-geofence.html`、`patient-fall.html`、`patient-advisor.html`、`patient-market.html`：新增独立患者体验

### 机构管理端

- `index.html`：管理端运营总览
- `elderly.html`：老人档案
- `health.html`：健康监测
- `service.html`：服务工单
- `equipment.html`：设备管理
- `alarm.html`：报警中心
- `report.html`：报表统计
- `patient-operations.html`：患者端演示动态入口

## 环境与运行

现代浏览器即可运行，无需 API 密钥、数据库或后端。使用 `python3 -m http.server 8000`，或运行 `npm install && npm run dev`，然后访问 `http://localhost:8000/login.html`。格式检查：`npm run format:check`。

患者演示申请、提醒、联系人和动态存储在当前浏览器的 `localStorage` 中，不会同步到其他浏览器或设备。

## 安全与数据说明

所有健康数据、人员信息、定位状态、设备状态和服务数据均为模拟内容。SOS 仅有确认交互，不会拨打急救电话或通知真实联系人；视频通话不会建立连接；AI顾问使用本地预设文本；商城不支持支付或真实预约。遇到紧急情况请联系身边的人并拨打当地急救电话。真实部署前必须接入安全后端、授权、权限管理和隐私保护机制。
