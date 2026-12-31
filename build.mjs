import {mkdir,copyFile,cp} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const f of ['index.html','style.css','model.mjs','app.mjs','manifest.webmanifest','sw.js'])await copyFile(f,'dist/'+f);
await cp('icons','dist/icons',{recursive:true});
console.log('Built dependency-free PWA to dist');
