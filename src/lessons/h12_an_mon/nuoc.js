import * as T from 'three'

// Máy quay phản chiếu ở dưới mặt nước. Chỉ cập nhật ảnh khi đổi góc,
// chuyển động gợn nước chạy độc lập trên bề mặt ở mỗi khung.
export function taoMatNuoc(stage,plane,wave){
  const {camera,scene,renderer}=stage
  const sea=plane.material
  const mirror=new T.PerspectiveCamera()
  const target=new T.WebGLRenderTarget(stage.mobile?448:832,stage.mobile?288:512,{depthBuffer:true})
  const viewProjection=new T.Matrix4(),previous=new T.Matrix4()
  const clock={value:0},amount={value:0}
  sea.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      uMirror:{value:target.texture},uMirrorVP:{value:viewProjection},
      uSeaWave:{value:wave},uSeaTime:clock,uSeaAmount:amount
    })
    shader.vertexShader='varying vec3 vSeaWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vSeaWorld=(modelMatrix*vec4(transformed,1.0)).xyz;`)
    shader.fragmentShader=`
      varying vec3 vSeaWorld;
      uniform sampler2D uMirror;
      uniform sampler2D uSeaWave;
      uniform mat4 uMirrorVP;
      uniform float uSeaTime;
      uniform float uSeaAmount;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec4 coord=uMirrorVP*vec4(vSeaWorld,1.0);
      vec2 suv=coord.xy/max(coord.w,0.0001)*0.5+0.5;
      vec2 uv1=vSeaWorld.xz*vec2(1.53,2.87)+uSeaTime*vec2(-.011,.026);
      float rip=texture2D(uSeaWave,uv1).r-.51;
      float chop=texture2D(uSeaWave,uv1.yx*.39+vec2(.3,-uSeaTime*.009)).r-.51;
      vec2 bend=vec2(chop*.018,rip*.063+chop*.034);
      vec3 reflectRGB=texture2D(uMirror,clamp(suv+bend,vec2(.002),vec2(.998))).rgb;
      float angle=abs(normalize(cameraPosition-vSeaWorld).y);
      float strength=.095+.66*pow(1.-clamp(angle,0.,1.),3.25);
      outgoingLight=mix(outgoingLight,reflectRGB,strength*uSeaAmount);
      #include <opaque_fragment>`)
  }
  const dir=new T.Vector3(),up=new T.Vector3(),surface=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4()
  const projView=new T.Matrix4()
  let last=-1
  return function refresh(t,visible){
    clock.value=t
    if(!visible||!renderer.setRenderTarget||camera.position.y<.001){amount.value=0;last=-1;return}
    if(t-last<.05)return
    camera.updateMatrixWorld()
    projView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    if(last>=0&&previous.elements.every((v,i)=>Math.abs(v-projView.elements[i])<.00001))return
    previous.copy(projView);last=t
    mirror.position.copy(camera.position);mirror.position.y*=-1
    camera.getWorldDirection(dir);dir.y*=-1
    up.set(0,1,0).applyQuaternion(camera.quaternion);up.y*=-1
    mirror.up.copy(up)
    mirror.lookAt(dir.add(mirror.position));mirror.updateMatrixWorld()
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    viewProjection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    // Loại phần ngập nước khỏi hình phản chiếu.
    surface.normal.set(0,1,0);surface.constant=.0005;surface.applyMatrix4(mirror.matrixWorldInverse)
    clip.set(surface.normal.x,surface.normal.y,surface.normal.z,surface.constant)
    const e=mirror.projectionMatrix.elements
    corner.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
    clip.multiplyScalar(2/clip.dot(corner))
    e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    const before=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate
    plane.visible=false;renderer.shadowMap.autoUpdate=false
    try{
      renderer.setRenderTarget(target);renderer.render(scene,mirror);amount.value=1
    }finally{renderer.setRenderTarget(before);renderer.shadowMap.autoUpdate=shadows;plane.visible=true}
  }
}
