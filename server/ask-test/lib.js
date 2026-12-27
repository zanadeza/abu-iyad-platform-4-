const fs=require('fs');global.window={};const R=require('path').join(__dirname,'../../assets/');
eval(fs.readFileSync(R+'ask-data.js','utf8'));eval(fs.readFileSync(R+'ask.js','utf8'));
window.AskEngine.init(window.ASK);module.exports={E:window.AskEngine,A:window.ASK};
