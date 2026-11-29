const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={window:{addEventListener(){}},document:{addEventListener(){},querySelector:()=>null},console};vm.createContext(c);
for(const file of ['lessons.js','scope.js','practice-data.js','learning-experience.js','unit-guidance.js','learning-reference.js','lesson-audio.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+file,'utf8'),c,{filename:file});
const run=s=>vm.runInContext(s,c);
assert(run("audioCoreDefines('人工智慧（Artificial Intelligence, AI）是研究領域。','人工智慧')"));
assert(!run("audioCoreDefines('使用神經網路學習表示。','神經網路')"));
const sample=JSON.parse(JSON.stringify(run('lessonAudioScript(lessons[0])')));
assert(!sample.some(p=>p.title==='課程導讀'));
assert(sample.some(p=>p.title==='核心觀念'&&p.text.includes('人工智慧')));
assert(!sample.some(p=>/^關鍵詞：(人工智慧|機器學習|深度學習)$/.test(p.title)));
const cleaned=run("audioUniqueTranscript([['核心','A 是概念。保留不同例子。'],['重複','A 是概念。另一例子。']])");assert.equal(cleaned[1].text,'另一例子。');
const reports=run(`lessons.map(l=>{const rows=lessonAudioScript(l);if(!rows.length)throw Error('empty '+l.id);const seen=new Set();for(const row of rows.filter(p=>p.title!=='學習核對'))for(const sentence of row.text.match(/[^。！？]+[。！？]?/g)||[]){const key=sentence.replace(/[\\s\\p{P}]/gu,'').toLowerCase();if(seen.has(key))throw Error('duplicate '+l.id+' '+sentence);seen.add(key);}return {id:l.id,paragraphs:rows.length}})`);
console.log('PASS: all '+reports.length+' course transcripts have no repeated exact sentences; introductory definitions consolidated; distinct examples retained');

c.lessonMethodTerms=()=>[{zh:'方法甲'},{zh:'方法乙'}];c.methodEngine=()=>({id:'same',controls:[{label:'輸入'}]});c.methodLessons={same:{why:'獨特的由來。',principle:'獨特原理。',steps:['第一步'],inputs:['數值'],use:'應用。',limit:'限制。'}};
assert.equal(run("lessonAudioScript(lessons[0]).filter(p=>p.title.startsWith('方法由來')).length"),1);
console.log('PASS: shared method engine narrated only once');
