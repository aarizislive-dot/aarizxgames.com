// Lens line-up, gameplay reel, YouTube channel grid, ball pit, contact.
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Snapchat: all-time views in millions, My Lenses dashboard, 2 January 2027
const lenses = [
  ['My Fate Squad', 541.50, 'fate-squad'],
  ['FAAA! Meme', 151.82, 'faaa'],
  ['My Fate Play', 148.64, 'fate-play'],
  ['Cut The Lemon', 76.93, 'lemon'],
  ['Juice and Straws', 68.64, 'juice']
];
const snapUrl = id => `https://www.snapchat.com/lens/${id}`;
$('lineup').innerHTML = lenses.map(([n, p, f]) => `<li style="--k:${Math.sqrt(p/lenses[0][1]).toFixed(4)}"><img class="art" src="img/snap/${f}.webp" width="720" height="720" alt=""><strong>${n}</strong><span>${Math.floor(p)} million views</span></li>`).join('');

// Gameplay reel: file, name, all-time Snapchat views in millions (for the games that show a number), Lens id.
const reel = [
  ['cut-the-lemon', 'Cut The Lemon', 76, 'f4bdffe5045346399b6a04d28129d7e3'],
  ['juice-and-straws', 'Juice and Straws', 68, 'd8c0431894874a1ea2fc73f67266ce0a'],
  ['smash-all-eggs', 'Smash All Eggs', 22, '6f42975b457f46aa86fa23c5e54daed0'],
  ['grab-the-sushi', 'Grab The Sushi', 21, 'dff9698461d9401885d5ca518c476a11'],
  ['match-the-outfit', 'Match The Outfit', 17, '6665cd9fc11c493faa16e26d61ea5306'],
  ['light-battle-ar', 'Light Battle AR', 11, '108cb9dcb1884711a88d08ae21b8cfa2'],
  ['spicy-dumpling', 'Spicy Dumpling', 3, '2f6b29ec8e894cda8026f24800d7937e'],
  ['popcorn-pop', 'Popcorn Pop', 0, 'a1152891fe9c4df6be26b3f37fd1e53b'],
  ['bear-vs-croc', 'Grizzly Fight', 0, '710eb51886f4440d9b245c6bb38a62ab'],
  ['rubber-band-iq', 'Rubber Band IQ', 0, 'ace2115b1a94484e81c4674202b33ec6'],
  ['panda-vs-bees', 'Panda vs Bees', 0, 'c1d06541b1c045b2a015c619112fa3dd'],
  ['match-the-legs', 'Match The Legs', 0, ''],
  ['melon-blaster', 'Melon Blaster', 0, '87716a2a489a4916a3c5f1049b0cc9d4'],
  ['steal-the-cookie', 'Steal The Cookie', 0, '92062a8f4d804ac3a151c5cb745dd5f4'],
  ['pets-go-home', 'Pets Go Home', 0, ''],
  ['catch-the-thief', 'Catch The Thief', 0, '946dfba217a2432ba90f637bfeb3408a'],
  ['fish-evolution', 'Fish Evolution', 0, 'b086cea6ebdf400aa554702443f5a4aa'],
  ['buff-mouse', 'Buff Mouse', 0, 'ad0129340eac43dcaf4aa481e9aa696c'],
  ['save-the-fish', 'Save The Fish', 0, '1b2b0a2750174217af5daaa81f69c101'],
  ['arrow-masters', 'Arrow Masters', 0, '6c38328b1b3247f2ab0ee39e10fbc44b']
];
const box = $('reel');
box.innerHTML = reel.map(([f, n, p, id]) => `<li><video src="v/${f}.mp4" poster="v/${f}.webp" muted loop playsinline preload="none" ${calm ? 'controls' : ''} aria-label="${n} gameplay"></video><p>${n}</p>${p ? `<span>${p} million views</span>` : ''}${id ? `<a class="open" href="${snapUrl(id)}" target="_blank" rel="noopener"><img src="img/snapchat.svg" width="22" height="22" alt="">Open in Snapchat</a>` : ''}</li>`).join('');
const playing = new IntersectionObserver(es => { for (const e of es) { if (calm) continue; if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause() } }, {threshold: .35});
document.querySelectorAll('video').forEach(v => playing.observe(v));
if (calm) $('trailer').controls = true;
const step = d => box.scrollBy({left: d*Math.max(1, Math.floor(box.clientWidth/box.children[0].offsetWidth) - 1)*(box.children[1].offsetLeft - box.children[0].offsetLeft), behavior: calm ? 'auto' : 'smooth'});
const ends = () => { $('prev').disabled = box.scrollLeft < 8; $('next').disabled = box.scrollLeft > box.scrollWidth - box.clientWidth - 8 };
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
box.addEventListener('scroll', ends, {passive: true}); ends();
box.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1) } });

