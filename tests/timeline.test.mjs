import assert from 'node:assert/strict'
import test from 'node:test'
import {timeline} from '../src/three/timeline.js'

const pose = ({intro,detail,spec,annotations,...geometry})=>geometry
for(const [w,h] of [[375,692],[768,950],[1265,646],[1905,852],[842,328]]){
  test(`Assemble in place at ${w}x${h}`,()=>{
    const at=t=>timeline(t,w,h)
    assert.deepEqual(pose(at(0)),pose(at(1)))
    assert.deepEqual(pose(at(0)),pose(at(.979)))
    assert.equal(at(.418).spread,1)
    assert.equal(at(.418).annotations,1)
    assert.equal(at(.64).focus,1)
    assert.equal(at(.76).focus,0)
    assert.equal(at(.76).spread,1)
    assert.equal(at(.866).spread,0)
    assert.equal(at(.979).spec,1)
    let previous=at(0)
    for(let i=1;i<=2000;i++){
      const next=at(i/2000)
      assert.ok(next.scale>0)
      for(const key of ['x','y','scale']) assert.ok(Math.abs(next[key]-previous[key])<Math.max(w,h)*.01)
      for(const key of ['pitch','yaw','roll','apart','lift','spread','focus']) assert.ok(Math.abs(next[key]-previous[key])<.02)
      previous=next
    }
  })
}
