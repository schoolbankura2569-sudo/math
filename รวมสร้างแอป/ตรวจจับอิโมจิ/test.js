/* ทดสอบตรรกะการตรวจคำตอบของเกมตรวจจับอิโมจิ
   ดึงฟังก์ชันจริงออกมาจาก index.html (ไม่เขียนตรรกะซ้ำ)
   รันด้วย:  node test.js                                        */

var fs   = require('fs');
var html = fs.readFileSync(__dirname + '/index.html', 'utf8');

var from = html.indexOf('function makeSecret');
var to   = html.indexOf('/* ============================================================\n   สถานะเกม');
if (from < 0 || to < 0 || to <= from) {
  console.error('❌ ดึงฟังก์ชันจาก index.html ไม่สำเร็จ (โครงไฟล์เปลี่ยนไป?)');
  process.exit(1);
}
eval(html.slice(from, to));   // makeSecret, scoreGuess, isWin, mergeKnown

var POOL = ['🍎','🍌','🍇','🍓','🍉',
            '🐶','🐱','🐼','🦊','🐸',
            '⭐','🌙','☀️','⚡','🌈',
            '🚗','✈️','🚀','⚽','🎈'];
var EASY = ['🍎','🍌','🍇','🐶','🐱','🐼','⭐','🌙','🚀','⚽'];

var fails = 0, checks = 0;
function ok(cond, label){
  checks++;
  if (!cond){ fails++; console.error('  ❌ ' + label); }
}
function eq(a, b, label){ ok(JSON.stringify(a) === JSON.stringify(b), label + ' -> ได้ ' + JSON.stringify(a) + ' ควรเป็น ' + JSON.stringify(b)); }
function count(arr, x){ var n = 0; for (var i=0;i<arr.length;i++) if (arr[i]===x) n++; return n; }

/* ---------- 1) เคสที่ตรวจด้วยมือ ---------- */
console.log('1) เคสที่คำนวณด้วยมือ');
var S = ['🍎','🐶','⭐','🚗'];
eq(scoreGuess(['🍎','🐶','⭐','🚗'], S), ['correct','correct','correct','correct'], 'ถูกหมด');
eq(scoreGuess(['🍌','🐱','🌙','✈️'], S), ['absent','absent','absent','absent'],     'ผิดหมด');
eq(scoreGuess(['🚗','⭐','🐶','🍎'], S), ['present','present','present','present'],  'ถูกตัวสลับที่ทั้งหมด');
eq(scoreGuess(['🍎','🐱','🚗','🌙'], S), ['correct','absent','present','absent'],    'ผสม');
eq(scoreGuess(['🍎','🍎','🍎','🍎'], S), ['correct','absent','absent','absent'],     'ทายซ้ำตัวเดียวกัน 4 ช่อง: น้ำเงิน 1 ที่เหลือแดง');
eq(scoreGuess(['🐶','🐶','⭐','⭐'], S), ['absent','correct','correct','absent'],     'ทายซ้ำเป็นคู่: ช่องที่ตรงตำแหน่งได้น้ำเงิน ตัวซ้ำที่เหลือได้แดง');
eq(scoreGuess(['🍌','🍎','🍎','🍇'], S), ['absent','present','absent','absent'],     'ตัวซ้ำ 2 ตัว มีของจริง 1 -> เหลืองแค่ช่องแรกที่เจอ');

/* ---------- 2) กติกาแพ้/ชนะ ---------- */
console.log('2) เงื่อนไขการจบเกม');
ok(isWin(scoreGuess(S.slice(), S)) === true,  'ทายตรงทุกช่อง = ชนะ');
ok(isWin(scoreGuess(['🍎','🐶','🚗','⭐'], S)) === false, 'ถูกตัวครบแต่สลับที่ = ยังไม่ชนะ');
ok(isWin(scoreGuess(['🍎','🐶','⭐','🍌'], S)) === false, 'ถูก 3 ช่อง = ยังไม่ชนะ');