// YouTube: name, views, videos made, effect id. Effect Maker dashboard, 2 January 2027.
const fx = [["Sleep Swap IQ", 441143710, 284477, "6b1d73a9-0000-25e6-a3b1-3c286d4e684e"],
  ["Make Him Rich", 146353034, 185178, "6b1c5dc5-0000-27ca-81ab-240588800204"],
  ["Bear vs Croc", 70063851, 48649, "6b2ae124-0000-287e-a051-2405887386dc"],
  ["School Couple IQ", 42106108, 92682, "6b2050b0-0000-2736-9e42-240588823824"],
  ["Juice and Straws Game", 41631620, 46857, "6b1d736b-0000-25e6-a3b1-3c286d4e684e"],
  ["Paint The Santa", 35922831, 60900, "6b1d7317-0000-25e6-a3b1-3c286d4e684e"],
  ["Car Swap IQ", 29221609, 36438, "6b2993ee-0000-2cbd-b45b-089e082d7520"],
  ["Paint The Christmas Tree", 27184049, 57264, "6b1e186b-0000-280d-a865-24058881a658"],
  ["Sushi Showdown", 27950244, 47381, "6b1c69fa-0000-2a75-8f02-240588823824"],
  ["Pet Couple IQ", 12318845, 34335, "6b259c94-0000-29ef-b805-240588814c5c"],
  ["Cake Swap IQ", 10094995, 6782, "6b2995a5-0000-2097-abe0-240588799e18"],
  ["Christmas Couple IQ", 7800008, 11700, "6b205058-0000-295d-97bf-3c286d4e684e"],
  ["Save The Eggs IQ", 8195592, 15341, "6b1f6713-0000-2598-a76c-14c14ef00bc8"],
  ["Breakfast Couple IQ", 7372741, 11707, "6b205e8f-0000-2217-96a6-240588814c5c"],
  ["Ball Paint IQ", 6487996, 5949, "6b1c5d7f-0000-27ca-81ab-240588800204"],
  ["Slice The Melon", 6086163, 9709, "6b1c6e86-0000-2bc1-809a-24058876c160"],
  ["Space Couple IQ", 6125164, 14757, "6b26af2b-0000-2cca-a7db-24058873d7d8"],
  ["Nut Couple IQ", 5211781, 9841, "6b25a073-0000-2148-8bf7-14c14ef00bc8"],
  ["Bird Couple IQ", 3987772, 10435, "6b259c79-0000-202f-9c67-2405887d63f0"],
  ["Farm Couple IQ", 4003134, 7831, "6b259cca-0000-28f3-af44-240588712c5c"],
  ["Juice Couple IQ", 3471580, 4951, "6b205074-0000-20bc-b212-14c14ef00bc8"],
  ["Perfect Pairs Couple IQ", 2307270, 3073, "6b205061-0000-2643-9557-d4f547e82bf8"],
  ["Robot Couple IQ", 1848073, 2995, "6b25a164-0000-203e-a64e-24058881a658"],
  ["Baby Couple IQ", 1396651, 835, "6b2af340-0000-2848-aaca-2405887d63f0"],
  ["Chair Swap IQ", 2574271, 2526, "6b298a52-0000-2418-9a34-2405887d63f0"],
  ["Umbrella Swap IQ", 1379071, 1920, "6b298ec9-0000-2eb1-bbd0-3c286d4e684e"],
  ["Phone Swap IQ", 515011, 487, "6b2ae0ff-0000-2ac3-87ab-240588814c5c"],
  ["Blanket Swap IQ", 507681, 509, "6b2ae0a6-0000-287e-a051-2405887386dc"],
  ["Burger Swap IQ", 360592, 420, "6b2ade21-0000-288e-ac44-089e082d7520"],
  ["Ice Cream Swap IQ", 323059, 428, "6b298ef4-0000-2eb1-bbd0-3c286d4e684e"],
  ["Pet Swap IQ", 637412, 1171, "6b2aee4c-0000-25ec-86a8-240588799e18"],
  ["Hammock Swap IQ", 226969, 200, "6b2b0295-0000-287e-a051-2405887386dc"],
  ["Skateboard Swap IQ", 169873, 290, "6b2af875-0000-22a2-b102-24058881a658"],
  ["Paint The Elf", 5256467, 10610, "6b1f66f9-0000-2598-a76c-14c14ef00bc8"],
  ["Paint The Snowman", 2179246, 4173, "6b1c531f-0000-216d-85a9-30fd3812b08c"],
  ["Paint The Unicorn", 1270920, 2069, "6b259ca2-0000-29ef-b805-240588814c5c"],
  ["Paint The Penguin", 551214, 1251, "6b1e186a-0000-280d-a865-24058881a658"],
  ["Paint The Astronaut", 500120, 922, "6b1c58f7-0000-2fd6-97dc-240588814c5c"],
  ["Paint The Reindeer", 546097, 1060, "6b1e186c-0000-280d-a865-24058881a658"],
  ["Paint The Polar Bear", 489239, 1096, "6b1c5dda-0000-2a8e-ae77-3c286d4ee10e"],
  ["Paint The Gingerbread", 472377, 1086, "6b1c6a4f-0000-2a75-8f02-240588823824"],
  ["Paint The Panda", 403404, 1179, "6b1d917a-0000-26c1-80c6-d4f547e82bf8"],
  ["Berry Juice IQ", 3155395, 3536, "6b259e5e-0000-2bd5-b525-582429cbf594"],
  ["Citrus Juice IQ", 496801, 419, "6b259d92-0000-202f-9c67-2405887d63f0"],
  ["Tropical Juice IQ", 335080, 342, "6b259d93-0000-202f-9c67-2405887d63f0"],
  ["Desi Juice IQ", 256244, 345, "6b25a35e-0000-29ef-b805-240588814c5c"],
  ["Green Juice IQ", 184859, 357, "6b26809a-0000-2ee0-92d0-240588799e18"],
  ["Ruby Juice IQ", 180685, 288, "6b25a1ff-0000-203e-a64e-24058881a658"],
  ["Winter Juice IQ", 167622, 286, "6b259ecf-0000-27de-a11d-3c286d4e684e"],
  ["Exotic Juice IQ", 230023, 359, "6b259e01-0000-2849-b2c1-30fd3812b08c"],
  ["Orchard Juice IQ", 158490, 318, "6b25a16f-0000-29ef-b805-240588814c5c"],
  ["Island Juice IQ", 147596, 305, "6b25a1c7-0000-203e-a64e-24058881a658"]];
