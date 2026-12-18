const fs=require('fs'),vm=require('vm'),assert=require('assert');let s=fs.readFileSync(process.env.PODCAST_PATH||require('path').join(__dirname,'../public/js/podcast-speaker-split-engine.js'),'utf8');s=s.replace("  window.getPodcastSpeakerSplitDefaultConfig = getDefaultConfig;","  window.__captionTest = buildCaptionHtml;\n  window.getPodcastSpeakerSplitDefaultConfig = getDefaultConfig;");let box={window:{},console};vm.runInNewContext(s,box);const build=box.window.__captionTest;let early=build('THEY NEVER CHECKED THE LEDGER.',0,'#823CF0','#ffffff','climax','typewriter',1),late=build('THEY NEVER CHECKED THE LEDGER.',.8,'#823CF0','#ffffff','climax','typewriter',1);assert(!early.includes('LEDGER.'));assert(late.includes('LEDGER.'));assert.notEqual(build('ONE TWO',.1,'#823CF0','#ffffff','word','pop',1),build('ONE TWO',.8,'#823CF0','#ffffff','word','pop',1));assert(build('<script>',1,'#823CF0','#ffffff','word','static',1).includes('&lt;script&gt;'));console.log('Podcast caption reveal and escaping passed');
for (const animation of ['pop','fade','slide-up','typewriter','static']) {
  for (const progress of [.2,.4,.6,.9,1]) {
    const html=build('THEY NEVER CHECKED THE LEDGER.',progress,'#823CF0','#ffffff','climax',animation,1);
    const spans=[...html.matchAll(/<span style="([^"]*)">([^<]*)<\/span>/g)];
    assert(spans.length===5);
    assert(spans[0][1].includes('color:#ffffff'));
    assert(spans[3][1].includes('color:#823CF0') && spans[4][1].includes('color:#823CF0'),`${animation} climax remains purple at ${progress}`);
  }
}
console.log('Climax words retain accent throughout all reveal styles');
