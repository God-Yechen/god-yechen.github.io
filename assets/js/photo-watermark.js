(() => {
  if(window.__articlePhotoWatermarks) return;
  window.__articlePhotoWatermarks=true;
  const selector='#panel-content article .content img[src*="/assets/img/posts/"], .glightbox-container .gslide-image img[src*="/assets/img/posts/"]';
  function apply() {
    document.querySelectorAll(selector).forEach(image=>{
      let frame=image.closest('a.img-link') || image.closest('.gslide-image');
      if(!frame) { frame=document.createElement('span');frame.style.display='inline-block';frame.style.maxWidth='100%';image.before(frame);frame.append(image); }
      frame.classList.add('article-watermarked');
      if([...frame.children].some(child=>child.classList.contains('article-photo-watermark'))) return;
      const watermark=document.createElement('span');watermark.className='article-photo-watermark';watermark.setAttribute('aria-hidden','true');watermark.textContent='奶龙的博客';frame.append(watermark);
    });
  }
  apply();
  document.addEventListener('site:content-loaded',apply);
  const observer=new MutationObserver(records=>{if(records.some(record=>record.addedNodes.length))apply();});
  observer.observe(document.body,{childList:true,subtree:true});
})();