const kinds = [['All', () => true, 16], ['Couple games', n => /Couple/.test(n), 12], ['Swap games', n => /Swap/.test(n), 12], ['Paint games', n => /Paint/.test(n), 12], ['Juice games', n => /Juice/.test(n) && !/Couple/.test(n), 11]];
// Rounded down, the way YouTube does it.
const count = n => { const [d, s] = n >= 1e6 ? [1e6, 'M'] : [1e3, 'K'], v = n/d; return n < 1e3 ? n : (v < 10 ? Math.floor(v*10)/10 : Math.floor(v)) + s };
const chips = $('chips'), grid = $('fx'), more = $('more'); let kind = 0, open = false;
function drawFx() {
  const [, test, max] = kinds[kind], first = innerWidth <= 820 ? 5 : innerWidth <= 1100 ? 9 : 8;
  const list = fx.map((f, i) => [...f, i]).filter(f => test(f[0])).sort((a, b) => b[1] - a[1]).slice(0, max);
  grid.innerHTML = list.slice(0, open ? max : first).map(([n, v, m, id, i]) => `<li><a href="https://youtube.com/effect/${id}" target="_blank" rel="noopener"><img class="thumb" src="img/yt/${i}.webp" width="640" height="360" alt="" loading="lazy"><div class="meta"><img src="img/channel.webp" width="320" height="320" alt="" loading="lazy"><b>${n}</b><span><i>Aariz Games</i>${count(v)} views, ${count(m)} videos made</span></div></a></li>`).join('');
  more.hidden = open || list.length <= first;
  chips.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === kind));
}
chips.innerHTML = kinds.map(k => `<button type="button">${k[0]}</button>`).join('');
chips.onclick = e => { const i = [...chips.children].indexOf(e.target.closest('button')); if (i >= 0) { kind = i; open = false; drawFx() } };
more.onclick = () => { const n = grid.children.length; open = true; drawFx(); grid.children[n]?.querySelector('a').focus({preventScroll: true}) };
drawFx();

