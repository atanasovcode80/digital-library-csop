// Герои от библиотеката (lib.js). kind: w ходи с „следващ костюм“, p сменя пози, l костюмите са различни герои или цветове, s има един костюм
const HERO=new Map(LIB.map(([name,d,file,sound,kind,cat,pack,cos])=>[name,{name,d,file,sound,kind,cat,pack,cos}]));
const CATS={p:'Хора',a:'Животни',f:'Приказни и роботи',v:'Превозни средства',d:'Храна',m:'Музика',o:'Предмети',l:'Букви и цифри'};
const BGS=Object.keys(BDS);
// Костюми, които наистина са кадри на движение. Останалите се махат, преди да се ползва „следващ костюм“.
const KEEP={'Butterfly 1':[0,1],'Dog2':[0,1],'Hare':[1,2],'Toucan':[1,2],'Chick':[0,1],'Jaime':[2,3,4,5,6]};
// Теми: [id, име, сцени, герои, група]. talk: кои групи герои могат да говорят
const PEOPLE=["Abby","Dee","Devin","Noor","Luca","Kia","Sasha","Avery Walking","Dani","Avery","Jaime","Marian","Ruby","Kai"];
const THEMES=[
["talk","Диалог",["Playground","Bench With View","Hall"],PEOPLE,"day"],
["class","В класната стая",["Chalkboard","School","Hall","Room 1"],["Dani",...PEOPLE.slice(0,8),"Ruby"],"day"],
["home","У дома",["Room 2","Bedroom 1","Bedroom 3","Bedroom 2"],[...PEOPLE],"day"],
["walk","На разходка",["Bench With View","Pathway","Garden-rock","Woods And Bench"],[...PEOPLE,"Andie"],"day"],
["shop","На пазар",["Urban","Colorful City","Metro"],[...PEOPLE,"Bread","Orange","Watermelon","Bananas","Apple"],"day"],
["disco","На дискотека",["Spotlight","Concert","Neon Tunnel"],["Anina Dance","LB Dance","Jouvi Dance","Cassy Dance","D-Money Dance","Ten80 Dance","Champ99","Dan","Calvrett","Speaker","Radio"],"day"],
["fiesta","Парти",["Party","Stripes","Hearts","Room 2"],["Marian","Abby","Ruby","Devin","Kia","Noor","Sasha","Kai","Dan","Balloon1","Cake","Party Hats"],"day"],
["food","Време за храна",["Room 2","Woods And Bench","Hall"],["Luca",...PEOPLE.slice(0,4),"Kia","Sasha","Dani","Marian","Fruit Platter","Taco","Donut","Strawberry"],"day"],
["bus","В автобуса",["Urban","Metro","Colorful City"],["Avery Walking",...PEOPLE.slice(0,7),"Jaime","Kai","City Bus"],"day"],
["doctor","При лекаря",["Hall","Room 2","Bedroom 2"],["Sasha",...PEOPLE.slice(0,6),"Dani","Avery"],"day"],
["show","Театър и музика",["Theater","Theater 2","Concert"],["Ballerina","Singer1",...PEOPLE.slice(0,7),"Marian","Drum Kit","Guitar","Saxophone","Keyboard","Microphone"],"day"],
["pets","Моето куче",["Garden-rock","Pathway","Tree"],["Puppy","Dog1","Dog2","Dog3"],"day"],
["sport","Спорт и игри",["Soccer","Basketball 1","Playing Field","Baseball 1"],["Jordyn","Ben","Max","Andie","Jamal","Dorian","Hannah","Casey","Batter","Catcher","Pitcher","Outfielder","Abby","Luca","Kia"],"day"],
["beach","На море",["Beach Malibu","Boardwalk","Beach Rio"],["Max","Abby","Noor","Luca","Sasha","Devin","Kia","Beachball"],"day"],
["feel","Емоции",["Playground","Bench With View","Room 2","Bedroom 3"],PEOPLE,"day"],
["playtime","На площадката",["Playground","School","Field At Mit"],["Jaime",...PEOPLE,"Ball","Trampoline"],"day"],
["craft","Рисуване и майсторене",["Room 1","Chalkboard","Hall"],["Dani",...PEOPLE,"Easel","Pencil"],"day"],
["travel","На пътешествие",["City With Water","Boardwalk","Hill","Greek Theater","Canyon"],["Tatiana","Taylor","Trisha",...PEOPLE,"Sailboat","Earth"],"day"],
["sea","Подводен свят",["Underwater 1","Underwater 2"],["Fish","Crab","Pufferfish","Jellyfish","Starfish","Octopus","Shark 2","Shark","Mermaid"]],
["space","Космос",["Space","Moon","Galaxy","Space City 1","Space City 2","Nebula","Stars"],["Rocketship","Robot","Retro Robot","Kiran","Ripley","Dot","Gobo","Giga","Monet","Tera","Pico"]],
["farm","Ферма",["Farm","Hay Field"],["Hen","Rooster","Chick","Duck","Horse","Dog1","Rabbit","Llama","Cat"]],
["castle","Приказен замък",["Castle 1","Castle 2","Castle 3","Castle 4"],["Princess","Prince","Knight","Dragon","Wizard","Fairy","Unicorn Running","Griffin","Witch","Goblin","Centaur","Dragon1","Wizard Girl"]],
["safari","Джунгла и сафари",["Jungle","Savanna","Wetland"],["Lion","Monkey","Elephant","Zebra","Giraffe","Parrot","Toucan","Snake","Panther"]],
["dino","Динозаври",["Jurassic","Canyon","Desert"],["Dinosaur1","Dinosaur2","Dinosaur3","Dinosaur4","Dinosaur5","Hatchling"]],
["robots","Роботи",["Neon Tunnel","Spaceship","Space City 1","Space City 2"],["Robot","Retro Robot","Nano","Tera","Giga","Pico"]],
["sky","В небето",["Blue Sky","City With Water","Blue Sky 2","Hill"],["Cat Flying","Hippo1","Dove","Fairy","Dinosaur3","Cloud","Balloon1"]],
["bugs","Буболечки",["Flowers","Garden-rock","Forest"],["Ladybug1","Grasshopper","Beetle","Butterfly 2","Butterfly 1","Dragonfly","Ladybug2"]],
["kitty","Домашни любимци",["Room 2","Bedroom 1","Garden-rock"],["Cat","Cat 2","Mouse1","Rabbit","Fishbowl"]],
["magic","Училище за магии",["Witch House","Castle 2","Woods"],["Wizard","Wizard Girl","Witch","Wizard-toad","Fairy","Potion","Magic Wand"]],
["winter","Зима",["Winter","Arctic","Slopes","Mountain"],["Penguin 2","Polar Bear","Snowman","Reindeer","Elf","Penguin"],"season"],
["forest","Гора",["Forest","Woods","Flowers"],["Bear","Bear-walking","Fox","Owl","Hedgehog","Hare","Frog 2","Butterfly 1","Ladybug2","Squirrel","Dragonfly"]],
["city","Град и коли",["Colorful City","Night City With Street","Urban","Metro"],["City Bus","Food Truck","Motorcycle","Truck","Convertible 2","Convertible"]],
["math","Смятане",["Chalkboard","Room 1","School","Hall"],["Dani",...PEOPLE,"Glow-1","Glow-2","Glow-3","Glow-4","Glow-5","Glow-6","Glow-7","Glow-8","Glow-9"],"learn"],
["abc","Букви и думи",["Room 1","Chalkboard","School","Hall"],["Kai",...PEOPLE,"Pencil"],"learn"],
["hue","Цветове и форми",["Rays","Room 1","Playground","Colorful City"],["Ruby",...PEOPLE,"Heart Candy","Rainbow","Star","Balloon1"],"learn"],
["days","Дни и часове",["Room 2","Bedroom 1","Chalkboard"],["Noor",...PEOPLE,"Sun"],"learn"],
["eng","Английски думи",["School","Chalkboard","Room 1","Playground"],["Devin",...PEOPLE,"Block-A","Block-B","Block-C","Block-D"],"learn"],
["polite","Учтиви думи",["Hall","School","Room 2","Playground"],["Dee",...PEOPLE],"good"],
["road","Безопасно на улицата",["Urban","Colorful City","Playground"],["Avery Walking",...PEOPLE,"Stop"],"good"],
["help","Помагам",["Playground","School","Bench With View","Hall"],["Abby",...PEOPLE,"Heart"],"good"],
["clean","Здраве и чистота",["Bedroom 2","Hall","Playground","Room 2"],["Kia",...PEOPLE,"Apple","Glass Water"],"good"],
["eco","Пазя природата",["Pathway","Playing Field","Garden-rock","Woods And Bench"],["Luca",...PEOPLE,"Tree1"],"good"],
["astro","Космонавт",["Moon","Spaceship","Space","Stars"],["Kiran","Ripley","Monet","Rocketship","Earth"],"job"],
["diver","Водолаз",["Underwater 1","Underwater 2"],["Diver1","Diver2","Fish","Octopus","Mermaid","Starfish"],"job"],
["cook","Готвач",["Room 2","Urban","Woods And Bench"],["Marian",...PEOPLE,"Bowl","Taco","Fruit Salad","Bread"],"job"],
["driver","Шофьор",["Urban","Colorful City","Night City With Street"],["Devin",...PEOPLE,"City Bus","Truck","Convertible 2"],"job"],
["grower","Фермер",["Farm","Hay Field","Garden-rock"],["Sasha",...PEOPLE,"Horse","Hen","Rooster"],"job"],
["xmas","Коледа",["Winter","Room 2","Party","Slopes"],["Elf","Snowman","Reindeer",...PEOPLE,"Gift","Bell","Snowflake"],"fest"],
["newyear","Нова година",["Night City","Party","Room 2"],["Ruby",...PEOPLE,"Party Hats","Balloon1"],"fest"],
["marta","Баба Марта",["Tree","School","Playground","Playing Field"],["Abby",...PEOPLE],"fest"],
["easter","Великден",["Garden-rock","Farm","Flowers","Hay Field"],["Rabbit","Chick","Hen","Duck","Abby","Noor","Luca","Kia","Dani","Egg"],"fest"],
["hallo","Хелоуин",["Witch House","Woods","Night City With Street","Castle 2"],["Witch","Ghost","Frank","Goblin","Skeleton","Bat","Cat 2","Wizard Girl"],"fest"],
["spring","Пролет",["Garden-rock","Playing Field","Pathway","Bench With View"],["Noor",...PEOPLE,"Butterfly 1","Ladybug2","Rainbow"],"season"],
["summer","Лято",["Beach Malibu","Boardwalk","Pool","Beach Rio"],["Max","Abby","Noor","Luca","Sasha","Devin","Kia","Beachball","Sun"],"season"],
["autumn","Есен",["Woods","Tree","Pathway","Playing Field"],["Avery Walking",...PEOPLE,"Hedgehog","Squirrel","Apple"],"season"],
["party","Рожден ден",["Party","Hearts","Room 2"],["Abby","Dee","Kia","Marian","Ruby","Luca","Cake","Balloon1","Gift","Donut"],"fest"]
];
// Кой герой къде може да бъде в готовите теми
const FIT={};
for(const [hs,bs] of [
  ["Jordyn,Ben","Soccer,Soccer 2,Playing Field,Field At Mit,School,Spotlight"],
  ["Max,Andie,Jamal,Dorian,Hannah,Casey","Basketball 1,Basketball 2,Playing Field,Field At Mit,School,Spotlight,Woods And Bench,Bench With View,Pathway,Garden-rock,Playground"],
  ["Batter,Catcher,Pitcher,Outfielder","Baseball 1,Baseball 2,Playing Field,School,Spotlight"],
  ["Lion,Elephant,Zebra,Giraffe","Savanna,Water And Rocks"],
  ["Monkey,Parrot,Toucan,Snake,Panther","Jungle,Wetland,Water And Rocks"],
  ["Penguin,Penguin 2,Polar Bear","Arctic,Winter,Slopes,Mountain"],
  ["Butterfly 1,Ladybug2,Dragonfly","Flowers,Forest,Wetland,Garden-rock,Water And Rocks"],
  ["Frog 2","Wetland,Forest,Woods,Water And Rocks"],
  ["Shark,Shark 2,Fish,Pufferfish,Jellyfish,Octopus,Mermaid","Underwater 1,Underwater 2"],
  ["Diver1,Diver2","Underwater 1,Underwater 2"],
  ["Snowman,Reindeer","Winter,Slopes,Arctic,Mountain"],
  ["Crab,Starfish","Underwater 1,Underwater 2"]])for(const h of hs.split(','))FIT[h]=bs.split(',');
// Хората са с летни дрехи, затова не стоят в снега или под водата
const NOPE=["Winter","Arctic","Slopes","Mountain","Underwater 1","Underwater 2"];
const fits=(h,bs)=>FIT[h]?bs.every(b=>FIT[h].includes(b)):HERO.get(h).cat!=='p'||!bs.some(b=>NOPE.includes(b));
// Раздели. Кои групи герои говорят в тях, ако темата не казва друго
const GROUPS={day:'От ежедневието',game:'Игри',fun:'Приказни и любими',learn:'Уча се',good:'Добри навици',job:'Професии',fest:'Празници',season:'Сезони',own:'Мои теми'};
const VOICE={pets:['a'],winter:['a','f'],diver:['p','a','f'],xmas:['p','a','f'],easter:['p','a'],hallo:['a','f']};
