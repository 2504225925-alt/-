(function () {
  const EVENTS_KEY = 'smart-eldercare-patient-events';
  const CONTACTS_KEY = 'smart-eldercare-emergency-contacts';

  function read(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
  }
  function logEvent(type, title, detail) {
    const events = read(EVENTS_KEY, []);
    events.unshift({ id: `EV-${Date.now()}`, type, title, detail, patient: '王阿姨', status: '待查看', createdAt: new Date().toISOString() });
    write(EVENTS_KEY, events.slice(0, 100));
  }
  function toast(message) {
    let node = document.querySelector('.feature-toast');
    if (!node) {
      node = document.createElement('div'); node.className = 'feature-toast'; node.setAttribute('role', 'status'); document.body.append(node);
    }
    node.textContent = message; node.classList.add('visible');
    clearTimeout(toast.timer); toast.timer = setTimeout(() => node.classList.remove('visible'), 2600);
  }
  const page = document.body.dataset.featurePage;
  const contacts = read(CONTACTS_KEY, [
    { name: '王小明（儿子）', phone: '138****2688', relation: '家属' },
    { name: '社区服务中心', phone: '400-800-1234', relation: '照护团队' },
  ]);
  document.querySelectorAll('[data-show-contacts]').forEach((target) => {
    target.innerHTML = '';
    contacts.forEach((contact) => {
      const row = document.createElement('div'); row.className = 'contact-row';
      const info = document.createElement('span'); info.innerHTML = `<strong></strong><small></small>`;
      info.querySelector('strong').textContent = contact.name; info.querySelector('small').textContent = `${contact.relation} · ${contact.phone}`;
      const call = document.createElement('a'); call.className = 'button button-outline'; call.href = `tel:${contact.phone.replaceAll('*', '')}`; call.textContent = '拨打';
      row.append(info, call); target.append(row);
    });
  });

  document.querySelectorAll('[data-sos]').forEach((button) => button.addEventListener('click', () => {
    if (!window.confirm('确认发出 SOS 求助提醒？此演示不会拨打急救电话或通知真实联系人。')) return;
    logEvent('sos', '患者发起 SOS 求助', '患者已在页面确认 SOS，请通过真实电话联系家属或当地急救服务。');
    toast('SOS 演示事件已记入管理端动态；真实紧急情况请立即拨打当地急救电话。');
  }));
  document.querySelectorAll('[data-fall-check]').forEach((button) => button.addEventListener('click', () => {
    logEvent('fall-check', '跌倒守护状态确认', '患者主动确认当前安全，设备告警仍需管理端核实。');
    toast('已记录安全确认（演示），不代表设备已检测或告警。');
  }));
  document.querySelectorAll('[data-fence-toggle]').forEach((input) => {
    input.checked = read('smart-eldercare-fence-enabled', true);
    input.addEventListener('change', () => {
      write('smart-eldercare-fence-enabled', input.checked);
      logEvent('geofence', input.checked ? '电子围栏已开启' : '电子围栏已暂停', input.checked ? '围栏范围：家与社区活动区（演示）' : '患者在演示页面暂停了围栏提醒');
      toast(input.checked ? '电子围栏演示已开启' : '电子围栏演示已暂停');
    });
  });
  document.querySelectorAll('[data-call-prompt]').forEach((button) => button.addEventListener('click', () => {
    logEvent('video-call', '患者请求视频关怀', '请家属通过日常使用的视频通话应用联系患者。');
    toast('已记录视频关怀提示。此原型不建立真实视频连接，请使用常用通话应用联系家属。');
  }));

  const chat = document.querySelector('#advisor-form');
  chat?.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = chat.querySelector('input[name="question"]');
    const question = input.value.trim(); if (!question) return;
    const list = document.querySelector('#chat-messages');
    const user = document.createElement('div'); user.className = 'chat-bubble user'; user.textContent = question; list.append(user);
    const reply = document.createElement('div'); reply.className = 'chat-bubble assistant';
    reply.textContent = /药|服用|漏服/.test(question)
      ? '用药请以医生或药师的处方和说明为准，不要自行增减或停药。若不确定，请联系您的医护人员或家属。'
      : /胸痛|呼吸困难|昏厥|严重|急/.test(question)
        ? '如果您现在有严重不适，请立即联系身边的人并拨打当地急救电话。本演示顾问不能进行诊断或紧急响应。'
        : '我可以陪您梳理日常健康问题。请记录症状、持续时间和相关测量数据，并向医护人员咨询；本演示回复不构成诊断或治疗建议。';
    list.append(reply); input.value = ''; list.scrollTop = list.scrollHeight;
  });

  document.querySelectorAll('[data-buy-service]').forEach((button) => button.addEventListener('click', () => {
    const service = button.dataset.buyService;
    const requests = read('smart-eldercare-patient-requests', []);
    const order = { id: `PT-${Date.now()}`, service, date: new Date().toISOString().slice(0, 10), time: '待联系确认', note: '来自患者端服务商城的演示申请', createdAt: new Date().toISOString(), status: '待跟进' };
    requests.unshift(order); write('smart-eldercare-patient-requests', requests.slice(0, 50));
    logEvent('market-order', '服务商城申请', `${service} · ${order.id}`);
    toast('申请已提交，将在管理端动态和服务工单中显示（演示）。');
  }));
  document.querySelectorAll('[data-feature-event]').forEach((button) => button.addEventListener('click', () => {
    logEvent('family', '家庭关怀动态', button.dataset.featureEvent); toast('已记下这条家庭动态（演示）。');
  }));

  if (page === 'operations') {
    const list = document.querySelector('#operations-events');
    const events = read(EVENTS_KEY, []);
    const empty = document.querySelector('#operations-empty');
    empty.hidden = events.length > 0;
    events.forEach((event) => {
      const card = document.createElement('article'); card.className = 'content-card event-card';
      const heading = document.createElement('div'); heading.className = 'event-heading';
      const title = document.createElement('strong'); title.textContent = event.title;
      const status = document.createElement('span'); status.className = 'pill pill-orange'; status.textContent = event.status;
      heading.append(title, status);
      const detail = document.createElement('p'); detail.textContent = `${event.patient} · ${event.detail}`;
      const meta = document.createElement('small'); meta.textContent = `${event.id} · ${new Date(event.createdAt).toLocaleString('zh-CN')}`;
      card.append(heading, detail, meta); list.append(card);
    });
    document.querySelector('#refresh-events')?.addEventListener('click', () => window.location.reload());
    document.querySelector('#clear-events')?.addEventListener('click', () => {
      if (window.confirm('清除本浏览器中的患者动态演示数据？')) { write(EVENTS_KEY, []); window.location.reload(); }
    });
  }
})();
