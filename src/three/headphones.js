import * as T from 'three'

const tau = 2 * Math.PI
const group = parent => {
  const node = new T.Group()
  parent.add(node)
  return node
}
function add(parent, geometry, material, z = 0) {
  const node = new T.Mesh(geometry, material)
  node.position.z = z
  parent.add(node)
  return node
}
function disc(parent, r, depth, z, mat, sides = 96) {
  const m = add(parent, new T.CylinderGeometry(r, r, depth, sides), mat, z)
  m.rotation.x = Math.PI / 2
  return m
}
function ring(parent, r, d, z, mat) {
  return add(parent, new T.TorusGeometry(r, d, 12, 112), mat, z)
}

export const FINISHES = {
  graphite: {
    label: 'Graphite Black',
    swatch: '#23242a',
    chrome: 0xeeeff5,
    alloy: 0x868a94,
    graphite: 0x35373f,
    leather: 0x28292e,
    faceBase: 0.125,
    faceShine: 0.24,
    faceTint: [0.985, 0.985, 1.035],
  },
  titanium: {
    label: 'Titanium Silver',
    swatch: '#c8cdd6',
    chrome: 0xffffff,
    alloy: 0xe6eaf2,
    graphite: 0xc2c8d4,
    leather: 0x8e939e,
    faceBase: 0.48,
    faceShine: 0.34,
    faceTint: [0.98, 0.99, 1.02],
  },
  champagne: {
    label: 'Champagne Gold',
    swatch: '#ccb48c',
    chrome: 0xfff0d4,
    alloy: 0xe6c896,
    graphite: 0xc9a874,
    leather: 0x80634d,
    faceBase: 0.36,
    faceShine: 0.36,
    faceTint: [1.12, 0.95, 0.72],
  },
  cobalt: {
    label: 'Midnight Cobalt',
    swatch: '#385480',
    chrome: 0xd0e2ff,
    alloy: 0x6f97d6,
    graphite: 0x3b63a3,
    leather: 0x364663,
    faceBase: 0.2,
    faceShine: 0.35,
    faceTint: [0.62, 0.84, 1.24],
  },
}

// Bake soft boxes into a view-space reflection map, shared by all the moving parts.
function studio(base, shine, power, rim) {
  const size = 256
  const pixels = new Uint8Array(size * size * 4)
  for (let n = 0; n < size * size; n++) {
    const x = (n % size - 128) / 126, y = (Math.floor(n / size) - 128) / 126
    const z = Math.sqrt(Math.max(0, 1 - x*x - y*y))
    const glow = (a,b,c,p) => Math.max(0,a*x+b*y+c*z)**p
    const key = glow(-.55,.76,.345,power) + .7*glow(.84,.27,.47,power*2)
    const strip = Math.exp(-power*2*(x+.28*y+.25*z)**2) * Math.max(0,y+.12)
    const edge = (1-z)**2 * (.48 + .37*y + .21*Math.sin(8*x+5*y))
    const brightness = base*(.77+.43*y-.17*x) + shine*(key+strip*.82+.19*glow(-.77,-.53,.35,power)) + rim*edge
    const v = Math.min(255, Math.max(1,brightness))
    pixels.set([v*.98,v*.985,v,255],4*n)
  }
  const map = new T.DataTexture(pixels,size,size)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshMatcapMaterial({matcap:map,side:T.DoubleSide})
}

// Brushed circular finish with live cursor-driven specular sweep and finish tinting.
function spunMetal(light) {
  return new T.ShaderMaterial({
    uniforms:{
      base:{value:light ? .53 : .125},
      shine:{value:light ? .37 : .235},
      uTint:{value:new T.Vector3(.985,.985,1.035)},
      uLight:{value:new T.Vector2(0,0)},
    },
    vertexShader:`
      varying vec2 p; varying vec3 n;
      void main(){
        p=position.xy;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p; varying vec3 n;
      uniform float base;
      uniform float shine;
      uniform vec3 uTint;
      uniform vec2 uLight;
      void main(){
        float r=length(p);
        float a=atan(p.y,p.x)+n.x*.65+n.y*.53+uLight.x*.42-uLight.y*.28;
        float brushed=pow(abs(cos(a-.68)),8.)+.52*pow(abs(sin(a-.75)),14.);
        float grain=fract(sin(floor(r*580.))*4375.1)-.5;
        float sweep=.075*(n.x*uLight.x-n.y*uLight.y);
        float l=base+shine*brushed+grain*.032+.09*n.y+sweep;
        l*=1.-.3*smoothstep(.84,.91,r);
        gl_FragColor=vec4(clamp(l*uTint,0.,1.),1.);
      }`
  })
}

