// Sample after the page animation tick. Camera values are ordinary JS fields.
// No DOM layout reads or per-frame CDP calls in the timed windows.
(() => {
  const cam=clubDebug.cam, layer=document.getElementById('cam');
  let priorRaster=cam.rz, priorStill=cam.still||0;
  window.__active=false;
  requestAnimationFrame(function tick(){
    const now=performance.now();
    if(window.__active){
      __times.push(now);
      const look=ClubLook.current();
      if(look!==__lastLook){__looks.push([__times.length,look]);__lastLook=look;}
      const pulse=cam.rz!==undefined && cam.rz!==priorRaster;
      const still=(cam.still||0)>0.6 && priorStill<=0.6;
      if(pulse||still)__pulses.push({index:__times.length-1,pulse,still,moving:cam.moving,zoom:cam.z,stillSeconds:cam.still,layer:layer.style.willChange});
    }
    priorRaster=cam.rz;
    priorStill=cam.still||0;
    requestAnimationFrame(tick);
  });
  return true;
})()
