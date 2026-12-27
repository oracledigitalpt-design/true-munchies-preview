import { execFileSync } from 'node:child_process';
import { copyFileSync } from 'node:fs';

const target = 'true-munchies-preview';
const sources = {
  hero: 'exec-3c481ca0-ad8f-4965-91f4-92b3445e2236.png',
  pieces: 'exec-88a18883-1cc0-41d2-b627-8c6b4a3b61c4.png',
  catalog: 'exec-f6008a59-c5ba-42fe-a6ec-7a1b349cd335.png',
  extra: 'exec-a230e85c-d978-4ec0-bc19-9a14311acabd.png',
};
function split(sheet, folder, x, y, names) {
  const file = 'generated_images/' + sources[sheet];
  const [width,height] = execFileSync('magick', ['identify','-format','%w %h',file], {encoding:'utf8'}).split(' ').map(Number);
  for (const [row,rowNames] of names.entries()) {
    for (const [col,name] of rowNames.entries()) {
      if (!name) continue;
      const left = Math.round(x[col]*width), top = Math.round(y[row]*height);
      const w = Math.round(x[col+1]*width)-left, h = Math.round(y[row+1]*height)-top;
      const region = w+'x'+h+'+'+left+'+'+top;
      const bounds = execFileSync('magick', [file,'-crop',region,'+repage','-alpha','extract','-threshold','5%','-format','%@','info:'], {encoding:'utf8'});
      const [, bw,bh,bx,by] = bounds.match(/(\d+)x(\d+)\+(\d+)\+(\d+)/).map(Number);
      const minX=Math.max(0,bx-6),minY=Math.max(0,by-6);
      const clip=(Math.min(w,bx+bw+6)-minX)+'x'+(Math.min(h,by+bh+6)-minY)+'+'+minX+'+'+minY;
      execFileSync('magick', [file,'-crop',region,'+repage','-crop',clip,'+repage',
        '-bordercolor','none','-border',sheet==='pieces'?'10':'22','-strip','-define','webp:alpha-quality=100','-quality','90',
        target+'/'+folder+'/'+name+'.webp']);
    }
  }
}
split('hero','food',[0,.312,.654,1],[0,1],[['brownie','alfajor','banoffee']]);
split('pieces','food',[0,.247,.5,.75,1],[0,.345,.666,1],[
 ['chocolate-preto','cacau','cookie-partido','brownie-cubo'],
 ['pistacio','lima','alfajor-corte','chocolate-branco'],
 ['banana','bolacha','caramelo','chantilly']
]);
split('catalog','catalog-assets',[0,.344,.66,1],[0,.503,1],[
 ['cookie','brigadeiro','bolo'],['pao-beijo','mini-pizza','golden-puff']
]);
split('extra','catalog-assets',[0,.338,.663,1],[0,.52,1],[
 ['brunch','tartelete-brownie','tartelete-banoffee'],['trufa','maracuja',null]
]);
for (const name of ['alfajor','banoffee']) copyFileSync(target+'/food/'+name+'.webp',target+'/catalog-assets/'+name+'.webp');
