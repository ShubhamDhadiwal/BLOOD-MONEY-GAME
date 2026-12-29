(()=>{
"use strict";
const A=window.BM_API;
if(!A)return;
const missionDialogues=[
[{who:"ANYA",en:"Mom said this is the emergency number. Please help me!",hi:"मम्मी ने कहा था यह इमरजेंसी नंबर है। प्लीज़ मेरी मदद कीजिए!"},{who:"MIKHAIL",en:"I do not know this number. Stay calm. Tell me where you are.",hi:"मैं इस नंबर को नहीं जानता। शांत रहो। बताओ तुम कहाँ हो।"},{who:"ANYA",en:"I am scared... someone is coming—",hi:"मुझे डर लग रहा है... कोई आ रहा है—"},{who:"MIKHAIL",en:"Hello? Hello! Who are you? Answer me!",hi:"हैलो? हैलो! तुम कौन हो? जवाब दो!"}],
[{who:"DARIA",en:"The witness saw your face and froze.",hi:"गवाह ने तुम्हारा चेहरा देखा और घबरा गया।"},{who:"MIKHAIL",en:"He knew Alexei. He did not know me.",hi:"वह एलेक्सी को जानता था। मुझे नहीं।"}],
[{who:"DARIA",en:"This ledger was never meant to leave the depot.",hi:"यह हिसाब कभी इस डिपो से बाहर नहीं आना था।"},{who:"MIKHAIL",en:"Then someone wanted it buried with the bodies.",hi:"तो कोई इसे लाशों के साथ दफन करना चाहता था।"}],
[{who:"SERGEI",en:"You come asking about a child and expect trust?",hi:"तुम एक बच्ची के बारे में पूछते हो और भरोसे की उम्मीद करते हो?"},{who:"MIKHAIL",en:"I expect the truth. Nothing else.",hi:"मुझे सच चाहिए। और कुछ नहीं।"}],
[{who:"DARIA",en:"The file says Volkov died before this investigation began.",hi:"फाइल कहती है कि इस जांच से पहले वोल्कोव मर चुका था।"},{who:"MIKHAIL",en:"Then why is his name on every door I open?",hi:"तो मैं जिस दरवाज़े को खोलता हूँ, उस पर उसका नाम क्यों है?"}],
[{who:"IRINA BELOVA",en:"Alexei was real. You were never his brother.",hi:"एलेक्सी असली था। तुम उसके भाई कभी नहीं थे।"},{who:"MIKHAIL",en:"I know. I borrowed a dead man's name to find a killer.",hi:"मुझे पता है। मैंने कातिल तक पहुँचने के लिए एक मरे हुए आदमी का नाम लिया।"}],
[{who:"ELENA",en:"Pavel is still alive... but he is in a coma. You are all he has left.",hi:"पावेल ज़िंदा है... लेकिन कोमा में है। उसके पास तुम्हारे अलावा कोई नहीं बचा।"},{who:"ELENA",en:"Promise me. Leave the mafia. Our son needs his father, not another gangster.",hi:"मुझसे वादा करो। माफिया छोड़ दो। हमारे बेटे को पिता चाहिए, एक और गैंगस्टर नहीं।"},{who:"MIKHAIL",en:"I promise, Elena. I will leave this life for Pavel.",hi:"वादा करता हूँ, एलेना। पावेल के लिए यह जिंदगी छोड़ दूँगा।"}],
[{who:"DARIA",en:"Elena died. Pavel survived, but he never woke from the coma.",hi:"एलेना की मौत हुई। पावेल बच गया, लेकिन कोमा से कभी नहीं जागा।"},{who:"MIKHAIL",en:"I know. He is the only family I have left. I gave Elena my word for him.",hi:"मुझे पता है। वही मेरा आखिरी परिवार है। मैंने एलेना को उसी के लिए वादा दिया था।"}],
[{who:"DARIA",en:"Anya was your niece. Her mother is your sister-in-law—and Elena’s sister. She gave Anya your number as an emergency contact.",hi:"अन्या तुम्हारी भतीजी थी। उसकी माँ तुम्हारी भाभी और एलेना की बहन है। उसी ने इमरजेंसी कॉन्टैक्ट के तौर पर अन्या को तुम्हारा नंबर दिया था।"},{who:"MIKHAIL",en:"She never knew who she was calling. I answered too late to save her.",hi:"उसे पता ही नहीं था कि वह किसे फोन कर रही थी। मैंने बहुत देर से जवाब दिया—उसे बचा नहीं पाया।"}],
[{who:"DARIA",en:"We found the original accident file. The man you chased was a rival gang member. Your family's men pursued him; he lost control and hit the detective's family car.",hi:"हमें असली हादसे की फाइल मिली। जिस आदमी का पीछा हुआ वह rival gang का सदस्य था। तुम्हारे परिवार के लोगों ने उसका पीछा किया; उसने नियंत्रण खोया और डिटेक्टिव की कार से टकरा गया।"},{who:"MIKHAIL",en:"It was not a planned hit. But our gang war killed four innocent people.",hi:"वह सुनियोजित हत्या नहीं थी। लेकिन हमारी गैंग वॉर ने चार निर्दोष लोगों की जान ली।"},{who:"DARIA",en:"He was a private detective. When justice failed, he became Mexico's biggest cartel Don.",hi:"वह प्राइवेट डिटेक्टिव था। जब इंसाफ नहीं मिला, वह मेक्सिको का सबसे बड़ा कार्टेल डॉन बन गया।"}],
[{who:"DARIA",en:"If we lose the original, the city will call it a rumour.",hi:"अगर असली सबूत खो गया, शहर इसे अफवाह कहेगा।"},{who:"MIKHAIL",en:"Then we do not lose it.",hi:"तो हम इसे खोने नहीं देंगे।"}],
[{who:"THE MASTERMIND",en:"I used to investigate crimes. Your family's chase killed my parents, my wife and my little girl. No one powerful ever paid.",hi:"मैं कभी अपराधों की जांच करता था। तुम्हारे परिवार के पीछा करने से मेरे माता-पिता, पत्नी और छोटी बेटी मारे गए। किसी ताकतवर को सज़ा नहीं मिली।"},{who:"MIKHAIL",en:"It was a criminal chase, but not a planned murder. You turned an accident into years of revenge.",hi:"वह आपराधिक पीछा था, लेकिन सुनियोजित हत्या नहीं। तुमने एक हादसे को सालों के बदले में बदल दिया।"},{who:"THE MASTERMIND",en:"I became the monster they could never prosecute. And I made you feel what I lost.",hi:"मैं वह राक्षस बन गया जिस पर वे कभी मुकदमा नहीं चला सके। और मैंने तुम्हें वही दर्द दिया जो मैंने खोया था।"}]
];
const missions=[
{title:"01 · THE LAST CALL",act:"PROLOGUE",intro:"Anya's video call breaks through the rain. She is frightened. Then the call ends.",sub:"अन्या की वीडियो कॉल आती है। वह डरी हुई है—फिर कॉल कट जाती है।",steps:[["reach",470,400,"Reach the apartment block"],["interact",720,790,"Inspect the damaged phone"],["clear",1080,500,"Survive the ambush and secure the vehicle record"]],outro:"The vehicle record contains a dispatch code that leads to a wider criminal network."},
{title:"02 · COLD DISTRICT",act:"ACT I · A FAMILIAR NAME",intro:"Daria needs witnesses. Someone in the market recognises the way you move.",sub:"बाज़ार का गवाह तुम्हारी चाल पहचान लेता है।",steps:[["reach",470,400,"Reach the market witness"],["interact",720,790,"Collect the witness statement"],["reach",1510,300,"Lose the tail and reach the safe street"]],outro:"A witness remembers a name that Alexei Volkov should not know."},
{title:"03 · THE SAFEHOUSE",act:"ACT I · A FAMILIAR NAME",intro:"An abandoned tram depot hides an Orlov safehouse.",sub:"पुराने ट्राम डिपो में ऑरलोव परिवार का ठिकाना छिपा है।",steps:[["reach",470,400,"Reach the tram depot"],["interact",1080,500,"Recover the ledger page"],["clear",1510,300,"Get out before reinforcements arrive"]],outro:"The ledger shows patrols were redirected on the night Anya died."},
{title:"04 · FAMILY BUSINESS",act:"ACT I · A FAMILIAR NAME",intro:"Sergei agrees to meet, but the family is no longer sure who to trust.",sub:"सर्गेई मिलने को तैयार है, लेकिन परिवार भरोसा नहीं करता।",steps:[["reach",720,790,"Meet Sergei at the restaurant"],["choice",1080,500,"Choose what to do with the ledger copy"],["reach",1510,300,"Leave the compromised meeting"]],outro:"Sergei denies ordering Anya's murder. Your choice changes his trust."},
{title:"05 · THE VOLKOV FILE",act:"ACT II · THE DEAD MAN'S FILE",intro:"The police archive contains a sealed case bearing Alexei Volkov's name.",sub:"पुलिस रिकॉर्ड में एलेक्सी वोल्कोव की बंद फाइल है।",steps:[["reach",470,400,"Enter the records annex"],["interact",720,790,"Retrieve the sealed case file"],["reach",1510,300,"Leave before the audit begins"]],outro:"The real Alexei was investigating the same dispatch network."},
{title:"06 · A BORROWED FACE",act:"ACT II · THE DEAD MAN'S FILE",intro:"Captain Belova finally tells you what happened five years ago.",sub:"बेलोवा पाँच साल पुराना सच बताती है।",steps:[["reach",470,400,"Meet Irina Belova"],["interact",1080,500,"Read Alexei's original incident report"],["choice",1510,300,"Decide how much to tell Daria"]],outro:"Alexei was real, he died, and Mikhail assumed his identity. They were lookalikes, not twins."},
{title:"07 · BEFORE THE RAIN",act:"ACT III · FIVE YEARS EARLIER",intro:"Five years earlier. Before the promise, Mikhail was an Orlov enforcer.",sub:"पाँच साल पहले मिखाइल ऑरलोव परिवार का आदमी था।",steps:[["reach",470,400,"Meet Sergei at the negotiation"],["clear",1080,500,"Protect the civilian witness"],["reach",1510,300,"Return home to Elena and Pavel"]],outro:"Elena asks Mikhail to leave the criminal life behind."},
{title:"08 · THE LAST PROMISE",act:"ACT III · FIVE YEARS EARLIER",intro:"During a mafia gang war, Orlov men chased a rival gang member. The fleeing driver lost control and crashed into the detective's family car.",sub:"माफिया गैंग वॉर में ऑरलोव के लोग एक rival का पीछा कर रहे थे। भागते ड्राइवर ने नियंत्रण खोया और डिटेक्टिव के परिवार की कार से टकरा गया।",steps:[["reach",470,400,"Reach the evacuation route"],["interact",720,790,"Find Elena's keepsake"],["reach",1510,300,"Leave the district and honour the promise"]],outro:"During the gang-war period, Elena is fatally lost and Pavel survives in a coma. As she dies, Elena makes Mikhail promise to leave the mafia for their son."},
 {title:"09 · THE FAMILY CALL",act:"ACT IV · BLOOD IS NOT PROOF",intro:"The emergency-call records reveal the family connection Mikhail never suspected.",sub:"इमरजेंसी कॉल के रिकॉर्ड उस पारिवारिक रिश्ते को सामने लाते हैं जिसकी मिखाइल को उम्मीद नहीं थी।",steps:[["reach",470,400,"Reach the communications archive"],["interact",1080,500,"Recover Anya’s emergency-contact record"],["clear",1510,300,"Escape with the call log"]],outro:"Mikhail discovers Anya was his niece. Her mother—his sister-in-law and Elena’s sister—gave Anya his number, but Anya never knew the man answering was her uncle."},
{title:"10 · THE DETECTIVE'S FILE",act:"ACT IV · THE PRICE OF A CHASE",intro:"A sealed accident file reveals why the former private detective turned against the Orlov family.",sub:"एक बंद accident file बताती है कि पूर्व प्राइवेट डिटेक्टिव ऑरलोव परिवार का दुश्मन क्यों बना।",steps:[["reach",470,400,"Enter the old records archive"],["interact",720,790,"Recover the original car-crash report"],["clear",1510,300,"Escape the cartel's retrieval team"]],outro:"The report confirms the fatal crash was caused by a rival gang member losing control while fleeing an Orlov pursuit."},
{title:"11 · NO MORE GHOSTS",act:"ACT IV · BLOOD IS NOT PROOF",intro:"The evidence is real. Now you must protect the people who can verify it.",sub:"अब उन लोगों को बचाना है जो सच बता सकते हैं।",steps:[["reach",470,400,"Reach police headquarters"],["choice",1080,500,"Choose evidence preservation or immediate ally protection"],["reach",1510,300,"Secure the original case file"]],outro:"The evidence chain is ready for the final confrontation."},
{title:"12 · BLOOD MONEY",act:"ACT V · BLOOD MONEY",intro:"The former private detective, now Mexico's most powerful cartel Don, waits at the riverside compound. The truth ends here.",sub:"वह पूर्व प्राइवेट डिटेक्टिव, जो अब मेक्सिको का सबसे ताकतवर कार्टेल डॉन है, नदी किनारे इंतज़ार कर रहा है।",steps:[["reach",470,400,"Enter the riverside compound"],["clear",1080,500,"Disable the Mastermind’s security detail"],["choice",1510,300,"Choose the final outcome"]],outro:"The detective's revenge campaign is exposed—or Mikhail pays its price."}
];
const palettes=[
{road:"#18232d",building:"#111923",accent:"#b13d51",label:"RESIDENTIAL"},
{road:"#20232b",building:"#171820",accent:"#c18a42",label:"MARKET"},
{road:"#1b2730",building:"#101b25",accent:"#4b9da9",label:"TRAM DEPOT"},
{road:"#242126",building:"#17131a",accent:"#b65b4b",label:"RESTAURANT"},
{road:"#1a2631",building:"#111a25",accent:"#6388b5",label:"POLICE ARCHIVE"},
{road:"#20212a",building:"#151720",accent:"#8b79bd",label:"RECORDS ROOM"},
{road:"#292522",building:"#1b1714",accent:"#c18b55",label:"OLD DOCKS"},
{road:"#20242a",building:"#15191f",accent:"#a7a0a0",label:"BURNED DISTRICT"},
{road:"#25262a",building:"#17191d",accent:"#c26d48",label:"FREIGHT YARD"},
{road:"#241e29",building:"#191321",accent:"#d18c4c",label:"CASINO"},
{road:"#1c2830",building:"#111a22",accent:"#5c9aaf",label:"HEADQUARTERS"},
{road:"#17212d",building:"#0d1520",accent:"#b64c56",label:"RIVERSIDE"}
];
let index=0,step=0,choices={},complete=false,choiceOpen=false,transitionOpen=false;
const key="bm_campaign_v1";
function current(){return missions[index]}
function persist(){try{localStorage.setItem(key,JSON.stringify({index,step,choices,complete}))}catch(e){}A.save()}
function restore(){try{const s=JSON.parse(localStorage.getItem(key)||"null");if(s){index=Math.max(0,Math.min(11,Number(s.index)||0));step=Math.max(0,Math.min(current().steps.length-1,Number(s.step)||0));choices=s.choices&&typeof s.choices==="object"?s.choices:{};complete=!!s.complete}}catch(e){index=0;step=0;choices={};complete=false}}
const missionCover=[
[[590,560,78,42],[850,880,92,44],[1160,245,82,46],[1450,650,90,42],[330,930,88,44],[980,680,76,40]],
[[420,610,110,42],[760,900,90,48],[1120,600,105,44],[1450,820,92,48],[980,300,80,42]],
[[420,520,150,34],[760,520,150,34],[1100,520,150,34],[1420,760,100,48],[600,900,110,42]],
[[520,650,115,48],[880,650,115,48],[1240,650,115,48],[680,940,95,42],[1400,390,100,42]],
[[420,700,100,42],[760,700,100,42],[1120,700,100,42],[1450,520,90,44],[920,920,110,42]],
[[500,600,120,44],[850,600,120,44],[1200,600,120,44],[1450,900,90,42],[650,300,90,42]],
[[430,760,130,46],[800,760,130,46],[1170,760,130,46],[1450,450,100,42],[700,350,90,42]],
[[400,620,120,48],[760,620,120,48],[1120,620,120,48],[1450,850,100,44],[700,950,100,44]],
[[430,680,145,42],[820,680,145,42],[1210,680,145,42],[1500,430,90,42],[700,940,110,44]],
[[420,700,110,44],[760,700,110,44],[1100,700,110,44],[1440,700,110,44],[900,350,100,42]],
[[420,580,120,44],[800,580,120,44],[1180,580,120,44],[1480,880,100,44],[650,930,100,44]],
[[420,720,130,48],[800,720,130,48],[1180,720,130,48],[1460,900,100,44],[650,350,100,44]]
];
const missionPickups=[
[[520,520,"med",35],[760,760,"ammo",24]],
[[520,760,"ammo",30],[1390,920,"med",35]],
[[620,760,"smg",60],[1510,500,"ammo",24]],
[[520,500,"med",35],[1320,900,"ammo",24]],
[[520,850,"ammo",30],[1320,500,"med",35]],
[[520,850,"smg",60],[1320,400,"ammo",24]],
[[520,900,"med",35],[1320,900,"ammo",30]],
[[520,500,"med",35],[1320,500,"ammo",30]],
[[520,900,"smg",60],[1320,400,"med",35]],
[[520,900,"ammo",30],[1320,400,"med",35]],
[[520,850,"med",35],[1320,400,"ammo",30]],
[[520,900,"med",35],[1320,400,"smg",60],[900,900,"ammo",40]]
];
function applyMissionLayout(){if(A.setCover)A.setCover(missionCover[index].map(o=>({x:o[0],y:o[1],w:o[2],h:o[3]})));if(A.setPickups)A.setPickups(missionPickups[index].map(p=>({x:p[0],y:p[1],type:p[2],amount:p[3],taken:false})));}
function enemiesForMission(){const count=[2,3,3,2,2,2,3,2,3,4,3,5][index];const spots=[[900,420],[1260,740],[1390,470],[900,850],[1180,330]];const districtShift=[0,34,-28,52,-46,22,64,-58,40,-34,18,0][index];const maxHp=index===11?5:(index>=8?4:3);const list=[];for(let i=0;i<count;i++){const p=spots[i%spots.length],x=Math.max(90,Math.min(1710,p[0]+districtShift+(i>=spots.length?70:0))),y=Math.max(90,Math.min(1080,p[1]+(index%3-1)*34+(i>=spots.length?45:0)));const boss=index===11&&i===count-1;list.push({x,y,homeX:x,homeY:y,patrol:i*.9,hp:boss?14:maxHp,maxHp:boss?14:maxHp,boss,name:boss?'THE MASTERMIND':undefined,alive:true})}A.setEnemies(list)}
function hud(){const m=current(),s=m.steps[step];A.setMissionHud(m.title,s?s[3]:"Mission complete",m.act+" · "+Math.min(step+1,m.steps.length)+"/"+m.steps.length);A.toast(m.intro+" — "+m.sub)}
function enter(){if(!window.__BM_NEW_CAMPAIGN)restore();window.__BM_NEW_CAMPAIGN=false;applyMissionLayout();if(!complete)enemiesForMission();hud();if(complete)showEnding();else showBriefing()}
function startNew(){index=0;step=0;choices={};applyMissionLayout();complete=false;choiceOpen=false;transitionOpen=false;window.__BM_NEW_CAMPAIGN=true;try{localStorage.removeItem(key)}catch(e){}enemiesForMission();persist();hud()}

function showBriefing(){
 const m=current();transitionOpen=true;
 document.getElementById("bmBriefing")?.remove();
 const el=document.createElement("div");
 el.id="bmBriefing";
 el.style.cssText="position:fixed;inset:0;z-index:12;display:grid;place-items:center;background:#03070def;padding:22px";
 el.innerHTML='<div style="max-width:520px;width:100%;background:#0b1421;border:1px solid #61738b;border-radius:16px;padding:26px;color:#e8edf5"><div style="color:#9aabc0;font-size:11px;letter-spacing:3px">'+m.act+'</div><h2 style="font-size:26px;margin:12px 0">'+m.title+'</h2><p style="font-size:16px;line-height:1.55">'+m.intro+'</p><p style="color:#9db8d0;font-size:15px;line-height:1.6">'+m.sub+'</p><div style="border-top:1px solid #35465a;margin:18px 0;padding-top:14px;color:#b7c6d8;font-size:13px">OBJECTIVE · '+m.steps[0][3]+'</div><button id="bmBriefingStart">BEGIN MISSION</button></div>';
 document.body.append(el);
 document.getElementById("bmBriefingStart").onclick=()=>{el.remove();transitionOpen=false;A.toast("Mission started: "+m.title)};
}

function pos(s){return Math.hypot(A.player.x-s[1],A.player.y-s[2])}
function interact(){if(complete){showEnding();return}if(choiceOpen||transitionOpen)return;const s=current().steps[step];if(!s)return;if(pos(s)>105){A.toast("Move closer to the highlighted objective.");return}if(s[0]==="clear"&&A.enemies.some(e=>e.alive)){A.toast("Threats remain. Clear the area first.");return}if(s[0]==="choice"){choiceOpen=true;showChoice();return}advance()}
function advance(){if(A.setCheckpoint)A.setCheckpoint();step++;if(step>=current().steps.length){finishMission();return}persist();hud()}

function playMissionDialogue(lines,onDone){
 let n=0;document.getElementById("bmDialogue")?.remove();transitionOpen=true;
 const el=document.createElement("div");el.id="bmDialogue";
 el.style.cssText="position:fixed;inset:0;z-index:13;display:grid;align-items:end;justify-items:center;background:linear-gradient(#02060d33,#02060de8);padding:22px";
 el.innerHTML='<div style="max-width:620px;width:100%;background:#0b1421ee;border:1px solid #61738b;border-radius:14px;padding:22px;color:#e8edf5;box-shadow:0 18px 60px #0009"><div id="bmSpeaker" style="font-size:11px;letter-spacing:3px;color:#e0b76d;margin-bottom:10px"></div><p id="bmLine" style="font-size:19px;line-height:1.5;margin:0 0 12px"></p><p id="bmHindi" style="font-size:15px;color:#9db8d0;line-height:1.5;margin:0 0 18px"></p><div style="display:flex;justify-content:space-between;align-items:center"><span id="bmLineCount" style="font-size:11px;color:#8295aa"></span><button id="bmDialogueNext">CONTINUE</button></div></div>';
 document.body.append(el);
 function paint(){const d=lines[n];el.querySelector("#bmSpeaker").textContent=d.who;el.querySelector("#bmLine").textContent=d.en;el.querySelector("#bmHindi").textContent=d.hi;el.querySelector("#bmLineCount").textContent=(n+1)+" / "+lines.length;el.querySelector("#bmDialogueNext").textContent=n===lines.length-1?"CONTINUE":"NEXT";}
 el.querySelector("#bmDialogueNext").onclick=()=>{n++;if(n>=lines.length){el.remove();onDone();return}paint()};paint();
}
function showMissionDebrief(){
 const m=current();const next=document.createElement("div");next.id="bmNext";next.style.cssText="position:fixed;inset:0;z-index:9;display:grid;place-items:center;background:#02060bdc;padding:20px";
 next.innerHTML='<div style="max-width:440px;background:#0c1523;border:1px solid #61738b;border-radius:14px;padding:24px;color:#e8edf5"><div style="color:#9aabc0;font-size:12px">MISSION DEBRIEF</div><h2>'+m.title+'</h2><p>'+m.outro+'</p><button id="bmNextBtn">NEXT MISSION</button></div>';
 document.body.append(next);document.getElementById("bmNextBtn").onclick=()=>{next.remove();transitionOpen=false;if(index===11){complete=true;persist();showEnding();return}index++;step=0;applyMissionLayout();A.player.x=260;A.player.y=600;A.player.hp=100;A.player.ammo=12;enemiesForMission();persist();hud();showBriefing()};
}
function finishMission(){const lines=missionDialogues[index]||[];persist();if(lines.length)playMissionDialogue(lines,showMissionDebrief);else showMissionDebrief()}
function ghostUnlocked(){return choices[3]===1&&choices[5]===0&&choices[10]===0;}
function showChoice(){
 const m=current(),overlay=document.createElement("div");overlay.id="bmChoice";
 overlay.style.cssText="position:fixed;inset:0;z-index:10;display:grid;place-items:center;background:#02060ddd;padding:20px";
 const opts=index===11?(ghostUnlocked()?["Expose the cartel Don — The Law","Protect the family — The Family","Take revenge — Blood Money","Preserve every proof — The Ghost"]:["Expose the cartel Don — The Law","Protect the family — The Family","Take revenge — Blood Money"]):index===3?["Trust Sergei with the copy","Keep the copy hidden"]:index===5?["Tell Daria the identity truth","Keep the secret for now"]:["Preserve the evidence chain","Protect the ally first"];
 overlay.innerHTML='<div style="max-width:440px;width:100%;background:#0c1523;border:1px solid #61738b;border-radius:14px;padding:24px;color:#e8edf5"><div style="color:#9aabc0;font-size:12px">STORY DECISION</div><h2>'+m.steps[step][3]+'</h2>'+opts.map((o,i)=>'<button data-choice="'+i+'" style="display:block;width:100%;margin:8px 0;text-align:left">'+o+'</button>').join("")+'</div>';
 document.body.append(overlay);overlay.querySelectorAll("button").forEach(b=>b.onclick=()=>{choices[index]=Number(b.dataset.choice);overlay.remove();choiceOpen=false;if(index===11){complete=true;persist();showEnding()}else advance()});
}
function showEnding(){
 document.getElementById("bmEnding")?.remove();
 const names=["The Law","The Family","Blood Money","The Ghost"];
 const endings=[
 "At dawn, Mikhail hands the original ledger and Alexei's case file to an honest prosecutor. The cartel Don's network faces public trial. Mikhail gives Daria his real name and accepts that justice cannot restore Elena, Anya or the detective's family.",
 "Sergei and the surviving Orlovs disappear before the raids. Mikhail destroys the copy that could expose them, but Anya's truth is buried with the family. Daria walks away, knowing the man beside her chose blood over the badge.",
 "Mikhail rejects the courtroom and settles the score himself. The cartel Don is gone, but the evidence is burned and the city gets no trial. Mikhail leaves Novigrad with revenge fulfilled and his old life waiting for him.",
 "Mikhail releases the complete proof anonymously, including the records that expose his borrowed identity. The cartel Don's network collapses; Mikhail vanishes before either family or police can claim him."
 ];
 const selected=Math.max(0,Math.min(3,Number(choices[11])||0)),el=document.createElement("div");
 el.id="bmEnding";el.style.cssText="position:fixed;inset:0;z-index:11;display:grid;place-items:center;background:#02060df2;padding:20px";
 el.innerHTML='<div style="max-width:480px;background:#0c1523;border:1px solid #61738b;border-radius:14px;padding:26px;color:#e8edf5"><div style="color:#9aabc0;font-size:12px">BLOOD MONEY · CAMPAIGN END</div><h1 style="font-size:34px;margin:12px 0">'+names[selected]+'</h1><p style="line-height:1.6">'+endings[selected]+'</p><button id="bmCredits">VIEW CREDITS</button><button id="bmReplay" style="background:#26364a;margin-left:8px">REPLAY CAMPAIGN</button></div>';
 document.body.append(el);
 document.getElementById("bmCredits").onclick=()=>{el.querySelector("p").textContent="BLOOD MONEY · A story about identity, family, truth and the cost of revenge."};
 document.getElementById("bmReplay").onclick=()=>{el.remove();startNew()};
}
function scene(){return palettes[index]}
function drawEnvironment(ctx){
const p=palettes[index];ctx.save();ctx.globalAlpha=.9;
if(index===1){for(let i=0;i<9;i++){const x=80+i*190,y=930+(i%2)*28;ctx.fillStyle=i%2?"#76503a":"#365b62";ctx.fillRect(x,y,88,44);ctx.fillStyle="#d4a75e";ctx.fillRect(x+5,y-8,78,10);ctx.fillStyle="#f0d7a6";ctx.font="bold 10px Arial";ctx.fillText("MARKET",x+18,y+25)}}
if(index===2){ctx.strokeStyle="#687983";ctx.lineWidth=9;for(const y of [150,245,340]){ctx.beginPath();ctx.moveTo(70,y);ctx.lineTo(1730,y);ctx.stroke()}ctx.strokeStyle="#b3bec4";ctx.lineWidth=2;for(let x=90;x<1730;x+=42){ctx.beginPath();ctx.moveTo(x,132);ctx.lineTo(x,358);ctx.stroke()}}
if(index===3){for(let i=0;i<5;i++){ctx.fillStyle="#49352e";ctx.fillRect(130+i*310,160,170,92);ctx.fillStyle="#c58a53";ctx.fillRect(130+i*310,160,170,12);ctx.fillStyle="#f0c88a";ctx.fillRect(150+i*310,185,35,38);ctx.fillRect(205+i*310,185,35,38)}}
if(index===4||index===5||index===10){for(let i=0;i<7;i++){ctx.fillStyle="#263d50";ctx.fillRect(110+i*235,125,150,18);ctx.fillStyle="#82a8bb";ctx.fillRect(110+i*235,143,150,5);ctx.fillStyle="#0b111a";ctx.fillRect(120+i*235,175,130,60)}}
if(index===6||index===7){for(let i=0;i<7;i++){ctx.fillStyle="#4a3530";ctx.fillRect(100+i*230,110,145,18);ctx.fillStyle="#bd8150";ctx.fillRect(100+i*230,128,145,5)}}
if(index===8){for(let i=0;i<6;i++){ctx.fillStyle="#707b82";ctx.fillRect(100+i*260,130,18,780);ctx.fillStyle="#b7c0c5";ctx.fillRect(122+i*260,150,95,8)}}
if(index===9){for(let i=0;i<8;i++){ctx.fillStyle=i%2?"#8e4b35":"#4c385e";ctx.fillRect(90+i*205,100,120,26);ctx.fillStyle=p.accent;ctx.globalAlpha=.75;ctx.fillRect(100+i*205,126,100,4);ctx.globalAlpha=.9}}
if(index===11){ctx.fillStyle="#102b3b";ctx.fillRect(0,1040,1800,160);ctx.fillStyle="#36738a";ctx.globalAlpha=.45;for(let i=0;i<12;i++)ctx.fillRect(i*160,1060+(i%3)*25,100,3);ctx.globalAlpha=.9;for(let i=0;i<7;i++){ctx.fillStyle="#39434c";ctx.fillRect(110+i*235,930,120,18)}}
ctx.restore();
}
function render(ctx,cx,cy){if(complete)return;const s=current().steps[step];if(!s)return;const x=s[1]-cx,y=s[2]-cy;ctx.save();ctx.strokeStyle=s[0]==="choice"?"#d58cff":"#58d7f4";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,25+Math.sin(performance.now()/220)*4,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#eaf8ff";ctx.font="bold 12px Arial";ctx.fillText(s[3],x-ctx.measureText(s[3]).width/2,y-36);ctx.restore()}
window.BM_CAMPAIGN={enter,startNew,interact,render,scene,drawEnvironment};
})();