// Contact
$('copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText('contact@aarizxgames.com'); b.textContent = 'Copied' } catch { const r = document.createRange(); r.selectNodeContents(document.querySelector('.mail a')); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Selected' } setTimeout(() => b.textContent = 'Copy email', 1800) };

// Ball pit: one ball per game. 143 Snapchat Lenses first, then the YouTube effects by views.
const names = ["Scoop Match", "Milk Stop", "See Through Cheese", "Blind Cat", "Ceiling Eggs", "Fish Tank", "Hamster Cup", "Half The Choco", "Phone Save", "Cow Launch", "Car Paint", "Egg Sweep", "Fish Market", "Anvil Ice", "Blind Snowman", "Nail Shade", "Leave One Egg", "Donut Valley", "Chick Truck", "Don’t Cry", "Chair Flip", "Magic Hat", "Karate Tiles", "Salami Master", "Smoothie Match", "Diamond Or Ice", "Blind Clown", "Honey Bear", "Wrong Pipe", "Popcorn Pop", "Toilet Dive", "One Shot Pop", "Whose Tail", "Favorite Friend", "Equal Slice IQ", "Draw The Road", "Candy Trace IQ", "Buff Mouse", "Watermelon Line IQ", "Paint The Jerseys", "Save The Fish IQ", "Grand Chicken Roast", "Blow The Balloons", "Bomb Stockings", "Gift Swap IQ", "Rubber Band IQ", "Fish Evolution", "Toilet Flip IQ", "Spicy Dumpling", "Arrow Masters", "Balloon Pop 1000", "Catch The Thief", "Firework Chain", "Steal The Cookie", "Hatch All Eggs", "Propose Or Fail IQ", "Soccer Popper IQ", "Grizzly Fight IQ", "Panda vs Bees 3D", "Melon Blaster", "Cola Pop IQ", "Kitty Path IQ", "Cheese Rider 3D", "Bridge Rush", "Rizz Race 3D", "Room Rescue", "Cannon Fruits", "Fitting Room IQ", "One Chip Challenge", "Key Cut Game", "Ball In Cup", "Perfect Snip", "Melon Smash IQ", "Light Battle AR", "Piano Tiles", "Cut Golden Apple", "Juice Couple IQ", "Slice It All", "Chicken Maze", "Smash All Eggs", "Save The Fish!", "Soda Pour", "Cut Six Coconuts", "Save The Sheep IQ", "Perfect Cut", "Xmas Delivery", "Catch The Thief 2", "Fill The Umbrella", "Cut Six Melons", "Watermelon Line IQ", "Catch The Shark", "Thief Maze IQ", "Santa Code IQ", "Save The Eggs IQ", "Shoot The Fruit", "Shoot Pyramid", "Toilet Maze IQ", "Cut Dragon Fruit", "Steal An Egg", "Piranha Hunt", "MJ Coin Flip", "Paint LUCIA Right", "Balloon Dart IQ", "Watermelon Lines V", "Grab The Pancake", "Flush Your Friend", "Brain Twists", "Make Ronaldo Rich", "Cut The Cucumber", "Candy Cane Match", "Match The Outfit", "Cut The Kiwi", "Speed vs Ronaldo", "Save The Glass", "Stick Drop IQ", "Grab The Sushi", "Squad Fortune+", "Watermelon Lines Z", "Balloon Pop Ring", "Pengu Door Escape", "My 2026 Square", "Watermelon Lines", "Shoot Target Ring", "Dual Bottle Shot", "Slice The Peach", "IQ Bed Match", "Your Birthday Car", "Save Snow White", "Bread Cut 5", "Juice and Straws", "Number Flash Game", "Shoot In The Dark", "Smash The Bug", "Balance The Cola", "Cut The Lemon", "Watermelon Line", "Your 2026 Fate", "Friend’s Battle", "Piranha Skewer", "Truth Wheel Game", "Bestie Claw Game", "Friend’s Jackpot", "Rank Your Friends", "Sleep Swap IQ", "Make Him Rich", "Bear vs Croc", "School Couple IQ", "Juice and Straws Game", "Paint The Santa", "Car Swap IQ", "Paint The Christmas Tree", "Sushi Showdown", "Pet Couple IQ", "Cake Swap IQ", "Christmas Couple IQ", "Save The Eggs IQ", "Breakfast Couple IQ", "Ball Paint IQ", "Slice The Melon", "Space Couple IQ", "Paint The Elf", "Nut Couple IQ", "Lemon Slice Game", "Bird Couple IQ", "Farm Couple IQ", "Juice Couple IQ", "Yarn Path IQ", "Berry Juice IQ", "Chair Swap IQ", "Perfect Pairs Couple IQ", "Paint The Snowman", "Robot Couple IQ", "Ninja Drop", "Piranha Skewer", "Match THEM", "Charge Phones IQ", "Baby Couple IQ", "Paint The Unicorn", "Umbrella Swap IQ", "Match IT IQ", "Find The Fake", "Balloon pop game", "Chicken Leg IQ", "Whose Egg?", "MJ Coin Flip", "Bathroom Couple IQ", "Catch The Thief", "Paint The Penguin", "Paint The Astronaut", "Citrus Juice IQ", "Paint The Reindeer", "Paint The Polar Bear", "Phone Swap IQ", "Tech Couple IQ", "Cola Pop IQ", "Paint The Gingerbread", "Football IQ", "Stick In Bottle", "Coconut Chop", "Rock Paper Scissors", "Wedding Match IQ", "Cut Six Melons", "Blanket Swap IQ", "Spice Couple IQ", "Paint Panda", "Match Blaster", "Snack Couple IQ", "Rubber Band IQ", "Doctor Couple IQ", "Street Food Couple IQ", "Electric Couple IQ", "Sky Couple IQ", "Desi Food Couple IQ", "Propose Or Fail", "Match Couple IQ", "Dessert Couple IQ", "Kitchen Couple IQ", "Tap For Cash", "Animal Home Couple IQ", "Sleep Couple IQ", "Beach Couple IQ", "Burger Swap IQ", "Paint The Tiger", "Find The Chicken", "Steal The Cookie", "Catch The Thief", "Ice Cream Swap IQ", "Classroom Couple IQ", "Pet Swap IQ", "Paint The Frog", "Sports Couple IQ", "Tools Couple IQ", "ART on Clown", "Fruit Couple IQ", "Tropical Juice IQ", "Ball In Cup", "Veggie Couple IQ", "Garden Couple IQ", "Desi Juice IQ", "Catch The Shark", "World Couple IQ", "Flower Couple IQ", "Music Couple IQ", "Drink Couple IQ", "Wild Snack Couple IQ", "Jungle Couple IQ", "Berry Couple IQ", "Fast Food Couple IQ", "Money Couple IQ", "Paint The Teddy", "Ice Cream Couple IQ", "Paint The Turtle", "Chocolate Couple IQ", "Sushi Couple IQ", "Makeup Couple IQ", "Kite Festival Couple IQ", "Candy Couple IQ", "Paint The Koala", "Winter Couple IQ", "Noodle Couple IQ", "Dairy Couple IQ", "Paint The Fox", "Pump The Tyres IQ", "Sea Couple IQ", "Green Juice IQ", "Slice the Peach", "Paint The Monkey", "Ruby Juice IQ", "Detective Couple IQ", "Left Or Right", "Winter Juice IQ", "Exotic Juice IQ", "Paint The Bee", "Paint The Parrot", "Ride Couple IQ", "Orchard Juice IQ", "New Year Couple IQ", "Paint The Owl", "Paint The Lion", "Movie Couple IQ", "Bug Couple IQ", "Dino Couple IQ", "Paint The Dinosaur", "Bakery Couple IQ", "Paint The Bunny", "Tea Time Couple IQ", "Save The Snowmen IQ", "Royal Couple IQ", "Island Juice IQ", "Paint The Puppy", "Paint The Octopus", "Hammock Swap IQ", "Fill The Fish Tanks IQ", "Jewel Couple IQ", "Skateboard Swap IQ", "Paint The Whale", "Sewing Couple IQ", "Backpack Swap IQ", "Opposite Couple IQ", "Arrow Masters", "Bottle Flip", "Grow Up Couple IQ", "Gift Swap IQ", "Golden Apple", "Made From Couple IQ", "Paint The Flamingo", "Builder Couple IQ", "Chimney Chaos", "Cowboy Couple IQ", "Paint The Kitty", "Paint The Ladybug", "Toy Couple IQ", "Burger Couple IQ", "Art Couple IQ", "Tiffin Couple IQ", "Paint The Robot", "BBQ Couple IQ", "Photo Couple IQ", "Camping Couple IQ", "Melt The Ice", "Gym Couple IQ", "Needle Drop", "Guitar Swap IQ", "Jobs Couple IQ", "Water The Plants IQ", "Feed The Dinos IQ", "Pump The Muscles IQ", "Birthday Couple IQ", "Needle Ball", "Fuel The Cars IQ", "Tent Swap IQ", "Mail Couple IQ", "Wake Them Up IQ", "Pirate Couple IQ", "Sunglasses Swap IQ", "Science Couple IQ", "Toilet Flip", "Falling Sticks", "Blind Ranking", "Feed The Babies IQ", "Feed The Pets IQ", "Key Cut", "Blow The Balloons IQ", "Magic Couple IQ", "Pool Float Swap IQ", "Fill The Honey Jars IQ", "Cook The Pizzas IQ", "Shadow Quiz", "Rainy Day Couple IQ", "Feed Me", "Cricket Couple IQ", "Water The Camels IQ", "Tablecloth Trick", "Laundry Couple IQ", "Star Slice", "Feed The Chicks IQ", "Knight Couple IQ", "Egg Drop", "Penalty Kick", "Fill The Cones IQ", "Keep The Fire IQ", "Football Couple IQ", "Fill Santa’s Sacks IQ", "Claw Grab", "Dart Pop", "Travel Couple IQ", "Fishing Couple IQ", "Zoomed In", "Whack The Mole", "Wrong Color", "Keep The Diyas Lit IQ", "Fill The Piggy Banks IQ", "Taxi Jam", "Candy Jar", "Glitter Phone", "Copy The Lights", "Lie Detector", "Circus Couple IQ", "Fairy Tale Couple IQ", "Number Flash", "Wrong Pipe", "Save Only Three", "My New Year", "Furniture Couple IQ", "Diwali Sweets Party", "Twist King", "Sharp Aim", "Do Not Press", "Stop The Clock", "Pencil Stack", "Headphones Swap IQ", "Tap On Green", "Paint My Petals", "Fat Cat", "Red Light Green Light", "Fire Rescue Couple IQ", "Burger Tower", "Arcade Couple IQ", "Toilet Dive", "Break The Bank"];
const pit = $('pit'), g = pit.getContext('2d'), who = $('who'), sheet = new Image();
const {Engine, Bodies, Body, Composite, Constraint, Query} = Matter, COLS = 20;
const small = innerWidth < 700, N = small ? 200 : names.length, CELL = small ? 72 : 112;
let eng, balls = [], walls = [], W, H, on = false, started = false, hold = null, raf = 0, prevT = 0, still = 0, awake = 0, line = 0;
// Ball size: big enough that all of them make a pile about 600px deep.
const radius = w => Math.max(16, Math.min(34, Math.sqrt(610*.84*w/(N*Math.PI))));
const pile = () => { const r = radius(pit.clientWidth); $('contact').style.setProperty('--pile', Math.round(N*Math.PI*r*r/(.84*pit.clientWidth) + 70) + 'px') };
pile();
function pitSize() {
  W = pit.clientWidth; H = pit.clientHeight; const d = Math.min(devicePixelRatio || 1, 2);
  pit.width = W*d; pit.height = H*d; g.setTransform(d, 0, 0, d, 0, 0);
  if (!eng) return;
  Composite.remove(eng.world, walls);
  const o = {isStatic: true, friction: .6};
  walls = [Bodies.rectangle(W/2, H+100, W+800, 200, o), Bodies.rectangle(-100, H/2-1500, 200, H+4000, o), Bodies.rectangle(W+100, H/2-1500, 200, H+4000, o)];
  Composite.add(eng.world, walls);
  still = awake = 0; for (const b of balls) if (b.position.x > W) Body.setPosition(b, {x: W-60, y: b.position.y});
}
function start() {
  // The balls drop in from under the last line of text, so they never fall across it.
  line = tip.offsetTop + tip.offsetHeight - parseFloat(getComputedStyle(tip).paddingBottom) + 12; started = true; sheet.src = small ? 'img/balls-s.webp' : 'img/balls.webp'; eng = Engine.create({positionIterations: 10}); eng.gravity.y = 1.15; pitSize();
  const r = radius(W), across = Math.floor(W/(r*2.5)), order = Array.from({length: N}, (_, i) => i*157 % N);
  for (let i = 0; i < N; i++) {
    const s = r*(.88 + (i*7 % 5)*.06), row = i/across | 0, b = Bodies.circle((i % across + .5 + (row % 2 - .5)*.4)*W/across + (i*13 % 7 - 3), line - 40 - row*r*2.9 - (i*29 % 11)*2, s, {restitution: .42, friction: .12, frictionAir: .008, density: .002, angle: (i % 9 - 4)*.12});
    b.pic = order[i]; b.r = s; balls.push(b);
  }
  Composite.add(eng.world, balls);
  if (calm) for (let i = 0; i < 700; i++) Engine.update(eng, 16);
}
function paint(t) {
  raf = on ? requestAnimationFrame(paint) : 0;
  if (hold) hold.c.pointA = hold.p;
  const dt = Math.max(8, Math.min(18, t - prevT)); prevT = t;
  // Once the pile has settled, or ten seconds after the last throw, stop until someone grabs a ball.
  if (hold) awake = 0; else awake += dt;
  let moving = 0; for (const b of balls) if (b.speed > .3) moving++;
  still = hold || moving > N*.02 ? 0 : still + 1;
  if ((still > 90 || awake > 10000) && sheet.complete) return;
  if (!calm || hold) Engine.update(eng, dt);
  g.clearRect(0, 0, W, H);
  if (hold) { const b = hold.c.bodyB, w = who.offsetWidth; who.style.transform = `translate(${Math.max(8, Math.min(W-w-8, b.position.x-w/2))}px,${b.position.y-b.r-56}px)` }
  if (!sheet.complete || !sheet.naturalWidth) return;
  for (const b of balls) {
    const {x, y} = b.position;
    if (y > H+400 || x < -300 || x > W+300) { Body.setPosition(b, {x: W/2, y: line}); Body.setVelocity(b, {x: 0, y: 0}) }
    if (!b.in) { if (y < line) continue; if (y > line + 90) b.in = true }
    g.save(); g.globalAlpha = b.in ? 1 : (y - line)/90; g.translate(x, y); g.rotate(b.angle); g.drawImage(sheet, b.pic % COLS*CELL, (b.pic/COLS | 0)*CELL, CELL, CELL, -b.r, -b.r, b.r*2, b.r*2); g.restore();
  }
}
const tip = document.querySelector('.tip'), run = () => { if (on && started && !raf) { prevT = performance.now(); raf = requestAnimationFrame(paint) } };
new IntersectionObserver(es => { on = es.at(-1).isIntersecting; run() }).observe(pit);
new IntersectionObserver(es => { if (es.at(-1).isIntersecting && !started) { on = true; start(); run() } }, {rootMargin: '0px 0px -60px'}).observe(tip);
const spot = e => { const b = pit.getBoundingClientRect(); return {x: e.clientX-b.left, y: e.clientY-b.top} };
pit.addEventListener('pointerdown', e => {
  if (!eng) return; const p = spot(e), b = Query.point(balls, p)[0]; if (!b) return;
  const c = Constraint.create({pointA: p, bodyB: b, pointB: {x: p.x-b.position.x, y: p.y-b.position.y}, stiffness: .16, damping: .08, length: 0});
  Composite.add(eng.world, c); hold = {c, p}; still = 0; pit.setPointerCapture(e.pointerId); pit.classList.add('held');
  who.textContent = names[b.pic]; who.hidden = false;
});
pit.addEventListener('pointermove', e => { if (hold) hold.p = spot(e); else if (eng && e.pointerType === 'mouse') pit.style.cursor = Query.point(balls, spot(e)).length ? '' : 'default' });
const drop = () => { if (hold) { Composite.remove(eng.world, hold.c); hold = null; who.hidden = true; pit.classList.remove('held') } };
pit.addEventListener('pointerup', drop); pit.addEventListener('pointercancel', drop);
let pw = 0; const pitWatch = new ResizeObserver(() => { if (pit.clientWidth !== pw || Math.abs(pit.clientHeight - H) > 2) { pw = pit.clientWidth; pile(); pitSize() } }); pitWatch.observe(pit);
window.__pit = () => ({n: balls.length, still, moving: balls.filter(b => b.speed > .3).length, top: Math.min(...balls.map(b => b.position.y - b.r)), H});
}
