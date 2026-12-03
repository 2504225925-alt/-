document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'smart-eldercare-patient-requests';
  const REMINDER_KEY = 'smart-eldercare-reminders';
  const HEALTH_RECORDS_KEY = 'smart-eldercare-health-records';

  function readRequests() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function showToast(message) {
    let toast = document.querySelector('.patient-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'patient-toast';
      toast.setAttribute('role', 'status');
      document.body.append(toast);
    }
    toast.textContent = message;
    toast.classList.add('visible');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('visible'), 3000);
  }

  // Add dedicated pages to the patient workspace sidebar without crowding the
  // mobile tab bar or duplicating every destination on the home dashboard.
  const dataNavItem = document.createElement('a');
  dataNavItem.href = 'patient-upload.html';
  dataNavItem.textContent = '健康数据上传';
  document.querySelectorAll('.patient-nav').forEach((nav) => {
    if (!nav.querySelector('a[href="patient-upload.html"]')) {
      const healthLink = nav.querySelector('a[href="patient-health.html"]');
      healthLink?.after(dataNavItem.cloneNode(true));
    }
  });

  const featureLinks = [
    ['patient-geofence.html', '电子围栏'],
    ['patient-fall.html', '跌倒守护'],
    ['patient-advisor.html', 'AI健康顾问'],
    ['patient-market.html', '养老服务商城'],
  ];
  document.querySelectorAll('.patient-nav').forEach((nav) => {
    featureLinks.forEach(([href, label]) => {
      if (!nav.querySelector(`a[href="${href}"]`)) {
        const link = document.createElement('a');
        link.href = href;
        link.textContent = label;
        nav.append(link);
      }
    });
  });

  document.querySelectorAll('[data-reminder]').forEach((checkbox) => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(REMINDER_KEY) || '{}'); } catch { saved = {}; }
    checkbox.checked = Boolean(saved[checkbox.dataset.reminder]);
    checkbox.addEventListener('change', () => {
      try {
        const current = JSON.parse(localStorage.getItem(REMINDER_KEY) || '{}');
        current[checkbox.dataset.reminder] = checkbox.checked;
        localStorage.setItem(REMINDER_KEY, JSON.stringify(current));
      } catch { /* Local storage may be unavailable in private browsing. */ }
      showToast(checkbox.checked ? '已完成今日提醒' : '已更新提醒状态');
    });
  });

  const uploadForm = document.querySelector('#health-record-form');
  const evidenceInput = uploadForm?.querySelector('[name="evidence"]');
  const preview = document.querySelector('#evidence-preview');
  const recordsList = document.querySelector('#health-record-list');
  const exportButton = document.querySelector('#export-health-records');
  let evidenceData = '';

  function readHealthRecords() {
    try {
      const value = JSON.parse(localStorage.getItem(HEALTH_RECORDS_KEY) || '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function renderHealthRecords() {
    if (!recordsList) return;
    recordsList.replaceChildren();
    const records = readHealthRecords();
    const empty = document.querySelector('#health-records-empty');
    if (empty) empty.hidden = records.length > 0;

    records.forEach((record) => {
      const item = document.createElement('article');
      item.className = 'health-source-record';
      const info = document.createElement('div');
      const title = document.createElement('h3');
      title.textContent = `${record.type}: ${record.value} ${record.unit}`.trim();
      const details = document.createElement('p');
      details.textContent = `测量时间：${new Date(record.measuredAt).toLocaleString('zh-CN')}　·　数据来源：${record.sourceType} / ${record.sourceName}`;
      const uploaded = document.createElement('small');
      uploaded.textContent = `记录编号 ${record.id} · 上传于 ${new Date(record.uploadedAt).toLocaleString('zh-CN')}${record.evidenceName ? ` · 凭证：${record.evidenceName}` : ' · 未附图片凭证'}`;
      info.append(title, details, uploaded);
      item.append(info);

      if (record.evidenceData) {
        const image = document.createElement('img');
        image.src = record.evidenceData;
        image.alt = `${record.type}数据来源凭证`;
        image.className = 'health-source-evidence';
        item.append(image);
      }

      if (record.note) {
        const note = document.createElement('p');
        note.className = 'health-source-note';
        note.textContent = `备注：${record.note}`;
        item.append(note);
      }

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'health-source-delete';
      remove.textContent = '删除记录';
      remove.setAttribute('aria-label', `删除${record.type}记录 ${record.id}`);
      remove.addEventListener('click', () => {
        const remaining = readHealthRecords().filter((entry) => entry.id !== record.id);
        try {
          localStorage.setItem(HEALTH_RECORDS_KEY, JSON.stringify(remaining));
          renderHealthRecords();
          showToast('已删除这条本地演示记录');
        } catch {
          showToast('暂时无法更新本地记录');
        }
      });
      item.append(remove);
      recordsList.append(item);
    });
  }

  evidenceInput?.addEventListener('change', async () => {
    evidenceData = '';
    if (preview) preview.replaceChildren();
    const file = evidenceInput.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      evidenceInput.value = '';
      showToast('请选择图片文件作为凭证');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      evidenceInput.value = '';
      showToast('图片不能超过 8 MB');
      return;
    }

    try {
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 1400 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      evidenceData = canvas.toDataURL('image/jpeg', 0.76);
      image.close();
      if (preview) {
        const thumbnail = document.createElement('img');
        thumbnail.src = evidenceData;
        thumbnail.alt = '上传凭证图片预览';
        preview.append(thumbnail);
        const caption = document.createElement('span');
        caption.textContent = `${file.name}（已压缩供本地演示保存）`;
        preview.append(caption);
      }
    } catch {
      evidenceInput.value = '';
      evidenceData = '';
      showToast('无法读取这张图片，请换一张常见格式的图片');
    }
  });

  uploadForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!uploadForm.reportValidity()) return;
    const data = new FormData(uploadForm);
    const record = {
      id: `HR-${Date.now()}`,
      type: String(data.get('type') || ''),
      value: String(data.get('value') || '').trim(),
      unit: String(data.get('unit') || '').trim(),
      measuredAt: String(data.get('measuredAt') || ''),
      sourceType: String(data.get('sourceType') || ''),
      sourceName: String(data.get('sourceName') || '').trim(),
      evidenceName: evidenceInput?.files?.[0]?.name || '',
      evidenceData,
      note: String(data.get('note') || '').trim(),
      uploadedAt: new Date().toISOString(),
      dataStatus: '用户提交，尚未核验',
    };

    try {
      const records = readHealthRecords();
      records.unshift(record);
      localStorage.setItem(HEALTH_RECORDS_KEY, JSON.stringify(records.slice(0, 30)));
    } catch {
      showToast('本地存储空间不足或不可用，请移除图片后重试');
      return;
    }

    uploadForm.reset();
    evidenceData = '';
    if (preview) preview.replaceChildren();
    renderHealthRecords();
    showToast('记录已保存到此浏览器；尚未上传到服务器或核验');
  });

  exportButton?.addEventListener('click', () => {
    const records = readHealthRecords();
    const exportRecords = records.map(({ evidenceData: _image, ...record }) => record);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(exportRecords, null, 2)], { type: 'application/json' }));
    link.download = 'patient-health-records-demo.json';
    link.click();
    URL.revokeObjectURL(link.href);
  });

  renderHealthRecords();

  const form = document.querySelector('#patient-service-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const request = {
      id: `PT-${Date.now()}`,
      service: String(data.get('service') || ''),
      date: String(data.get('date') || ''),
      time: String(data.get('time') || ''),
      phone: String(data.get('phone') || ''),
      note: String(data.get('note') || ''),
      createdAt: new Date().toISOString(),
      status: '待跟进',
    };
    try {
      const requests = readRequests();
      requests.unshift(request);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests.slice(0, 50)));
    } catch {
      showToast('浏览器暂不支持保存，请联系服务中心预约');
      return;
    }
    addPatientOrder(request);
    form.reset();
    showToast('预约申请已提交，服务团队将尽快联系您（演示）');
  });

  function addPatientOrder(request) {
    const list = document.querySelector('#patient-order-list');
    if (!list || list.querySelector(`[data-request-id="${request.id}"]`)) return;
    const card = document.createElement('article');
    card.className = 'order-card';
    card.dataset.requestId = request.id;
    const top = document.createElement('div');
    top.className = 'order-top';
    const title = document.createElement('strong');
    title.textContent = request.service;
    const status = document.createElement('span');
    status.className = 'pill pill-orange';
    status.textContent = '待跟进';
    top.append(title, status);
    const description = document.createElement('p');
    description.textContent = request.note || '申请已提交，服务团队将联系您确认安排。';
    const meta = document.createElement('div');
    meta.className = 'order-meta';
    meta.textContent = `${request.date} · ${request.time} · 申请编号 ${request.id}`;
    card.append(top, description, meta);
    list.prepend(card);
  }

  readRequests().forEach(addPatientOrder);

  document.querySelectorAll('.filter-tab').forEach((button) => {
    button.addEventListener('click', () => {
      button.closest('.filter-tabs')?.querySelectorAll('.filter-tab').forEach((tab) => tab.classList.remove('active'));
      button.classList.add('active');
      const range = button.dataset.range;
      const bars = document.querySelectorAll('.trend-column');
      bars.forEach((bar, index) => {
        bar.style.opacity = range === '7' || index < Math.ceil(Number(range) / 5) ? '1' : '.35';
      });
      showToast(`已切换至近 ${range} 天视图（演示）`);
    });
  });
});
