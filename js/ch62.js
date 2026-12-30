/* Chapter sixty-two: two ribbons. A wedding, a trial, and a voice that has remembered your name.
   Words: Rocky Malloy. Story: Dez Fontaine. Cast and props: js/early.js. Pays off: the licence, what you said about biting, the well. */
CHAPTER({id:'c62',events:[
{id:'c62.wedding',on:'mark',at:'ra_c62.wedding',npc:{who:'loom',spot:'town',hint:'Tabitha Loom is getting married in four minutes, and she has no best man, no ring, and an aunt.'},if:{rib:[2,6]},gap:130,
 cast:{loom:[.35,-.55],knott:[-.4,-.55],grizel:[2.1,.2],me:[-1.6,.15],lead:[-2.5,.8]},do:[
  ['say','loom',['You! Do you own a clean shirt? Never mind! You are the best man!'],[['prop','arch',0,-1.15],['prop','cake',1.95,-1,.62],['prop','table',1.95,-1,1],['tone','loom','cross'],['cam','two','loom','me'],['do','loom','bigpoint',1100]]],
  ['say','knott',['We had one. He has gone up a tree. He says that he is staying there until my aunt has gone home.'],[['tone','knott','scared'],['cam','face','knott','loom'],['do','knott','gulp',900]]],
  ['say','grizel',['I heard that.'],[['cam','face','grizel','knott'],['snd','thunder'],['tone','grizel','cross'],['turn','grizel','knott']]],
  ['say','loom',['That is Aunt Grizel. She has objected at eleven weddings. She has WON at nine.'],[['cam','two','grizel','loom']]],
  ['say','loom',['All you have to do is hold the rings, and look pleasant. Here. Two rings. Do not lose them.'],[['cam','two','loom','me'],['do','loom','offer',1500]]],
  ['wait',0,[['do','me','offer',1200],['wait',500],['cam','lead','lead','loom'],['do','lead','sniff',800],['wait',500],['do','lead','joy',900],['snd','up'],['wait',700]]],
  ['say','',['You had two rings. You have now got one ring. {lead} is sitting with its mouth very firmly shut, and it is looking at the bride with enormous respect.'],[['cam','lead','lead','loom'],['do','me','take',1300,{beat:300}]]],
  ['ask','loom',['Dearly beloved, and so on. Rings, please.'],[
    ['Own up',[['flag','ev_wed',1],['say','loom',['It has eaten the... how long does it take?'],[['cam','face','loom','lead'],['do','loom','doubletake',1500]]],['say','knott',['I had a dog that ate a watch. You could hear it. We were never late.'],[['do','knott','shrug',1000]]]]],
    ['Use a soul ring',[['flag','ev_wed',2],['say','',['You put a soul ring on the end of his finger. There is a small flash. Alfred Knott makes a noise like a kettle, and then he is quite all right.'],[['snd','chime'],['cam','face','knott','me'],['do','knott','take',1200],['puff','knott']]],['say','knott',['I feel... caught. I feel lovely.'],[['heart','knott']]]]],
    ['Hug {lead} round the middle, hard',[['flag','ev_wed',3],['wait',0,[['cam','two','me','lead'],['do','me','windup',900],['wait',600],['do','lead','take',1100],['snd','clang'],['wait',700]]],['say','',['There is a noise. The ring goes past the bride, past the groom, and into the cake. It is generally agreed to have been a good shot.'],[['cam','wide'],['do','loom','leapjoy',900]]]]]]],
  ['say','loom',['Good. Fine. Go on. If anybody here knows any reason why we should not be married...'],[['cam','two','loom','knott'],['face','loom','']]],
  ['wait',0,[['cam','face','grizel','loom',{mv:'push'}],['wait',900],['do','grizel','brag',1200],['snd','stab']]],
  ['say','grizel',['I have a list.'],[['cam','low','grizel']]],
  ['say','knott',['Auntie. Please. Say it with monsters.'],[['cam','two','knott','grizel'],['do','knott','plead',1500]]],
  ['fight',{who:'grizel',types:['Magic','Dark'],count:3,d:0,tier:1},
    [['say','grizel',['Hm. You hit like somebody who wants there to be cake.','I withdraw the list. All but the bit about his feet.'],[['tone','grizel','calm'],['do','grizel','nod',1200]]],['give',{coins:260,tonic:1}]],
    [['say','grizel',['Ten. That is TEN.','...Oh, look at their faces. Go on, then. Get married. I shall have it down as nine and a half.'],[['tone','grizel','calm'],['do','grizel','facepalm',1200,{beat:400}]]],['give',{coins:120,tonic:2}]]],
  ['wait',0,[['music','town'],['cam','two','loom','knott',{mv:'arc'}],['walk','knott',[-.12,-.6],{}],['heart','loom'],['heart','knott'],['snd','chime'],['do','me','cheer',1300],['do','lead','leapjoy',1200]]],
  ['say','',['They are married. The best man has come halfway down the tree. Aunt Grizel is crying, and has told everybody that it is an onion.'],[['cam','wide'],['do','grizel','slump',1300]]],
  ['ask','loom',['You have to make a speech. It is the law.'],[
    ['"Be kind, and keep some food back"',[['say','loom',['That is the best one that I have ever heard. Alfred, write it down. Put it on the dog.'],[['do','loom','leapjoy',900]]],['give',{ring:4}]]],
    ['"I met you both nine minutes ago"',[['say','knott',['And look how much has happened!'],[['do','knott','laughfit',1500]]],['give',{ring:4}]]],
    ['Burst into tears',[['say','grizel',['There. There. Have half of my onion.'],[['do','me','slump',1600],['walk','grizel',[-.95,.4],{}],['do','grizel','offer',1300],['cam','two','grizel','me']]],['give',{ring:4}]]]]],
  ['say','loom',['Take some cake. Take the end with the ring in it, if you find it. We have got to go. We are late for the rest of our lives.'],[['cam','face','loom','me'],['do','loom','wave',1200]]],
  ['wait',0,[['out','loom',[-6,-1.6],{run:1,go:1}],['out','knott',[-6.4,-1.2],{run:1,go:1}],['cam','wide'],['do','me','wave',1300],['wait',1500]]],
  ['give',{tonic:2}],['music','auto']]},

{id:'c62.trial',on:'mark',at:'ra_c62.trial',npc:{who:'pellow',spot:'stadium',hint:'Constable Pellow has arrested your monster. He is very sorry. He has built it a small fence.'},if:{rib:[2,6],has:['c60.licence']},gap:140,
 cast:{pellow:[-.05,-1.45],plum:[2.15,-1.3,'lead'],me:[-1.6,.6],lead:[-.45,-.05,'plum']},do:[
  ['say','plum',['All rise. Oh. You are all standing. All stay as you are.'],[['prop','judge',1.72,-1,-.85],['prop','dock',-.45,-.05,1.35],['tone','plum','old'],['cam','wide'],['snd','gong']]],
  ['say','plum',['Justice Hortensia Plum. This is the case of Everybody against {lead}. Constable, what is it supposed to have done?'],[['cam','face','plum','lead']]],
  ['say','pellow',['Loitering, Your Honour. With teeth.','Also one pie, one washing line, eleven socks, and a dirty look, given to me, on Thursday.'],[['tone','pellow','proud'],['cam','face','pellow','plum'],['do','pellow','count',1700]]],
  ['say','',['{lead} has got its paws up on the rail. It looks as if it has been in front of a judge before, and has got off.'],[['cam','face','lead','plum'],['stance','lead','ease'],['do','lead','look',1300]]],
  ['ask','plum',['Who speaks for the prisoner? You? What are you, the brother?'],[
    ['"It was hungry, Your Honour"',[['flag','ev_trial',1],['say','plum',['We are all hungry. I have been hungry since nineteen... since I was a girl. I did not eat a washing line.'],[['do','plum','shrug',1200]]]]],
    ['"It was never there"',[['flag','ev_trial',2],['say','pellow',['It was. I have got its... I have got Evidence!'],[['do','pellow','bigpoint',1100],['in','proof',[5,1.3],[.6,1.15],{run:1}]]],['say','',['Evidence waves at {lead}. {lead} waves back.'],[['cam','wide'],['do','proof','wave',900],['do','lead','wave',900]]]]],
    ['"Look at its face"',[['flag','ev_trial',3],['say','',['She looks. {lead} does something with its eyes. They get bigger. There did not seem to be room for that.'],[['cam','face','lead','plum',{mv:'push'}],['do','lead','plead',1600],['snd','heart'],['wait',700]]],['say','plum',['Stop it. Tell it to stop that. It is contempt.'],[['cam','face','plum','lead'],['do','plum','gulp',900]]]]]]],
  ['say','plum',['I see from the form that it has a licence. "This one is all right." Signed by you, Constable.'],[['cam','two','plum','pellow']]],
  ['say','pellow',['That was before the SOCKS.'],[['cam','face','pellow','plum'],['do','pellow','slump',1100]]],
  ['ask','plum',['One last question, and the prisoner will answer it for itself. Did you eat the pie?'],[
    ['Nod its head for it',[['wait',0,[['walk','me',[-1.1,.65],{}],['do','lead','nod',1100],['cam','face','lead','plum'],['wait',800]]],['say','plum',['An honest animal! I have been in this chair for thirty years, and I have never once seen a head go up and down.'],[['cam','face','plum','lead'],['do','plum','take',1200]]],['flag','ev_plea',1]]],
    ['Shake its head for it',[['wait',0,[['walk','me',[-1.1,.65],{}],['do','lead','no',1100],['cam','face','lead','plum'],['wait',900]]],['say','',['A small piece of crust falls out.'],[['snd','tap'],['cam','two','lead','plum'],['do','me','facepalm',1300,{beat:500}]]],['flag','ev_plea',2]]],
    ['Let it speak',[['wait',0,[['mood','dread'],['cam','face','lead','plum',{mv:'push'}],['wait',1300],['snd','whisper'],['do','plum','lean',1500],['wait',900]]],['say','',['It leans over the rail, and it whispers to her. It takes some time. You cannot hear it. Nobody else seems to think that this is odd.'],[['cam','two','plum','lead']]],['say','plum',['...Is that so.','Yes. Yes, I do remember her. She had a yellow coat. How did you...'],[['cam','face','plum','lead'],['tone','plum','sad'],['do','plum','slump',1500]]],['mood','calm'],['flag','ev_plea',3]]]]],
  ['say','plum',['?ev_plea=1|Guilty! And I like it very much. One pie, to be paid back. By you. With interest. The interest is another pie.','?ev_plea=2|Guilty! Of the pie, and of being a bad liar. I would have let it off for a good one.','?ev_plea=3|Not guilty. No. Do not ask me why, Constable. Take down that silly fence. I am going to go and sit in my garden.'],[['snd','clang'],['cam','face','plum','me'],['do','plum','stomp',900]]],
  ['say','pellow',['There has got to be a fight. It says so. "In cases of pie."'],[['cam','two','pellow','me'],['act','pellow','shrug',1000]]],
  ['fight',{who:'pellow',types:['Normie','Water'],count:3,d:-1},
    [['say','pellow',['That is that, then. The law has been... well, it has been here. We all saw it.'],[['do','pellow','bow',1200]]],['give',{coins:240,tonic:1}]],
    [['say','pellow',['Oh, well done, Evidence! That is two! That is two in a ROW!','Would you mind if I had this framed? It is only that my mother is coming.'],[['do','pellow','leapjoy',1100]]],['give',{tonic:2,coins:90}]]],
  ['rel','pellow',1],
  ['say','pellow',['No hard feelings. It is only that you have got to arrest somebody now and then, or they take away the hat.'],[['tone','pellow','calm'],['cam','face','pellow','me']]],
  ['say','',['You find eleven socks in your bag that night, washed, in pairs, with one over. {lead} is very interested in something else.'],[['strike'],['cam','lead','lead','pellow'],['do','lead','strut',1400]]]]},

{id:'c62.well',on:'sleep',if:{rib:[2,6],has:['ev_well']},gap:20,pri:42,
 cast:{me:[-1.3,.65],lead:[.25,.1]},do:[
  ['say','',['You wake up in the middle of the night. You do not know why. The house is quiet, and then you do know why. It is TOO quiet. {lead} is not snoring.'],[['mood','dread'],['snd','drone'],['prop','table',1.15,.1,.6],['prop','jug',1.05,.1],['turn','lead',[1.2,.1]],['cam','side','me'],['do','me','listen',2300]]],
  ['wait',0,[['cam','two','lead','me'],['stance','lead','ease'],['wait',900]]],
  ['say','',['It is sitting at the little table, with its nose against a jug of water. It is talking to the jug.'],[['turn','lead',[1.2,.1]],['cam','lead','lead',{own:1}],['do','lead','lean',1700]]],
  ['say','',['?ev_well=1|"No," it is saying, very low. "No, I know what the name is. They told ME first."','?ev_well=2|"No," it is saying, very low. "Not the constable. I KNOW that it is not the constable. It was a joke. They make those."','?ev_well=3|"No," it is saying, very low. "You were told not to talk. You were told in the winter, and you were told again."'],[['snd','whisper'],['turn','lead',[1.2,.1]],['cam','two','lead','me']]],
  ['say','',['"Because it is MINE," it says.'],[['turn','lead',[1.2,.1]],['cam','lead','lead',{own:1,mv:'push'}],['snd','joint'],['do','me','shrinkback',1700]]],
  ['ask','',['A board creaks under your foot.'],[
    ['"{lead}?"',[['flag','ev_jug',1],['wait',0,[['do','lead','doubletake',1500],['cam','face','lead','me'],['wait',1200]]],['say','',['It turns round. It gives a small, bright, ordinary sort of a bark. It has never barked before. It does not really have the mouth for it.'],[['do','lead','joy',900],['cam','two','lead','me']]]]],
    ['Go back to bed, and shut your eyes',[['flag','ev_jug',2],['wait',0,[['walk','me',[-1.4,.2],{}],['do','me','yawn',1500],['cam','high','me'],['wait',900]]],['say','',['You lie very still. After a while something heavy gets on to the end of the bed. It turns round three times. It puts its chin on your feet, and it sighs, and it goes to sleep before you do.'],[['fade',1]]]]]]],
  ['say','',['In the morning the jug is empty, and has been put away on a high shelf, with its handle to the wall.'],[['mood','calm'],['fade',0],['strike'],['prop','table',1.15,.1,.6],['cam','wide']]],
  ['give',{revive:1}]]}
]});