/* ---------- 3) makeSecret: สุ่ม 5000 ครั้ง ---------- */
console.log('3) การสุ่มคำตอบลับ (5000 ครั้ง x 2 โหมด)');
[POOL, EASY].forEach(function(p, mode){
  var name = mode ? 'โหมดง่าย' : 'โหมดปกติ';
  var seen = {};
  for (var t = 0; t < 5000; t++){
    var s = makeSecret(p, 4);
    if (s.length !== 4){ ok(false, name + ': ได้ไม่ครบ 4 ตัว'); break; }
    var uniq = {}, bad = false;
    for (var i = 0; i < 4; i++){
      if (p.indexOf(s[i]) < 0) bad = true;      // ต้องมาจากชุดที่กำหนด
      if (uniq[s[i]]) bad = true;               // ต้องไม่ซ้ำกัน
      uniq[s[i]] = 1;
      seen[s[i]] = 1;
    }
    if (bad){ ok(false, name + ': คำตอบลับผิดกติกา ' + s.join('')); break; }
  }
  ok(Object.keys(seen).length === p.length, name + ': อิโมจิทุกตัวในชุดมีโอกาสถูกสุ่ม (เจอ ' + Object.keys(seen).length + '/' + p.length + ')');
});

/* ---------- 4) ตรวจครบทุกคู่ (exhaustive) บนชุดจำลอง ---------- */
console.log('4) ตรวจครบทุกความเป็นไปได้ (คำตอบลับไม่ซ้ำ x การทายทุกแบบรวมตัวซ้ำ)');
var mini = ['A','B','C','D','E','F'];          // 6 ตัว -> ลับ 360 ชุด, ทาย 1296 แบบ
var secrets = [], guesses = [];
(function(){
  for (var a=0;a<6;a++) for (var b=0;b<6;b++) for (var c=0;c<6;c++) for (var d=0;d<6;d++){
    var g = [mini[a],mini[b],mini[c],mini[d]];
    guesses.push(g);
    if (a!==b && a!==c && a!==d && b!==c && b!==d && c!==d) secrets.push(g);
  }
})();
ok(secrets.length === 360,  'จำนวนคำตอบลับที่เป็นไปได้ = 360 (ได้ ' + secrets.length + ')');
ok(guesses.length === 1296, 'จำนวนการทายที่เป็นไปได้ = 1296 (ได้ ' + guesses.length + ')');

var pairs = 0, badPairs = 0, problems = [];
for (var si = 0; si < secrets.length; si++){
  var sec = secrets[si];
  for (var gi = 0; gi < guesses.length; gi++){
    var g = guesses[gi], r = scoreGuess(g, sec), bad = null;
    pairs++;

    // (ก) ต้องได้ผลครบ 4 ช่อง และเป็นค่าที่รู้จักเท่านั้น
    if (r.length !== 4) bad = 'ผลลัพธ์ไม่ครบ 4 ช่อง';
    for (var i = 0; i < r.length && !bad; i++){
      if (['correct','present','absent'].indexOf(r[i]) < 0) bad = 'ค่าผลลัพธ์แปลก: ' + r[i];
    }
    // (ข) correct <=> ตรงช่องจริง
    for (var i = 0; i < 4 && !bad; i++){
      if ((r[i] === 'correct') !== (g[i] === sec[i])) bad = 'ช่อง ' + (i+1) + ': น้ำเงินไม่ตรงกับความจริง';
    }
    // (ค) absent ต้องแปลว่าอิโมจินั้นไม่มีเหลือให้จับคู่แล้ว (ไม่ใช่ว่าไม่มีในชุดเสมอไปเมื่อทายซ้ำ)
    for (var i = 0; i < 4 && !bad; i++){
      if (r[i] === 'absent' && sec.indexOf(g[i]) >= 0 && count(g, g[i]) <= count(sec, g[i]))
        bad = 'ช่อง ' + (i+1) + ': ควรได้เหลืองแต่ได้แดง';
      if (r[i] === 'present' && sec.indexOf(g[i]) < 0)
        bad = 'ช่อง ' + (i+1) + ': ได้เหลืองทั้งที่ไม่มีอิโมจินี้ในคำตอบ';
    }
    // (ง) ต่ออิโมจิแต่ละตัว: จำนวน (น้ำเงิน+เหลือง) ต้องเท่ากับ min(จำนวนที่ทาย, จำนวนที่มีจริง)
    for (var mi = 0; mi < mini.length && !bad; mi++){
      var e = mini[mi], hit = 0;
      for (var i = 0; i < 4; i++) if (g[i] === e && r[i] !== 'absent') hit++;
      var expect = Math.min(count(g, e), count(sec, e));
      if (hit !== expect) bad = 'อิโมจิ ' + e + ': นับได้ ' + hit + ' ควรเป็น ' + expect;
    }
    // (จ) ชนะก็ต่อเมื่อทายตรงทุกช่องเท่านั้น
    if (!bad){
      var same = g.join('') === sec.join('');
      if (isWin(r) !== same) bad = 'isWin ไม่สอดคล้องกับคำตอบจริง';
    }
    if (bad){ badPairs++; if (problems.length < 5) problems.push(sec.join('') + ' vs ' + g.join('') + ' : ' + bad); }
  }
}
ok(badPairs === 0, 'ตรวจ ' + pairs + ' คู่ พบปัญหา ' + badPairs + ' คู่' + (problems.length ? '\n     ' + problems.join('\n     ') : ''));
console.log('   ตรวจไปทั้งหมด ' + pairs.toLocaleString('en-US') + ' คู่');

