(function(){
  var page=document.body.getAttribute('data-page');
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
  function ev(name,p){try{if(window.gtag)gtag('event',name,Object.assign({book:'the_apple',apple_page:page},p||{}))}catch(e){}}
  if(page)set('apple:v:'+page,'1');
  // fact questions
  document.querySelectorAll('.fact').forEach(function(f){
    var corr=f.getAttribute('data-correct')||'';
    var key=f.querySelector('.key'),rv=f.querySelector('.reveal');
    function show(){if(key){key.hidden=false}if(rv)rv.hidden=true}
    if(rv)rv.addEventListener('click',function(){show();ev('apple_answer_reveal')});
    var opts=f.querySelectorAll('.opt');
    opts.forEach(function(b){b.addEventListener('click',function(){
      var l=b.getAttribute('data-l');
      opts.forEach(function(o){o.disabled=true;if(corr&&o.getAttribute('data-l')===corr)o.classList.add('right')});
      if(corr&&l!==corr)b.classList.add('wrong');
      if(!corr)b.classList.add('picked');
      if(corr){var v=document.createElement('p');v.className='verdict '+(l===corr?'ok':'no');v.textContent=l===corr?'You got it.':'Not quite. The answer is '+corr+'.';b.parentNode.after(v)}
      show();set('apple:f:'+page,l);ev('apple_fact_answer',{choice:l,correct:corr?(l===corr):'n/a'});
    })});
  });
  // reflections
  document.querySelectorAll('textarea[data-key]').forEach(function(t){
    var k=t.getAttribute('data-key'),msg=t.parentNode.querySelector('.saved'),tm,sent=false;
    var v=get(k);if(v)t.value=v;
    t.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(function(){
      if(set(k,t.value)&&msg)msg.textContent='Saved on this device.';
      if(!sent&&t.value.trim().length>10){sent=true;ev('apple_reflection_written')}
    },500)});
  });
  // share
  var sb=document.querySelector('.sharebtn'),st=document.querySelector('.shared');
  if(sb)sb.addEventListener('click',function(){
    var d={title:document.title,url:location.href};
    if(navigator.share){navigator.share(d).then(function(){ev('apple_share',{method:'native'})}).catch(function(){})}
    else if(navigator.clipboard){navigator.clipboard.writeText(location.href).then(function(){st.textContent='Link copied.';ev('apple_share',{method:'copy'})})}
    else{st.textContent=location.href}
  });
  // keyboard prev/next
  document.addEventListener('keydown',function(e){
    if(/textarea|input/i.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;
    var a=e.key==='ArrowRight'?document.querySelector('a[rel=next]'):e.key==='ArrowLeft'?document.querySelector('a[rel=prev]'):null;
    if(a)location.href=a.href;
  });
  // hub progress
  var items=document.querySelectorAll('.grp li[data-n]'),c=0;
  items.forEach(function(li){if(get('apple:v:'+li.getAttribute('data-n'))){li.classList.add('seen');c++}});
  var pr=document.querySelector('.progress');if(pr&&c)pr.textContent='You have opened '+c+' of '+items.length+' pages on this device.';
})();
