const api = '/api';
let token = null;

document.getElementById('register').onclick = async () => {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const res = await fetch(api + '/auth/register', {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({username,password})
  });
  const data = await res.json();
  if(data.token){ token = data.token; startApp(); }
  else alert(data.msg || 'Error');
};

document.getElementById('login').onclick = async () => {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const res = await fetch(api + '/auth/login', {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({username,password})
  });
  const data = await res.json();
  if(data.token){ token = data.token; startApp(); }
  else alert(data.msg || 'Error');
};

async function startApp(){
  document.getElementById('auth').style.display='none';
  document.getElementById('app').style.display='block';
  loadFeed();
}

document.getElementById('postBtn').onclick = async () => {
  const content = document.getElementById('content').value;
  const res = await fetch(api + '/posts', {
    method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, body:JSON.stringify({content})
  });
  document.getElementById('content').value='';
  loadFeed();
};

async function loadFeed(){
  const res = await fetch(api + '/posts');
  const posts = await res.json();
  const feed = document.getElementById('feed');
  feed.innerHTML = '';
  posts.forEach(p => {
    const div = document.createElement('div');
    div.className='post';
    div.innerHTML = '<div class="meta">'+(p.author?.username||'unknown')+' • '+new Date(p.createdAt).toLocaleString()+'</div><p>'+ (p.content||'') +'</p>'
      +'<button onclick="likePost(\''+p._id+'\')">Like ('+(p.likes?.length||0)+')</button>'
      +'<div id="comments-'+p._id+'"></div>'
      +'<input id="c-'+p._id+'" placeholder="Write a comment"><button onclick="commentPost(\''+p._id+'\')">Comment</button>';
    feed.appendChild(div);
  });
}

async function likePost(id){
  await fetch(api + '/posts/'+id+'/like', { method:'POST', headers:{'Authorization':'Bearer '+token} });
  loadFeed();
}
async function commentPost(id){
  const input = document.getElementById('c-'+id);
  const text = input.value;
  await fetch(api + '/posts/'+id+'/comment', { method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, body:JSON.stringify({text}) });
  loadFeed();
}
