/* Words for the monster queens, and small talk for your own team. Pick one at random, then fill in {q} and {n}:
     line.replace(/\{q\}/g,name).replace(/\{n\}/g,count)
   {q} is the queen's name. {n} is a count of two or more, and only appears in orderSwarm, orderEggs, swarmBeaten and courtScared.
   Her voice (show it as speech, with her name on the box): queenNotice, orderSwarm, orderEggs, swarmBeaten, queenLoses, queenWins, queenSealed, queenJoins.
   Narrator (toast or battle line): queenSeen, courtScared, queenIgnored, queenBattle, monster, ringTaunt. */
const LINES={
  queenSeen:[
    'The grass ahead is bowing. {q} is in it.',
    'Every wild monster here is facing the same way. So is {q}, but better.',
    '{q} is holding court. A beetle has been made a duke.',
    'Somebody has swept this meadow. {q} must be home.',
    'You hear applause. {q} has sat down.',
    'That is {q}. Two monsters carry her shade. A third carries the spare.',
    '{q} is having her portrait drawn in the mud. She has sent it back twice.',
    'The wild ones have formed a queue. {q} is at the front of it, being the reason.'],
  queenNotice:[
    'You are standing in my view. You may now be part of it. Briefly.',
    'Who let that in? Never mind. Who let that dress itself?',
    'You may approach. Slower. No, that was too slow. Start again.',
    'A visitor. Someone fetch my second-best expression.',
    'I am {q}. You will have questions. I will have a grape.',
    'Did you bow, or did you trip? I shall count it. Do it again.',
    'I smell soup. You have come to me from a place with soup and brought none.',
    'Do not speak. I am deciding what your name is.'],
  orderSwarm:[
    'You {n}. Yes, you. Go and be a problem.',
    'Remove that person. Gently, if it is quicker.',
    'All {n} of you, forward. Whoever trips is a baron no longer.',
    'Charge. No, that way. Honestly. That way.',
    'Bring me the hat. I do not care what is under it.',
    'I would do it myself, but I have just sat down.',
    '{n} of you should do. I do not want it to look as if I tried.',
    'Attack in order of height. We are not animals. Very well, we are. In order of height.'],
  orderEggs:[
    'The court looks thin. {n} eggs, please. By lunch.',
    'You two. Dance. You two. Dance better.',
    '{n} eggs, and I want them all facing me.',
    'I require more subjects. These ones have heard my stories.',
    'Lay something. I shall take the credit and you may take the afternoon.',
    'A nest there, and there. Not there. That is where I am admired.',
    'More eggs. The last ones hatched and immediately had opinions.',
    '{n} eggs by sundown. Round ones. I have been let down before.'],
  swarmBeaten:[
    'All {n}? I had only just learned one of their names.',
    'They were the practice ones. I have better ones. Somewhere.',
    'Get up. You are lying on the good moss.',
    'I see. I shall have to stand. Do you know what you have done?',
    'That was my entire left flank. And my hairdresser.',
    'They fell down on my orders. Just now. I ordered it just now.'],
  queenLoses:[
    'I did not lose. I sat down with great force.',
    'Tell no one. Better, tell everyone I was magnificent up to the end.',
    'This has been a rehearsal. You were adequate.',
    'My crown is on crooked, isn\'t it. Nobody answer that.',
    'You have beaten {q}. Write it down. Spell it properly.',
    'I was fighting with one eye closed. It was the pretty one, too.',
    'I shall be in my nest, being furious in a flattering light.',
    'Fine. You may have the meadow. It clashes with me anyway.'],
  queenWins:[
    'Somebody pick that up and put it near a village.',
    'You may tell people you were beaten by {q}. It is the best thing about you.',
    'Was that all of it? I had cleared the morning.',
    'You fought bravely. I am told. I was looking at my nails.',
    'Next time bring more monsters. And a cushion. For me.',
    'Do stay down. It is the best bow you have done.'],
  queenSealed:[
    'It is small in here. I shall need it larger. And in green.',
    'I was not caught. I have accepted a round room.',
    'There is no throne in here. I will wait.',
    'Carry me level. LEVEL. Thank you.',
    'I have let you do this. Remember that when you tell it.',
    'It echoes. Hello. Oh, that is a lovely voice.'],
  courtScared:[
    'The court leaves in {n} directions. One comes back for its hat.',
    'The duke is first into the bushes. He was a beetle all along.',
    'They scatter. One pretends to be a rock. It is doing quite well.',
    'Nobody carries the shade now. It falls over, slowly, with dignity.',
    'The whole court remembers it left something at home.',
    '{n} loyal subjects look at {q}, look at you, and look for the exit.'],
  queenIgnored:[
    'You creep past {q}. She is telling a story about herself. It is on part four.',
    '{q} did not see you. She would be livid to learn there was something to see.',
    'You slip by while {q} chooses between two identical flowers.',
    'One of the court spots you. You both decide it is not worth the speeches.',
    'You are past. Behind you, {q} asks who is breathing without permission.'],
  queenBattle:[
    '{q} rises. It takes a while. There is a procedure.',
    '{q} hands her grapes to a baron and steps forward.',
    '{q} will see you now.',
    '{q} has removed one earring. The court gasps.',
    '{q} enters the battle and waits for the applause to finish.',
    '{q} cracks her knuckles. It is the first work they have ever done.'],
  queenJoins:[
    'I will join you. You may call it your team if that helps.',
    'My terms: the front of the line, the last of the soup, and no hills.',
    'I do not walk in rain. I do not walk in mud. I will tell you what I do walk in.',
    'I shall need a title. "Queen" is taken. By me. So, that one.',
    'You will wake me at ten. You will wake the others at six, so that it is quiet by ten.',
    'I bring a crown, a temper and no luggage. You will be carrying the luggage.'],
  /* your own monster, by personality (the PERSONA names in act.js) */
  monster:{
    bouncy:[
      'It has been up since four. It would like to show you every one of those hours.',
      'It jumps on the spot until you agree with it. You are not sure about what.',
      'It greets you as if you had been lost at sea. You went to get a tonic.',
      'You say "steady". It has never met the word, but it is thrilled to.',
      'It runs to the tree and back. It has now done this for you eleven times.',
      'It lands on your foot, apologises by hopping, and lands on your foot.'],
    cocky:[
      'It turns so you can see its good side. It turns again. That was also the good side.',
      'It allows one pat. It checks who saw.',
      'It won a fight on Monday. It is still walking like Monday.',
      'It has scratched its own name into a rock. It has spelled it with a crown.',
      'You offer a treat. It accepts, as a prize.',
      'It yawns at a bigger monster, then stands quite close to you.'],
    fierce:[
      'It growls. It leans in. It growls about how nice this is.',
      'It has defeated a bush. It would like you to come and see the bush.',
      'You may scratch its chin. You may not mention it.',
      'It stares at the horizon until the horizon feels bad.',
      'It guards your bag all night. It has bitten the bag twice, to be sure.',
      'It bares every tooth. One has a daisy stuck in it.'],
    sleepy:[
      'It opens one eye, sees that it is you, and spends the eye on something else.',
      'It is listening. It listens best lying down with its eyes shut, snoring.',
      'It has fallen asleep on your hand. You had plans for that hand.',
      'It yawns. You yawn. That is the whole conversation, and it was a good one.',
      'It has found the one patch of sun. It moves with it, like a very slow clock.',
      'You ask if it is ready to go. It turns over, which is a kind of going.'],
    shy:[
      'It hides behind you. You are the one who came to visit it.',
      'It pats your sleeve once, very quickly, and looks at the sky.',
      'It has a present for you. It will be over there. Do not look while it is over there.',
      'It practises roaring when it thinks you are asleep. It is getting better.',
      'It lets you scratch its head. It has been working up to this since Tuesday.',
      'It says something very quietly. You say "what?" It says never mind, in monster.'],
    goofy:[
      'It has a bucket on its head. It wants you to guess who it is.',
      'It is chasing its tail. The tail is ahead on points.',
      'It salutes with the wrong limb. Then with the other wrong limb.',
      'It brings you a stick. It is a whole branch. There is somebody on it.',
      'It has eaten something. It will not say what. Your map is shorter.',
      'It trips over nothing, then goes back to show the nothing who is boss.']
  },
  ringTaunt:[
    'It climbs out and hands you the ring. Politely. That is worse.',
    'It tried the ring on. Not its colour.',
    'It steps out, shakes one leg, and gives the ring two stars.',
    'The ring pops open. It has kept a small piece, to remember you by.',
    'It wears the ring as a hat for a moment. It suits it. It throws it away.',
    'It is out. It left the light on in there.',
    'It leaves by the front. You had not noticed there was a front.',
    'It looks at the ring, then at you, like someone returning soup.']
};