export function makeHeadphones(scene){
  const chrome = studio(145,230,12,195)
  const alloy = studio(145,220,9,195)
  const graphite = studio(138,195,12,185)
  const leather = studio(128,92,6,138)
  const ink = studio(7,9,9,15)
  const dark = new T.MeshBasicMaterial({color:0x060608,side:T.DoubleSide})
  const white = new T.MeshBasicMaterial({color:0xfafafa})
  const faceMat = spunMetal(false)
  const domeMat = spunMetal(true)

  const targetColors = {
    chrome: new T.Color(FINISHES.graphite.chrome),
    alloy: new T.Color(FINISHES.graphite.alloy),
    graphite: new T.Color(FINISHES.graphite.graphite),
    leather: new T.Color(FINISHES.graphite.leather),
  }
  const targetFace = {
    base: FINISHES.graphite.faceBase,
    shine: FINISHES.graphite.faceShine,
    tint: new T.Vector3(...FINISHES.graphite.faceTint),
  }
  chrome.color.copy(targetColors.chrome)
  alloy.color.copy(targetColors.alloy)
  graphite.color.copy(targetColors.graphite)
  leather.color.copy(targetColors.leather)
  faceMat.uniforms.base.value = targetFace.base
  faceMat.uniforms.shine.value = targetFace.shine
  faceMat.uniforms.uTint.value.copy(targetFace.tint)

  function makePad(pad) {
    const shape = new T.TorusGeometry(.775,.231,32,288)
    const p = shape.attributes.position
    for (let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(y,x)
      const radius = Math.hypot(x,y)
      const fold = Math.sin(66*a+Math.sin(a*17)*3+7*z+radius*2)
      const crease = (.5+.5*fold)**6 * (.014+.009*Math.cos(27*a))
      const relief = .003*Math.sin(122*a+z*4)+.005*Math.sin(32*a)-crease
      const thick = 1+relief*4
      const r = (.775+(radius-.775)*thick)/radius
      p.setXYZ(i,x*r,y*r,z*1.08*thick)
    }
    shape.computeVertexNormals()
    add(pad,shape,leather)
    ring(pad,.79,.16,-.13,ink).scale.z=.56
    ring(pad,.946,.008,-.14,ink)
    ring(pad,.951,.016,-.146,graphite)
    ring(pad,.945,.037,-.194,ink)
  }
  function makeMesh(mesh) {
    disc(mesh,.97,.046,0,graphite)
    ring(mesh,.951,.026,.016,alloy)
    const cells=[]
    for(let a=-16;a<=16;a++)for(let b=-19;b<=19;b++){
      const x=(a+(b%2)*.5)*.053,y=b*.046
      if(x*x+y*y<.827)cells.push([x,y])
    }
    const holes = new T.InstancedMesh(new T.CircleGeometry(.022,6),dark,cells.length)
    cells.forEach(([x,y],i)=>holes.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,.024)))
    mesh.add(holes)
  }
  function makeDriver(driver) {
    disc(driver,.876,.11,0,ink)
    ring(driver,.865,.025,.046,chrome)
    ring(driver,.835,.04,.081,alloy)
    ring(driver,.757,.06,.086,ink)
    ring(driver,.725,.014,.119,chrome)
    const membrane = new T.RingGeometry(.203,.714,384,12)
    const p = membrane.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y)
      const height = .033*Math.cos(48*Math.atan2(y,x)) * Math.sin((r-.2)*6.1)**.55
      p.setZ(i,.125+height-.032*Math.sin((r-.2)*6.1))
    }
    membrane.computeVertexNormals()
    add(driver,membrane,studio(44,97,6,76))
    add(driver,new T.SphereGeometry(.229,64,24),domeMat,.133).scale.z=.46
    ring(driver,.233,.019,.132,ink)
    ring(driver,.251,.008,.137,alloy)
    ring(driver,.862,.012,-.018,alloy)
  }
  function discRing(parent,inner,outer,z,mat){
    add(parent,new T.RingGeometry(inner,outer,112),mat,z)
    add(parent,new T.RingGeometry(inner,outer,112),mat,-z)
    for(const r of [inner,outer])add(parent,new T.CylinderGeometry(r,r,z*2,112,1,true),mat).rotation.x=Math.PI/2
  }
  function makeFrame(frame) {
    discRing(frame,.68,.924,.024,alloy)
    ring(frame,.915,.013,.018,chrome)
    ring(frame,.691,.012,.02,graphite)
    for(let i=0;i<6;i++){
      const a=i*tau/6
      const fastener=group(frame)
      fastener.position.set(.8*Math.cos(a),.8*Math.sin(a),.025)
      disc(fastener,.056,.018,0,ink,24)
      disc(fastener,.042,.03,0,chrome,24)
      disc(fastener,.023,.032,0,dark,6)
      add(frame,new T.RingGeometry(.762,.84,20,1,a+.164,tau/6-.328),dark,.025)
    }
  }
  function makeShell(shell) {
    const barrel=group(shell)
    barrel.position.z=.113
    barrel.name='barrel'
    const wall=group(barrel)
    wall.position.z=.2
    discRing(wall,.931,.984,.2,graphite)
    ring(barrel,.969,.022,.387,ink)
    ring(barrel,.978,.012,.287,alloy)
    ring(barrel,.983,.008,.175,ink)
    disc(shell,1,.245,0,alloy)
    disc(shell,.9,.05,.11,ink)
    ring(shell,.96,.05,.091,chrome)
    ring(shell,.99,.016,.042,graphite)
    ring(shell,.974,.036,-.11,chrome)
    ring(shell,.94,.041,-.144,graphite)
    ring(shell,.923,.018,-.176,chrome)
    ring(shell,.905,.012,-.181,ink)
    const face=add(shell,new T.CircleGeometry(.908,112),faceMat,-.184)
    face.rotation.y=Math.PI
    for(let i=0;i<7;i++){
      const a=1.89+.045*i
      const vent=add(shell,new T.BoxGeometry(.023,.018,.125),ink)
      vent.position.set(Math.cos(a),Math.sin(a),-.021)
      vent.rotation.z=a
    }
    for(let i=0;i<5;i++){
      const mark=add(shell,new T.BoxGeometry(.025,[.09,.19,.29,.19,.09][i],.009),white,-.19)
      mark.position.x=(i-2)*.055
      mark.rotation.z=-.22
    }
  }
  function makeBand(band) {
    const point=(a,r,d)=>new T.Vector3((1.62+r)*Math.sin(a),.48+(1.64+r)*Math.cos(a),d)
    const arc=1.545
    function sweep(start,end,w,h,offset,mat,segments){
      const vertices=[],indices=[],sides=24
      const rounded=v=>Math.sign(v)*Math.abs(v)**.62
      for(let i=0;i<=segments;i++){
        const a=start+(end-start)*i/segments
        for(let j=0;j<sides;j++){
          const b=tau*j/sides
          const p=point(a,offset+rounded(Math.cos(b))*h,rounded(Math.sin(b))*w)
          vertices.push(p.x,p.y,p.z)
          if(i===segments)continue
          const k=i*sides+j,l=i*sides+(j+1)%sides
          indices.push(k,k+sides,l,l,k+sides,l+sides)
        }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      g.setIndex(indices)
      g.computeVertexNormals()
      add(band,g,mat)
    }
    sweep(-arc,arc,.409,.093,.052,leather,96)
    sweep(-arc,arc,.396,.12,-.074,ink,96)
    for(const side of [-1,1]){
      const path=Array.from({length:81},(_,i)=>point(-arc+2*arc*i/80,.008,side*.407))
      add(band,new T.TubeGeometry(new T.CatmullRomCurve3(path),90,.009,6),graphite)
      sweep(side*1.407,side*arc,.414,.176,-.022,alloy,12)
      for(const t of [1.406,1.54])sweep(side*t,side*(t+.015),.418,.179,-.022,chrome,3)
      const joint=group(band)
      joint.position.set(side*1.598,.51,0)
      joint.rotation.z=-side*.18
      for(const [r,y,h,m] of [[.118,-.22,.47,chrome],[.144,-.038,.082,graphite],[.128,-.34,.033,ink],[.155,-.41,.109,alloy]]){
        add(joint,new T.CylinderGeometry(r,r,h,40),m).position.y=y
      }
      for(let i=0;i<5;i++)add(joint,new T.CylinderGeometry(.12,.12,.01,32),graphite).position.y=-.29+.038*i
    }
  }

  const head=group(scene),band=group(head),left=group(head),right=group(head)
  makeBand(band)
  const layers=[makePad,makeMesh,makeDriver,makeFrame,makeShell].map(make=>{
    const node=group(right)
    make(node)
    return node
  })
  const depths=[.502,.251,0,-.105,-.282]
  layers.forEach((layer,i)=>{
    layer.position.z=depths[i]
    layer.scale.y=i===2?1:1.1
    if(i===2 || i===3)return
    left.add(layer.clone())
  })
  left.rotation.set(0,Math.PI/2,.18,'ZXY')
  const barrel=layers[4].getObjectByName('barrel')

  function setFinish(key){
    const spec = FINISHES[key] || FINISHES.graphite
    targetColors.chrome.setHex(spec.chrome)
    targetColors.alloy.setHex(spec.alloy)
    targetColors.graphite.setHex(spec.graphite)
    targetColors.leather.setHex(spec.leather)
    targetFace.base = spec.faceBase
    targetFace.shine = spec.faceShine
    targetFace.tint.set(...spec.faceTint)
    return spec
  }

  function updateMaterials(dt, lightX, lightY, instant = false){
    const k = instant ? 1 : 1 - Math.exp(-dt / 140)
    let dirty = false
    const lerpCol = (mat, goal) => {
      const diff = Math.abs(mat.color.r - goal.r) + Math.abs(mat.color.g - goal.g) + Math.abs(mat.color.b - goal.b)
      if (diff > 0.001) {
        if (instant || diff < 0.003) mat.color.copy(goal)
        else mat.color.lerp(goal, k)
        dirty = true
      }
    }
    lerpCol(chrome, targetColors.chrome)
    lerpCol(alloy, targetColors.alloy)
    lerpCol(graphite, targetColors.graphite)
    lerpCol(leather, targetColors.leather)
    if (Math.abs(faceMat.uniforms.base.value - targetFace.base) > 0.001) {
      faceMat.uniforms.base.value += (targetFace.base - faceMat.uniforms.base.value) * k
      dirty = true
    } else {
      faceMat.uniforms.base.value = targetFace.base
    }
    if (Math.abs(faceMat.uniforms.shine.value - targetFace.shine) > 0.001) {
      faceMat.uniforms.shine.value += (targetFace.shine - faceMat.uniforms.shine.value) * k
      dirty = true
    } else {
      faceMat.uniforms.shine.value = targetFace.shine
    }
    const tDiff = faceMat.uniforms.uTint.value.distanceTo(targetFace.tint)
    if (tDiff > 0.001) {
      faceMat.uniforms.uTint.value.lerp(targetFace.tint, k)
      dirty = true
    } else {
      faceMat.uniforms.uTint.value.copy(targetFace.tint)
    }
    faceMat.uniforms.uLight.value.set(lightX, lightY)
    domeMat.uniforms.uLight.value.set(lightX, lightY)
    return dirty
  }

  return {head,band,left,right,layers,depths,barrel,setFinish,updateMaterials}
}
