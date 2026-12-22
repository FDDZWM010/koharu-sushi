// A second lens onto the exact same station, job, hands and conveyor.
// No independent animation clock and no additional simulation tick.
function detailDraw(canvas,chef,job,t,scene){
 if(!canvas?.getContext||!chef||!scene)return;
 const [dx,dz]=postVector[chef.dir]||[0,1];
 const width=400,height=210;
 if(canvas.width!==width)canvas.width=width;
 if(canvas.height!==height)canvas.height=height;
 const camera={
  x:chef.x+dx*.28,z:chef.z+dz*.28,
  yaw:Math.atan2(-dx,dz)+.19,tilt:.46,scale:height/1.54,close:true,
  sx:0,sy:height*.257
 };
 walkDraw(canvas.getContext('2d'),width,height,camera,scene)
}
