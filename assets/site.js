'use strict';
(() => {
  const $ = query => document.querySelector(query);
  const $$ = query => [...document.querySelectorAll(query)];
  const icons = {
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    out:'<path d="M6 18 18 6M7 6h11v11"/>',
    close:'<path d="m6 6 12 12m0-12L6 18"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
    list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5" stroke-width="2.25"/>',
    bookmark:'<path d="M5.5 4.5A1.5 1.5 0 0 1 7 3h10a1.5 1.5 0 0 1 1.5 1.5V21L12 16.5 5.5 21Z"/>',
    code:'<path d="m6 7-5 5 5 5m12-10 5 5-5 5M14.5 4l-5 16"/>',
    copy:'<rect x="8.5" y="8.5" width="12.5" height="12.5" rx="2"/><path d="M15 5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v9.5A1.5 1.5 0 0 0 4 15h1"/>',
    link:'<path d="m10 14 4-4m-6 1-3 3a4.24 4.24 0 1 0 6 6l3-3m-4-10 3-3a4.24 4.24 0 1 1 6 6l-3 3"/>',
    file:'<path d="M5 3h9l5 5v13H5Zm9 0v5h5M8 13h8m-8 4h5"/>'
  };
  const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  $$('[data-icon]').forEach(el => el.outerHTML=icon(el.dataset.icon));

  const categories={general:'通用建模',thermal:'传热冷却',rotor:'叶轮机械'};
  const items=[
    {id:'flange',category:'general',title:'参数化法兰盘',size:'2.7',
      description:'按分布圆均布螺栓孔，一次生成中心通孔、凸台和沉孔。',
      detail:'生成带凸台的法兰盘实体。可修改孔数、分布圆直径和首孔角度，程序会检查沉孔与外缘、凸台及相邻孔是否干涉。',
      terms:'孔阵列 圆周 阵列 连接件 法兰盘 flanges 螺孔',
      values:[['盘体外径','160 mm'],['盘厚','14 mm'],['中心孔直径','54 mm'],['分布圆直径','124 mm'],['均布通孔','8 × Ø14 mm'],['沉孔直径与深度','Ø21 × 4 mm']],
      note:'示例尺寸用于几何建模练习，不对应特定法兰标准。',result:'1 个实体'},
    {id:'pin_fins',category:'thermal',title:'错列针肋阵列',size:'2.5',
      description:'设置针肋直径、高度与横纵节距，生成带错列圆柱针肋的底板。',
      detail:'相邻两排横向错开半个节距，默认按 8 根和 7 根交替排列。程序检查排布边界与肋间距，再将针肋和底板合并。',
      terms:'换热 散热器 冷却 通道 肋片 扰流柱 pin fin pinfin 交错 排列',
      values:[['底板尺寸','80 × 56 × 5 mm'],['针肋直径','4.4 mm'],['针肋高度','15 mm'],['横纵节距','9 × 9 mm'],['排数','6 排'],['针肋总数','45 根']],
      note:'针肋高度从底板上表面起算。较大的阵列需要更长的布尔运算时间。',result:'1 个实体'},
    {id:'impeller',category:'rotor',title:'简化离心叶轮',size:'3.2',
      description:'用样条曲线构造等高弯叶片，绕轴复制并生成带轴孔的轮盘。',
      detail:'先建立轮盘与轮毂，再由两条样条曲线构造单片叶型并拉伸。叶片都由同一实体旋转复制得到，便于后续分别编辑。',
      terms:'风机 泵 径流 旋转 阵列 曲线 轮毂 叶片 impeller blade rotor',
      values:[['轮盘外径','160 mm'],['轴孔直径','20 mm'],['叶片数','12 片'],['内外半径','22 / 78 mm'],['叶片高度','23 mm'],['周向偏转角','54°']],
      note:'轮盘和 12 片叶片为独立实体。此例用于演示几何构造，不用于实际叶轮气动设计。',result:'13 个实体'}
  ];
  const roadmap=[
    ['general','阶梯轴参数化建模'],['thermal','气膜孔阵列布置'],['rotor','叶型截面曲线导入'],
    ['general','实体体积与表面积统计'],['thermal','矩形通道斜肋布置'],['rotor','多截面叶片放样']
  ];
  const vault={
    read(key,alt){try{return JSON.parse(localStorage.getItem('sc-library:'+key) || 'null')??alt}catch(e){return alt}},
    store(key,value){try{localStorage.setItem('sc-library:'+key,JSON.stringify(value));return true}catch(e){return false}}
  };
  const init=vault.read('saved',[]);
  const saved=new Set(items.filter(it=>Array.isArray(init)&&init.includes(it.id)).map(it=>it.id));
  const query=$('#query'), modal=$('#modal'), cards=$('#cards');
  const liveURL='https://wuhe1564920376.github.io/spaceclaim-scripts/';
  const state={filter:'all', mode:vault.read('view','grid')==='list'?'list':'grid', onlySaved:false};
  const scripts=new Map();
  const byId=id=>items.find(it=>it.id===id);
  const normalize=t=>t.toLowerCase().replace(/[ _.-]/g,'');
  const homeHref=()=>location.protocol==='file:'?liveURL:location.href.split('#')[0];
  const srcFor=item=>'scripts/'+item.id+'.py';
  const asset=key=>window.SC_LOCAL?.[key] || key;
  const art=it=>`<img src="${asset('assets/'+it.id+'.webp')}" alt="${it.title}默认参数模型渲染图">`;
  const meta=it=>`<div class="card-meta"><span>${icon('file')}Python</span><span>2025 R1</span><span>${it.size} KB</span></div>`;
  const saveButton=it=>`<button class="bookmark" data-save="${it.id}" aria-pressed="${saved.has(it.id)}" title="${saved.has(it.id)?'取消收藏':'收藏脚本'}" aria-label="收藏${it.title}">${icon('bookmark')}</button>`;
  const download=(it,label='下载脚本')=>`<a class="btn solid download" href="${asset(srcFor(it))}" download="${it.id}.py" aria-label="下载${it.title} .py 文件">${icon('download')}${label}</a>`;
  const card=it=>`<article class="card">
    <button class="art ${it.category}" data-open="${it.id}" aria-label="查看${it.title}">${art(it)}</button>
    <span class="type ${it.category}">${categories[it.category]}</span>${saveButton(it)}
    <div class="card-info">
      <h2><button class="card-title" data-open="${it.id}">${it.title}</button></h2>
      <p>${it.description}</p>${meta(it)}
    </div>
    <div class="card-ops"><button class="btn line" data-open="${it.id}">${icon('code')}查看源码</button>${download(it)}</div>
  </article>`;
  function refresh(){
    const words=query.value.toLowerCase().trim().split(/\s+/).map(normalize);
    const match=(cat,text)=>(state.filter==='all'||state.filter===cat)&&words.every(w=>normalize(text+' '+categories[cat]).includes(w));
    const hits=items.filter(i=>(!state.onlySaved||saved.has(i.id))&&match(i.category,[i.id+'.py',i.title,i.description,i.terms,'python SpaceClaim V251 2025 R1'].join(' ')));
    const pending=roadmap.filter(([cat,title])=>!state.onlySaved&&match(cat,title));
    cards.classList.toggle('list',state.mode==='list');
    cards.innerHTML=hits.map(card).join('');
    $('#later').hidden=!pending.length;
    $('#planned').innerHTML=pending.map(([,title])=>`<li>${title}</li>`).join('');
    $('#count').textContent=state.onlySaved?'已收藏 '+hits.length+' 个':'共 '+hits.length+' 个脚本';
    $('#savedNum').textContent=saved.size || '';
    $('#clear').hidden=!query.value;
    $('.search kbd').hidden=!!query.value;
    $('#empty').hidden=hits.length>0;
    const none=state.onlySaved&&!saved.size;
    $('#empty-title').textContent=none?'还没有收藏脚本':pending.length?'匹配的脚本尚未发布':'没有找到匹配的脚本';
    $('#empty-note').textContent=none?'点模型右上角的书签，即可保存在这个浏览器里。':pending.length?'可在下方查看待补充的脚本名称。':'试试其他关键词或分类。';
    $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===state.mode));
    $$('[data-filter]').forEach(b=>{
      const selected=state.filter===b.dataset.filter;
      b.classList.toggle('chosen',selected);b.setAttribute('aria-pressed',selected);
    });
    for(const id of ['library','saved']){
      const on=state.onlySaved===(id==='saved');
      $('#'+id).setAttribute('aria-pressed',on);
      $('#'+id).classList.toggle('active',on);
    }
  }
  function scope(onlySaved=false){
    state.onlySaved=onlySaved;
    state.filter='all';query.value='';refresh();
    window.scrollTo({top:0,behavior:'auto'});
  }
  let noticeTimer;
  function notify(s){
    clearTimeout(noticeTimer);
    const box=(modal.open&&modal.querySelector('.dialog-note'))||$('#notice');
    box.textContent=s; box.hidden=false;
    noticeTimer=setTimeout(()=>{box.hidden=true},2300);
  }
  async function copyText(value,success){
    try{
      await navigator.clipboard.writeText(value);
      notify(success);
    }catch(e){
      const temp=document.createElement('textarea');
      temp.value=value;temp.style='position:fixed;top:0;left:0;opacity:0';
      (modal.open?modal:document.body).appendChild(temp);temp.select();
      let ok=false;try{ok=document.execCommand('copy')}catch(_){}
      temp.remove();
      if(ok)notify(success);
      else if(value.startsWith('https://'))window.prompt('复制脚本链接',value);
      else notify('浏览器未允许自动复制，请选中源码复制。');
    }
  }
  const heading=t=>`<div class="m-top"><h2 id="dialog-title">${t}</h2><button data-close class="icon-button" aria-label="关闭">${icon('close')}</button></div>`;
  const highlight=text=>{
    const node=document.createDocumentFragment();
    const re=/(#[^\n]*$|"(?:[^"\\]|\\.)*"|\b(?:def|for|import|from|return|if|in|or|and|not|False|True|raise|else)\b)/gm;
    for(const s of text.split(re)){
      if(!s) continue;
      if(s.startsWith('#')||s.startsWith('"')||/^[A-Za-z]+$/.test(s)){
        const span=document.createElement('span');
        span.className=s.startsWith('#')?'comment':s.startsWith('"')?'str':'kw';
        span.textContent=s;node.appendChild(span);
      }else node.appendChild(document.createTextNode(s));
    }
    return node;
  };
  async function showItem(item){
    const source=srcFor(item);
    modal.className='';
    modal.innerHTML=heading(item.title)+`
    <div class="dialog-body">
      <div class="summary">
        <div class="art ${item.category}">${art(item)}</div>
        <div><p>${item.detail}</p>${meta(item)}
          <button class="text-link" data-guide>如何在 SpaceClaim 中运行？</button>
        </div>
      </div>
      <div class="panel-head"><h3>默认参数</h3><span class="right-tools">生成 ${item.result}</span></div>
      <dl class="params">${item.values.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <p class="caution">请在空白设计中运行。${item.note}</p>
      <div class="code-head"><span>${item.id}.py</span><button id="copy-script" disabled>${icon('copy')}复制源码</button></div>
      <pre tabindex="0" aria-label="Python 源代码"><code id="source-code">正在读取源码…</code></pre>
    </div>
    <div class="m-actions"><button class="btn line" id="share" aria-label="复制分享链接">${icon('link')}分享链接</button>
      <button class="btn line" data-save="${item.id}" aria-label="收藏脚本" aria-pressed="${saved.has(item.id)}">${icon('bookmark')}<span class="tool-label">${saved.has(item.id)?'已收藏':'收藏'}</span></button>
      ${download(item,'下载 .py')}<div hidden class="dialog-note" role="status"></div>
    </div>`;
    displayDialog();
    $('#share').onclick=()=>copyText(homeHref()+'#script/'+item.id,'已复制脚本链接');
    const code=$('#source-code'), button=$('#copy-script');
    try{
      if(!scripts.has(item.id)){
        const r=await fetch(asset(source));
        if(!r.ok)throw Error('unavailable');
        const data=await r.text();
        if(!data.startsWith('# Python Script'))throw Error('unexpected');
        scripts.set(item.id,data);
      }
      const data=scripts.get(item.id);
      code.replaceChildren(highlight(data));
      button.disabled=false;
      button.onclick=()=>copyText(data,'源码已复制');
    } catch(e) {
      code.textContent='源码暂时无法显示。请直接下载 .py 文件，使用文本编辑器查看。';
    }
  }
  function showHelp(){
    modal.className='guide-dialog';
    modal.innerHTML=heading('使用指南')+`<div class="guide">
      <section><h3>1. 下载并检查参数</h3>
        <p>在脚本卡片上选择“查看源码”，核对尺寸和生成对象，再点“下载脚本”。打包下载的 ZIP 包含全部 3 个已发布脚本，请先解压。</p></section>
      <section><h3>2. 在空白设计中运行</h3>
        <p>打开 SpaceClaim 2025 R1，先新建空白设计，再从“文件”菜单选择“打开”，选择下载的 <code>.py</code> 文件。在脚本编辑器中点击“运行”。</p>
        <p>如需调整形状，修改文件开头的参数。长度单位为毫米，角度单位为度。再次运行时请另建空白设计。</p></section>
      <section><h3>3. 核对模型并保存</h3>
        <p>在结构树中查看生成的实体，检查尺寸后另存设计。脚本不会自动清空已有模型，也不会自动保存设计文件。</p></section>
      <section><h3>版本与适用范围</h3><p>三个脚本均已在 SpaceClaim 2025 R1（API V251）中按默认参数运行。其他版本未验证。预览图由默认参数模型渲染，材质与光照仅用于展示。</p>
        <p>收藏保存在当前浏览器。分享链接会打开对应脚本的详情。</p>
        <a class="text-link" href="https://ansyshelp.ansys.com/public/Views/Secured/corp/v251/en/spaceclaim/Discovery/user_manual/scripting.html" rel="noopener" target="_blank">Ansys 脚本使用说明 ${icon('out')}</a></section>
    </div>`;
    displayDialog();
  }
  function displayDialog(){
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    modal.querySelector('[data-close]').focus({preventScroll:true});
  }
  function route(){
    const page=location.hash.slice(1);
    const item=page.startsWith('script/')?byId(page.slice(7)):null;
    if(item)showItem(item);
    else if(page==='guide')showHelp();
    else{
      if(modal.open)modal.close();
      if(page==='home')scope();
    }
  }
  function openPage(page){
    if(!modal.open)history.pushState({scView:true},'','#'+page);
    else history.replaceState(history.state,'','#'+page);
    route();
  }
  function dismiss(){
    const via=history.state?.scView;
    modal.close();
    if(via)history.back();
    else history.replaceState(null,'',location.href.split('#')[0]);
    document.title='SpaceClaim 脚本库 · SC Scripts';
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-close'))dismiss();
    if(b.hasAttribute('data-guide'))openPage('guide');
    if(b.dataset.open)openPage('script/'+b.dataset.open);
    if(b.dataset.filter){state.filter=b.dataset.filter; refresh()}
    if(b.dataset.mode){state.mode=b.dataset.mode;vault.store('view',state.mode);refresh()}
    if(b.dataset.save){
      const key=b.dataset.save;
      if(saved.has(key))saved.delete(key);else saved.add(key);
      const stored=vault.store('saved',[...saved]);
      refresh();
      if(modal.open){
        b.setAttribute('aria-pressed',saved.has(key));
        b.querySelector('span').textContent=saved.has(key)?'已收藏':'收藏';
      } else {
        const newTarget=cards.querySelector('[data-save="'+key+'"]');
        if(newTarget)newTarget.focus({preventScroll:true});
      }
      notify((saved.has(key)?'已加入我的收藏':'已取消收藏')+(stored?'':'（仅本页有效）'));
    }
  });
  $('.brand').onclick=e=>{e.preventDefault(); scope()};
  $('#reset').onclick=$('#library').onclick=()=>scope();
  $('#saved').onclick=()=>scope(true);
  $('#help').onclick=()=>openPage('guide');
  $('#clear').onclick=()=>{query.value='';query.focus();refresh()};
  query.oninput=refresh;
  modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
  });
  document.addEventListener('keydown',e=>{
    if(!modal.open && e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && e.target!==query){
      e.preventDefault();query.focus();
    }
    if(!modal.open && e.key==='Escape' && e.target===query){query.value='';refresh();query.blur()}
  });
  window.addEventListener('hashchange',route);
  refresh();route();
})();