/* ---------- 5) สุ่มเล่นจริง 2000 เกมด้วยอิโมจิจริง ---------- */
console.log('5) จำลองการเล่นจริง 2000 เกม (อิโมจิ 20 ตัว)');
var simBad = 0, everWon = 0;
for (var t = 0; t < 2000; t++){
  var sec = makeSecret(POOL, 4);
  var g = [POOL[Math.floor(Math.random()*20)], POOL[Math.floor(Math.random()*20)],
           POOL[Math.floor(Math.random()*20)], POOL[Math.floor(Math.random()*20)]];
  var r = scoreGuess(g, sec);
  if (r.length !== 4) simBad++;
  for (var i = 0; i < 4; i++){
    if ((r[i] === 'correct') !== (g[i] === sec[i])) simBad++;
  }
  // ทายด้วยคำตอบจริงต้องชนะเสมอ
  if (!isWin(scoreGuess(sec.slice(), sec))) simBad++; else everWon++;
}
ok(simBad === 0,      'ผลการตรวจสอดคล้องทุกเกม (พบปัญหา ' + simBad + ')');
ok(everWon === 2000,  'ทายด้วยคำตอบลับจริงแล้วชนะทุกครั้ง (' + everWon + '/2000)');

/* ---------- 6) ตัวช่วยจำ: ลำดับความสำคัญของสีที่จำไว้ ---------- */
console.log('6) ตัวช่วยจำบนแป้นอิโมจิ');
var k = {};
mergeKnown(k, ['🍎','🍌','🍇','🍓'], ['absent','present','correct','absent']);
eq([k['🍎'],k['🍌'],k['🍇'],k['🍓']], ['absent','present','correct','absent'], 'บันทึกครั้งแรก');
mergeKnown(k, ['🍎','🍌','🍇','🍓'], ['present','absent','absent','correct']);
eq([k['🍎'],k['🍌'],k['🍇'],k['🍓']], ['present','present','correct','correct'], 'อัปเกรดได้ แต่ห้ามลดระดับลง');

/* ---------- สรุป ---------- */
console.log('\n' + (fails === 0
  ? '✅ ผ่านทั้งหมด ' + checks + ' ข้อ — ตรรกะการตรวจคำตอบถูกต้อง'
  : '❌ ไม่ผ่าน ' + fails + ' ข้อ จาก ' + checks + ' ข้อ'));
process.exit(fails === 0 ? 0 : 1);
