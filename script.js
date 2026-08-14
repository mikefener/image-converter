const fileInput = document.getElementById('file-input');
const dropZone = document.getElementById('drop-zone');
const convertBtn = document.getElementById('convert-btn');
const downloadLink = document.getElementById('download-link');
const info = document.getElementById('info');
const previewContainer = document.getElementById('preview-container');
const targetSelect = document.getElementById('target-select');
const progress = document.getElementById('progress');
const progressBar = document.getElementById('progress-bar');

let files = [];
let activeDownloads = [];

function bytesToSize(bytes){
  if (bytes === 0) return '0 B';
  const k = 1024; const sizes = ['B','KB','MB','GB'];
  const i = Math.floor(Math.log(bytes)/Math.log(k));
  return parseFloat((bytes / Math.pow(k,i)).toFixed(2)) + ' ' + sizes[i];
}

function setInfo(text){ info.textContent = text }

function clearOutput(){
  activeDownloads.forEach(u=>URL.revokeObjectURL(u));
  activeDownloads = [];
  downloadLink.style.display='none';
  previewContainer.innerHTML = '';
}

function isHeicFile(file){
  if(!file) return false;
  const name = file.name || '';
  return file.type === 'image/heic' || name.toLowerCase().endsWith('.heic') || name.toLowerCase().endsWith('.heif');
}

async function convertFileToJpeg(file){
  clearOutput();
  setInfo('Converting...');
  try{
    if (isHeicFile(file) && window.heic2any){
      const blob = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
      return blob;
    }

    // Fallback: other images via canvas
    const dataURL = await fileToDataURL(file);
    const img = await loadImage(dataURL);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img,0,0);
    const blob = await new Promise(res=>canvas.toBlob(res,'image/jpeg',0.92));
    return blob;
  }catch(err){
    console.error(err);
    throw err;
  }
}

function fileToDataURL(file){
  return new Promise((resolve,reject)=>{
    const fr = new FileReader();
    fr.onload = ()=>resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });
}

function loadImage(src){
  return new Promise((resolve,reject)=>{
    const img = new Image();
    img.onload = ()=>resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

fileInput.addEventListener('change', (e)=>{
  files = Array.from(e.target.files || []);
  if(files.length === 0) return;
  setInfo(`${files.length} file(s) selected`);
  convertBtn.disabled = false;
  clearOutput();
  files.forEach(f => showFileItem(f));
});

// drag/drop
['dragenter','dragover'].forEach(ev=>{
  dropZone.addEventListener(ev, e=>{ e.preventDefault(); dropZone.classList.add('drag'); });
});
['dragleave','drop'].forEach(ev=>{
  dropZone.addEventListener(ev, e=>{ e.preventDefault(); dropZone.classList.remove('drag'); });
});

dropZone.addEventListener('drop', e=>{
  const list = Array.from(e.dataTransfer.files || []);
  if(list.length === 0) return;
  files = list;
  setInfo(`${files.length} file(s) ready`);
  convertBtn.disabled = false;
  clearOutput();
  files.forEach(f => showFileItem(f));
});

convertBtn.addEventListener('click', async ()=>{
  if(files.length === 0) return;
  convertBtn.disabled = true;
  setInfo('Converting...');
  progress.style.display = 'block';
  let completed = 0;
  try{
    const target = (targetSelect && targetSelect.value) || document.body.dataset.defaultTarget || 'jpg';
    for(const f of files){
      try{
        const outBlob = await convertFileToTarget(f, target);
        const url = URL.createObjectURL(outBlob);
        activeDownloads.push(url);
        addDownloadForFile(f, url, outBlob.size, target);
      }catch(e){
        console.error('file failed', f.name, e);
        addErrorForFile(f);
      }
      completed++;
      const pct = Math.round((completed / files.length) * 100);
      progressBar.style.width = pct + '%';
      setInfo(`Converting ${completed} of ${files.length}`);
    }
    setInfo(`Done — ${files.length} file(s) processed.`);
  }catch(err){
    console.error(err);
    setInfo('Conversion failed. See console for details.');
  }finally{
    convertBtn.disabled = false;
    progress.style.display = 'none';
    progressBar.style.width = '0%';
  }
});

async function convertFileToTarget(file, target){
  if(target === 'jpg') return convertFileToJpeg(file);
  // handle png/webp via canvas or heic2any
  if(isHeicFile(file) && window.heic2any){
    const mime = target === 'png' ? 'image/png' : 'image/webp';
    const blob = await heic2any({ blob: file, toType: mime, quality: 0.92 });
    return blob;
  }
  // fallback for other images via canvas
  const dataURL = await fileToDataURL(file);
  const img = await loadImage(dataURL);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img,0,0);
  const mime = target === 'png' ? 'image/png' : (target === 'webp' ? 'image/webp' : 'image/jpeg');
  const blob = await new Promise(res=>canvas.toBlob(res,mime,0.92));
  return blob;
}

function addDownloadForFile(file, url, size, target){
  const item = document.createElement('div');
  item.className = 'file-item';
  const thumb = document.createElement('img');
  thumb.src = url;
  const name = document.createElement('div');
  name.className = 'file-name';
  name.textContent = `${file.name} → ${target.toUpperCase()} (${bytesToSize(size)})`;
  const actions = document.createElement('div');
  actions.className = 'file-actions';
  const a = document.createElement('a');
  a.href = url; a.download = (file.name||'image').replace(/\.[^.]+$/,'') + '.' + target; a.textContent = 'Download';
  actions.appendChild(a);
  item.appendChild(thumb); item.appendChild(name); item.appendChild(actions);
  previewContainer.appendChild(item);
}

function addErrorForFile(file){
  const item = document.createElement('div');
  item.className = 'file-item';
  const name = document.createElement('div');
  name.className = 'file-name';
  name.textContent = `${file.name} — conversion failed`;
  item.appendChild(name);
  previewContainer.appendChild(item);
}

dropZone.querySelector('.button').addEventListener('click', ()=>fileInput.click());
// helper: click label opens file dialog
dropZone.querySelector('.button').addEventListener('click', ()=>fileInput.click());

// If this page is a landing page, read default target from dataset
document.addEventListener('DOMContentLoaded', ()=>{
  const defaultTarget = document.body.getAttribute('data-default-target') || document.querySelector('main')?.dataset.defaultTarget;
  if(defaultTarget && targetSelect){ targetSelect.value = defaultTarget; }
});

// cleanup on unload
window.addEventListener('beforeunload', ()=>{ if(currentOutputUrl) URL.revokeObjectURL(currentOutputUrl) });
