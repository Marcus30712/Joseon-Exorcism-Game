// 완전판 코드를 바꿀 때(v23.3): node tools/full_code.js <새 코드>  → src/js/05c_trial.js의 FULL_HASH만 고친다(코드 원문은 어디에도 적지 않음).
// 바꾸면 예전 코드로 열어 둔 기기도 새 코드를 다시 넣어야 한다. 바꾼 뒤 python3 build.py.
const fs=require('fs'),path=require('path'),f=path.join(__dirname,'../src/js/05c_trial.js');
const code=process.argv[2];if(!code||code.replace(/[^0-9A-Za-z가-힣]/g,'').length<8){console.error('글자·숫자 8자 이상으로 적어 주세요');process.exit(2);}
let s=fs.readFileSync(f,'utf8');const fn=s.match(/function codeHash[\s\S]*?\n}\n/)[0];
const h=new Function(fn+';return codeHash')()(code);
s=s.replace(/FULL_HASH = '[0-9a-f]{14}'/,`FULL_HASH = '${h}'`);fs.writeFileSync(f,s);console.log('바꿈: '+h);
