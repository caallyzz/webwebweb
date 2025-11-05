// Simple todo list with drag-and-drop reordering and localStorage persistence
(function(){
  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const listEl = document.getElementById('todo-list');
  const countEl = document.getElementById('count');
  const clearCompletedBtn = document.getElementById('clear-completed');
  const clearAllBtn = document.getElementById('clear-all');

  let tasks = load();
  let dragSrcEl = null;

  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}

  function save(){
    localStorage.setItem('todo.tasks.v1', JSON.stringify(tasks));
  }
  function load(){
    try{const raw=localStorage.getItem('todo.tasks.v1'); return raw?JSON.parse(raw):[]}catch(e){return[]}
  }

  function render(){
    listEl.innerHTML = '';
    tasks.forEach(task => {
      const li = document.createElement('li');
      li.className = 'todo-item';
      li.setAttribute('draggable','true');
      li.dataset.id = task.id;

      const handle = document.createElement('span');
      handle.className = 'drag-handle';
      handle.title = 'Seret untuk memindahkan';
      handle.textContent = '☰';

      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = !!task.done;
      chk.addEventListener('change', ()=>{
        task.done = chk.checked;
        save();
        updateCount();
        render();
      });

      const txt = document.createElement('div');
      txt.className = 'text' + (task.done? ' completed':'');
      txt.textContent = task.text;

      const removeBtn = document.createElement('button');
      removeBtn.textContent = '✕';
      removeBtn.title = 'Hapus tugas';
      removeBtn.style.background='transparent';removeBtn.style.border='none';removeBtn.style.color='var(--muted)';removeBtn.style.cursor='pointer';
      removeBtn.addEventListener('click', ()=>{
        tasks = tasks.filter(t=>t.id!==task.id);
        save();render();
      });

      li.appendChild(handle);
      li.appendChild(chk);
      li.appendChild(txt);
      li.appendChild(removeBtn);

      // Drag events
      li.addEventListener('dragstart', (e)=>{
        dragSrcEl = li;
        e.dataTransfer.effectAllowed = 'move';
        try{ e.dataTransfer.setData('text/plain', task.id);}catch(err){}
        li.style.opacity = '0.6';
      });
      li.addEventListener('dragend', ()=>{ li.style.opacity=''; document.querySelectorAll('.todo-item').forEach(i=>i.classList.remove('drag-over'));});

      li.addEventListener('dragover', (e)=>{
        e.preventDefault(); // allow drop
        e.dataTransfer.dropEffect = 'move';
        if(li !== dragSrcEl){ li.classList.add('drag-over'); }
      });
  li.addEventListener('dragleave', ()=>{ li.classList.remove('drag-over'); });

  li.addEventListener('drop', (e)=>{
        e.preventDefault();
        li.classList.remove('drag-over');
        const draggedId = dragSrcEl && dragSrcEl.dataset.id;
        const targetId = li.dataset.id;
        if(!draggedId || draggedId === targetId) return;
        // reorder tasks: move dragged task to position of target (insert before target)
        const dragIndex = tasks.findIndex(t=>t.id===draggedId);
        const targetIndex = tasks.findIndex(t=>t.id===targetId);
        if(dragIndex<0 || targetIndex<0) return;
        const [moved] = tasks.splice(dragIndex,1);
        tasks.splice(targetIndex,0,moved);
        save(); render();
      });

      listEl.appendChild(li);
    });
    updateCount();
  }

  function updateCount(){
    const total = tasks.length;
    const remaining = tasks.filter(t=>!t.done).length;
    countEl.textContent = remaining + ' / ' + total + ' belum selesai';
  }

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const v = input.value.trim();
    if(!v) return; // ignore empty
    tasks.push({id:uid(),text:v,done:false});
    input.value=''; save(); render();
  });

  clearCompletedBtn.addEventListener('click', ()=>{
    tasks = tasks.filter(t=>!t.done);
    save(); render();
  });
  clearAllBtn.addEventListener('click', ()=>{
    if(!confirm('Kosongkan semua tugas?')) return;
    tasks = []; save(); render();
  });

  // initial render
  render();
})();
