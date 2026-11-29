const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={document:{addEventListener(){},querySelector:()=>null},window:{addEventListener(){}},SpeechSynthesisUtterance:class{constructor(text){this.text=text}}};
vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/../lesson-audio.js','utf8'),c);
const run=x=>vm.runInContext(x,c),plain=x=>JSON.parse(JSON.stringify(x));
for(const text of ['AI','AI人工智慧','使用 AI 學習','AI agent','OpenAI','AI、AI']){
 c.input=text;const segments=plain(run('audioSegments(input)')),letters=segments.filter(s=>s.spellLetter);
 assert.equal(letters.length,text==='AI、AI'?4:2,text);assert.deepEqual(letters.slice(0,2).map(s=>s.text),['A.','I.']);assert(letters.every(s=>s.lang==='en-US'));
}
assert.equal(run('audioSegments("TRAIN").filter(s=>s.spellLetter).length'),0);
assert.equal(run('audioSegments("中文，說明！").some(s=>/[，！]/.test(s.text))'),false);
let utterance;c.window.speechSynthesis={getVoices:()=>[],speak:u=>utterance=u};
run("lessonAudioState.queue=audioSegments('AI');lessonAudioState.enRate=.9;lessonAudioSpeak()");
assert.equal(utterance.text,'A.');assert.equal(utterance.rate,.7);utterance.onend();assert.equal(utterance.text,'I.');
run('lessonAudioState.generation++');utterance.onend();assert.equal(run('lessonAudioState.index'),1);
console.log('PASS: AI/OpenAI separate English letters, slower spelling, punctuation remains silent, stop guard');
