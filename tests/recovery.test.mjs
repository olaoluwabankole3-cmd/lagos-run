import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkpoints} from '../public/recovery.mjs';

for(const [key,value] of [['lagos-run:foundation',{version:1,minute:760}],['lagos-run:island:1',{balance:425}]]){
  test(key+' retains last valid record through corruption and quota errors',()=>{
    const records=new Map();
    let quota=2;
    const storage=checkpoints({
      getItem:k=>records.get(k)??null,
      setItem(k,v){if(quota--<=0)throw Error('quota');records.set(k,v);}
    });
    const raw=JSON.stringify(value);
    storage.setItem(key,raw);
    assert.throws(()=>storage.setItem(key,'{}'),/Invalid/);
    assert.throws(()=>storage.setItem(key,raw),/quota/);
    records.set(key,'{');
    assert.equal(storage.getItem(key),raw);
    records.delete(key);
    assert.equal(storage.getItem(key),null);
    quota=1;
    storage.setItem(key,raw);
    assert.equal(records.get(key),raw);
  });
}
