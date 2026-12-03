(() => {
  const HEALTH_KEY = 'smart-eldercare-health-records';
  const REQUESTS_KEY = 'smart-eldercare-patient-requests';
  const EVENT_KEY = 'smart-eldercare-patient-events';

  function readList(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function addTextCell(row, value) {
    const cell = document.createElement('td');
    cell.textContent = String(value || '—');
    row.append(cell);
    return cell;
  }

  function addPatientPortalLink() {
    const actions = document.querySelector('.topbar-actions');
    if (!actions || actions.querySelector('[data-patient-portal-link]')) return;
    const link = document.createElement('a');
    link.href = 'patient.html';
    link.className = 'badge neutral';
    link.dataset.patientPortalLink = 'true';
    link.textContent = '患者服务端';
    link.style.cssText = 'display:inline-flex;align-items:center;margin-right:10px;text-decoration:none';
    actions.prepend(link);
  }

  function renderHealthSubmissions() {
    if (!document.querySelector('.main-content')) return;
    const records = readList(HEALTH_KEY);
    const panel = document.createElement('section');
    panel.className = 'panel-card table-panel patient-submissions-panel';
    panel.style.marginTop = '20px';
    const heading = document.createElement('div');
    heading.className = 'panel-head';
    const title = document.createElement('h3');
    title.textContent = '患者提交的健康记录';
    const badge = document.createElement('span');
    badge.className = 'chip chip-orange';
    badge.textContent = `${records.length} 条 · 待核验`;
    heading.append(title, badge);
    panel.append(heading);

    const note = document.createElement('p');
    note.className = 'muted-copy';
    note.style.cssText = 'padding:0 20px;line-height:1.6';
    note.textContent = '以下是本浏览器 localStorage 中患者端提交的演示记录。来源由用户填写，未完成真实性核验；不会自动生成诊断或告警。';
    panel.append(note);

    const wrap = document.createElement('div');
    wrap.className = 'table-scroll';
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    ['记录编号', '测量时间', '指标', '结果', '来源', '核验状态'].forEach((label) => {
      const th = document.createElement('th');
      th.textContent = label;
      headerRow.append(th);
    });
    thead.append(headerRow);
    const tbody = document.createElement('tbody');

    if (!records.length) {
      const row = document.createElement('tr');
      const empty = document.createElement('td');
      empty.colSpan = 6;
      empty.textContent = '暂无患者端上传记录；患者新增后会在同一浏览器的健康监测页显示。';
      row.append(empty);
      tbody.append(row);
    } else {
      records.forEach((record) => {
        const row = document.createElement('tr');
        addTextCell(row, record.id);
        const measuredAt = record.measuredAt ? new Date(record.measuredAt).toLocaleString('zh-CN') : '—';
        addTextCell(row, measuredAt);
        addTextCell(row, record.type);
        addTextCell(row, `${record.value || ''} ${record.unit || ''}`.trim());
        addTextCell(row, `${record.sourceType || '未填写'} / ${record.sourceName || '未填写'}${record.evidenceName ? ` · 附图片：${record.evidenceName}` : ''}`);
        const statusCell = document.createElement('td');
        const status = document.createElement('span');
        status.className = 'status pending';
        status.textContent = record.dataStatus || '用户提交，尚未核验';
        statusCell.append(status);
        row.append(statusCell);
        tbody.append(row);
      });
    }
    table.append(thead, tbody);
    wrap.append(table);
    panel.append(wrap);
    document.querySelector('.main-content')?.append(panel);
  }

  function renderPatientRequests() {
    const table = document.querySelector('.table-panel table');
    const tbody = table?.querySelector('tbody');
    if (!tbody) return;
    const headers = [...(table.querySelectorAll('thead th'))].map((th) => th.textContent.trim());
    if (!headers.includes('工单编号') || !headers.includes('负责人')) return;

    readList(REQUESTS_KEY).slice().reverse().forEach((request) => {
      if (!request?.id || tbody.querySelector(`[data-patient-request-id="${CSS.escape(request.id)}"]`)) return;
      const row = document.createElement('tr');
      row.dataset.patientRequestId = request.id;
      [request.id, '王阿姨（患者端）', request.service || '患者服务申请', '待分配', request.status || '待跟进', `${request.date || ''} ${request.time || ''}`.trim()].forEach((value, index) => {
        const cell = document.createElement('td');
        if (index === 4) {
          const status = document.createElement('span');
          status.className = 'status pending';
          status.textContent = String(value);
          cell.append(status);
        } else {
          cell.textContent = String(value || '—');
        }
        row.append(cell);
      });
      tbody.prepend(row);
    });
  }

  function renderPatientEventSummary() {
    const events = readList(EVENT_KEY);
    const actions = document.querySelector('.topbar-actions');
    if (!actions || document.querySelector('[data-patient-event-summary]')) return;
    const link = document.createElement('a');
    link.href = 'patient-operations.html';
    link.className = 'badge neutral';
    link.dataset.patientEventSummary = 'true';
    link.textContent = `患者动态 ${events.length}`;
    link.style.cssText = 'display:inline-flex;align-items:center;margin-right:10px;text-decoration:none';
    actions.prepend(link);
  }

  document.addEventListener('DOMContentLoaded', () => {
    addPatientPortalLink();
    renderHealthSubmissions();
    renderPatientRequests();
    renderPatientEventSummary();
  });
})();
