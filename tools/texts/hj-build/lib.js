const fs=require('fs'),R=__dirname+'/../raw/hj/';
const bare=s=>s.replace(/[ً-ٰٟـ‏‎]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ؤئء]/g,'').replace(/[^ء-ي ]/g,' ').split(/\s+/).filter(Boolean);
const load=b=>JSON.parse(fs.readFileSync(R+b+'.json','utf8')).hadiths;
const clean=s=>s.replace(/[‏‎]/g,'').replace(/ـ/g,'').replace(/["“”]/g,'').replace(/\s*\(\d+\)/g,'').replace(/ ,/g,'،').replace(/,/g,'،').replace(/\s+([،؛:.؟!])/g,'$1').replace(/([،؛:.؟!])(?=[ء-ي])/g,'$1 ').replace(/(^|\s)و\s+(?=[ء-ي])/g,'$1و').replace(/\s+/g,' ').trim();
module.exports={bare,load,clean,R};
