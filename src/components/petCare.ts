export type PetKind = 'Dog' | 'Cat' | 'Rabbit' | 'Hamster' | 'Guinea pig' | 'Bird' | 'Turtle' | 'Fish';
export type CareActivity = 'idle' | 'playing' | 'running' | 'bathing' | 'eating' | 'treating' | 'sleeping';

export type PetCareAction = {
  id: CareActivity;
  icon: string;
  label: string;
  note: string;
  message: string;
};

export type PetCareProfile = {
  habitat: 'yard' | 'room' | 'turtle' | 'aquarium' | 'cage' | 'aviary';
  foodEmoji: string;
  foodName: string;
  foodShort: string;
  treatEmoji: string;
  treatName: string;
  treatShort: string;
  toyEmoji: string;
  toyName: string;
  restName: string;
  careName: string;
  actions: PetCareAction[];
};

const action = (id: CareActivity, icon: string, label: string, note: string, message: string): PetCareAction =>
  ({ id, icon, label, note, message });

export const PET_CARE: Record<PetKind, PetCareProfile> = {
  Dog: {
    habitat: 'yard', foodEmoji: '🥣', foodName: 'Dog food and fresh water', foodShort: 'dog food',
    treatEmoji: '🦴', treatName: 'Dog biscuit', treatShort: 'dog biscuit',
    toyEmoji: '🎾', toyName: 'Fetch ball', restName: 'Soft dog bed', careName: 'Bath and brush',
    actions: [
      action('running','🎾','Play fetch','Run after a ball','Fetch! Throw it again!'),
      action('playing','🧸','Play together','A favourite toy','This toy is so much fun!'),
      action('eating','🥣','Meal time','Dog food and water','That was a lovely meal!'),
      action('treating','🦴','Dog biscuit','A little dog-safe reward','A biscuit! Thank you!'),
      action('bathing','🫧','Bath time','A gentle wash and brush','Fresh, clean and ready to play!'),
      action('sleeping','💤','Nap time','Curl up in a soft bed','I am having a little nap.'),
    ],
  },
  Cat: {
    habitat: 'room', foodEmoji: '🥣', foodName: 'Cat food and fresh water', foodShort: 'cat food',
    treatEmoji: '🐟', treatName: 'Fishy cat treat', treatShort: 'cat treat',
    toyEmoji: '🎾', toyName: 'Soft play ball', restName: 'Cosy cat cushion', careName: 'Gentle grooming',
    actions: [
      action('running','🎾','Chase the ball','Roll a soft ball for the cat','I love chasing my little ball!'),
      action('playing','🪶','Feather play','A feather wand or toy mouse','I love chasing that feather!'),
      action('eating','🥣','Meal time','Cat food and water','Purr… that was tasty!'),
      action('treating','🐟','Fishy cat treat','A crunchy cat-safe treat','A special treat just for me!'),
      action('sleeping','💤','Nap time','Curl up on a cosy cushion','Wake me when it is playtime.'),
      action('idle','🌿','Explore','Stretch, look around and play','I am having a curious little look around.'),
    ],
  },
  Rabbit: {
    habitat: 'cage', foodEmoji: '🌿', foodName: 'Hay and leafy greens', foodShort: 'hay and leafy greens',
    treatEmoji: '🥕', treatName: 'A tiny rabbit-safe treat', treatShort: 'a tiny rabbit-safe treat',
    toyEmoji: '🕳️', toyName: 'Cardboard tunnel', restName: 'Soft hay resting corner', careName: 'Gentle brushing',
    actions: [
      action('playing','🕳️','Tunnel time','Hop through a safe tunnel','Hop, hop! Another trip through the tunnel!'),
      action('eating','🌿','Hay and greens','Hay, leafy greens and water','Munch, munch. Thank you!'),
      action('treating','🥕','Little treat','A tiny rabbit-safe reward','A little treat!'),
      action('sleeping','💤','Rest corner','Settle into a soft hay bed','Time for a quiet rest.'),
      action('idle','🌱','Explore','Sniff and hop around safely','There is so much to explore!'),
    ],
  },
  Hamster: {
    habitat: 'cage', foodEmoji: '🌾', foodName: 'Hamster food and fresh water', foodShort: 'hamster food',
    treatEmoji: '🥕🥒🌿', treatName: 'Fresh hamster-safe veggie mix', treatShort: 'veggie mix',
    toyEmoji: '🛞', toyName: 'Exercise wheel and tunnel', restName: 'Bedding nest', careName: 'Refresh the bedding',
    actions: [
      action('playing','🛞','Exercise wheel','Run on the hamster wheel','Round and round I go!'),
      action('eating','🌾','Meal time','Hamster food and water','A little meal for me!'),
      action('treating','🥕🥒','Fresh veggie mix','A little mix of hamster-safe vegetables','Crunch, crunch!'),
      action('sleeping','💤','Burrow and nap','Tuck into a soft bedding nest','I am cosy in my nest.'),
      action('idle','🌱','Explore','Sniff through the bedding','What is hiding over here?'),
    ],
  },
  'Guinea pig': {
    habitat: 'cage', foodEmoji: '🌿', foodName: 'Hay and guinea pig pellets', foodShort: 'hay and guinea pig pellets',
    treatEmoji: '🫑', treatName: 'A small pepper piece', treatShort: 'a small pepper piece',
    toyEmoji: '🧸', toyName: 'Hidey house and tunnel', restName: 'Soft fleece hideaway', careName: 'Refresh the hay',
    actions: [
      action('playing','🧸','Tunnel time','Explore a hidey house and tunnel','Squeak! I found another cosy spot!'),
      action('eating','🌿','Hay and pellets','Fresh hay, guinea pig pellets and water','Munching my hay!'),
      action('treating','🫑','Pepper treat','A small pepper piece','A crunchy little treat!'),
      action('sleeping','💤','Cosy rest','Settle into a fleece hideaway','I feel safe and cosy.'),
      action('idle','🌱','Explore','Wander around the enclosure','Squeak, squeak! What is that?'),
    ],
  },
  Bird: {
    habitat: 'aviary', foodEmoji: '🌾', foodName: 'Bird pellets or seed mix and fresh water', foodShort: 'bird food',
    treatEmoji: '🍓', treatName: 'A bird-safe fruit bite', treatShort: 'a bird-safe fruit bite',
    toyEmoji: '🔔', toyName: 'Swing and hanging bell', restName: 'Perch and covered rest spot', careName: 'Gentle mist bath',
    actions: [
      action('playing','🔔','Swing and play','A perch, swing or hanging bell','Tweet! I love my little swing!'),
      action('eating','🌾','Meal time','Bird food and fresh water','Chirp! Time for a meal.'),
      action('treating','🍓','Fruit treat','A small bird-safe fruit bite','A sweet little treat!'),
      action('bathing','💦','Misty bath','A gentle bird bath or mist','Fluff, shake, splash!'),
      action('sleeping','💤','Quiet perch','Settle down for a rest','Time to tuck my head in.'),
      action('idle','🌿','Explore','Hop and flutter around the perch','I am looking around my little home.'),
    ],
  },
  Turtle: {
    habitat: 'turtle', foodEmoji: '🥬', foodName: 'Leafy greens and turtle food', foodShort: 'leafy greens and turtle food',
    treatEmoji: '🌱', treatName: 'An approved turtle treat', treatShort: 'an approved turtle treat',
    toyEmoji: '🪨', toyName: 'Basking rock and plants', restName: 'Warm basking rock', careName: 'Clean the habitat',
    actions: [
      action('playing','🪨','Explore the habitat','Wander around rocks and plants','Slow steps, lots to discover.'),
      action('eating','🥬','Greens and turtle food','Leafy greens and suitable turtle food','A good meal at my own pace.'),
      action('treating','🌱','Turtle-safe treat','A small approved treat','A special little bite!'),
      action('sleeping','💤','Basking rest','Rest on a warm, safe basking spot','I am resting in my warm spot.'),
      action('idle','🌿','Explore','Move between the water and basking area','I am exploring my little habitat.'),
    ],
  },
  Fish: {
    habitat: 'aquarium', foodEmoji: '🐠', foodName: 'Fish flakes or species-appropriate pellets', foodShort: 'fish flakes',
    treatEmoji: '🦐', treatName: 'A tiny fish-safe treat', treatShort: 'a tiny fish-safe treat',
    toyEmoji: '🫧', toyName: 'Bubbles and aquarium plants', restName: 'Quiet spot among the plants', careName: 'Fresh, clean aquarium water',
    actions: [
      action('playing','🫧','Chase bubbles','Swim through bubbles and plants','Swish, swish! Catch those bubbles!'),
      action('eating','🐠','Feeding time','Fish flakes or suitable pellets','A little food, then back to swimming.'),
      action('treating','🦐','Fish-safe treat','A tiny suitable aquatic treat','A special little snack!'),
      action('sleeping','💤','Quiet swim','Rest among the aquarium plants','I am settling down in my aquarium.'),
      action('idle','🌿','Explore aquarium','Swim around the plants and rocks','There is a new corner to explore!'),
    ],
  },
};

export const getPetCare = (type: PetKind): PetCareProfile => PET_CARE[type] || PET_CARE.Cat;
