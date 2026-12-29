// Typical values per 100 g: kcal, protein, carbs, fat, fibre, iron mg, calcium mg, vitamin C mg.
// key | codes in the Indian Nutrient Databank | name | photo | values | units (name:grams) | other names
export const TABLE = `
idli||Idli|idli|146,4.6,29,0.6,1.6,0.9,16,0|idli:40|idly
dosa||Dosa, plain|dosa|168,3.9,29,3.7,1.4,1,15,0|dosa:85|
chapati||Chapati|chapati|264,8.7,49,3.7,5.5,2.4,25,0|chapati:40|roti phulka
cookedrice||Rice, cooked|rice|130,2.7,28,0.3,0.4,0.2,10,0|katori:120,cup:165,bowl:200,plate:280|white rice chawal sadam
cookedbrown||Brown rice, cooked|rice|123,2.7,25.6,1,1.6,0.5,3,0|katori:120,cup:165,bowl:200,plate:280|
boiledegg||Egg, boiled|boiledegg|155,12.6,1.1,10.6,0,1.2,50,0|egg:50|anda
boiledwhite||Egg white, boiled|boiledegg|52,10.9,0.7,0.2,0,0.1,7,0|egg white:33|
cookedchicken||Chicken breast, cooked|grilledchicken|165,31,0,3.6,0,1,15,0|piece:120,katori:100|grilled chicken
curd|L520|Curd|yogurt|61,3.5,4.7,3.3,0,0.1,121,0.5|katori:150,tbsp:15|dahi yogurt yoghurt
milk||Milk, toned|milk|58,3.1,4.8,3,0,0,120,1|glass:240,tbsp:15|
wholemilk|L002,L509|Milk, full cream|milk|65,3.2,4.8,3.6,0,0,113,1|glass:240,tbsp:15|cow milk
greek||Greek yogurt|yogurt|73,10,3.9,1.9,0,0,115,0|katori:150|
paneer|L003|Paneer|paneer|296,18.9,3.5,23,0,0.2,480,0|cube:15,katori:100|cottage cheese
tofu|B506|Tofu, firm|tofu|125,13.5,2.8,7.5,1.5,2.3,280,0|cube:20,katori:100|
bread|U511|Bread, white|bread|265,9,49,3.2,2.7,3.6,150,0|slice:28|
brownbread|U501,U502|Bread, brown|brownbread|250,11,43,3.8,6,2.6,110,0|slice:30|whole wheat
oats|A508|Oats, dry|oats|379,13.2,67.7,6.5,10.1,4.3,52,0|tbsp:8,cup:80|oatmeal porridge
whey||Whey protein powder|milk|390,78,8,6,0,1,450,0|scoop:30|
peanutbutter|B504|Peanut butter|peanut|588,25,20,50,6,1.9,43,0|tbsp:16|
soymilk||Soy milk|soymilk|43,2.6,4.9,1.5,0.2,0.4,123,0|glass:240|
toor|B021|Toor dal, raw|lentil|343,21.7,62.8,1.5,15,5.2,130,0|tbsp:12,cup:200|arhar pigeon pea
moongdal|B010|Moong dal, raw|moongdal|347,24,62.6,1.2,16.3,6.7,132,0|tbsp:12,cup:200|yellow
greenmoong|B011|Green moong, raw|mung|347,23.9,62.6,1.2,16.3,6.7,132,4.8|tbsp:12,cup:200|green gram
masoor|B013,B015|Masoor dal, raw|lentil|352,24.6,63.4,1.1,10.7,6.5,35,4.5|tbsp:12,cup:190|red lentil
urad|B003|Urad dal, raw|urad|341,25.2,59,1.6,18.3,7.6,138,0|tbsp:12,cup:200|black gram
chanadal|B001|Chana dal, raw|chickpea|360,20.5,60,5.3,12,4.8,56,0|tbsp:12,cup:190|bengal gram
chickpea|B500,B509|Chickpeas, raw|chickpea|378,20.5,63,6,12.2,4.3,57,4|tbsp:12,cup:180|chole kabuli
rajma|B020,B507|Rajma, raw|kidneybean|333,23.6,60,0.8,24.9,8.2,143,4.5|tbsp:12,cup:180|kidney beans
soyachunks||Soya chunks, dry|soya|345,52,33,0.5,13,20,350,0|cup:50,tbsp:5|meal maker
rice|A014,A509|Rice, raw|rice|365,7.1,80,0.7,1.3,0.8,28,0|cup:185,tbsp:12|
atta|A019|Wheat flour (atta)|flour|340,13.2,72,2.5,10.7,3.6,34,0|cup:120,tbsp:8|
maida|A018|Maida|flour|364,10.3,76,1,2.7,1.2,15,0|cup:125,tbsp:8|white flour
besan|A504|Besan|flour|387,22.4,57.8,6.7,10.8,4.9,45,0|cup:92,tbsp:6|gram flour
rava|A022|Semolina (rava)|semolina|360,12.7,72.8,1.1,3.9,1.2,17,0|cup:167,tbsp:10|suji sooji
poha|A011|Poha, dry|flakes|350,6.6,77,1.2,2.5,4,20,0|cup:80,tbsp:5|flattened rice aval
ragi|A010|Ragi flour|ragi|336,7.3,72,1.3,11.5,3.9,344,0|cup:120,tbsp:8|finger millet
jowar|A005|Jowar flour|jowar|329,10.6,72,3.5,6.7,3.4,13,0|cup:120,tbsp:8|sorghum
bajra|A003|Bajra flour|millet|361,11.6,67.5,5,11.3,8,42,0|cup:120,tbsp:8|pearl millet
millet||Foxtail millet, raw|millet|351,12.3,60.9,4.3,6.7,2.8,31,0|cup:180,tbsp:12|thinai
semiya|A024|Vermicelli, dry|noodles|352,10.5,74,1,3,1.3,21,0|cup:80|semiya
breast|N003|Chicken breast, raw|chicken|120,22.5,0,2.6,0,0.4,5,0|piece:150|
chicken|N500|Chicken with bone, raw|chicken|177,19.7,0,10.4,0,0.7,9,0|piece:90|curry cut thigh leg
mutton|O064|Mutton, raw|mutton|194,18.5,0,13.3,0,2,12,0|piece:40|goat lamb
fish||Fish, raw|fish|96,20.1,0,1.7,0,0.6,10,0|piece:100|rohu tilapia
salmon||Salmon, raw|fish|208,20.4,0,13.4,0,0.3,9,0|piece:120|
prawn|Q007|Prawns, raw|prawn|85,20.1,0,0.5,0,0.5,64,0|prawn:12|shrimp
egg|M001|Egg, whole raw|egg|143,12.6,0.7,9.5,0,1.8,56,0|egg:50|
oil|T508|Cooking oil|oil|884,0,0,100,0,0,0,0|tsp:4.5,tbsp:13.6|sunflower groundnut refined
coconutoil|T507|Coconut oil|coconut|862,0,0,100,0,0,1,0|tsp:4.5,tbsp:13.6|
ghee|T506|Ghee|butter|876,0.3,0,99.5,0,0,4,0|tsp:4.5,tbsp:13|
butter|T501,T500|Butter|butter|717,0.9,0.1,81,0,0,24,0|tsp:5,tbsp:14|
cheese|L505,L500|Cheese|cheese|402,23,3.1,33,0,0.1,710,0|slice:20,cube:25|cheddar
cream|L519|Cream|milk|340,2.1,2.8,36,0,0,65,1|tbsp:15|malai
sugar|I502|Sugar|sugar|387,0,100,0,0,0,1,0|tsp:4,tbsp:12.5|
jaggery|I001|Jaggery|jaggery|383,0.4,97,0.1,0,5,80,0|tsp:5,tbsp:20|vellam gur
honey|I507|Honey|honey|304,0.3,82.4,0,0.2,0.4,6,0.5|tsp:7,tbsp:21|
coconut|H007|Coconut, fresh grated|coconut|354,3.3,15.2,33.5,9,2.4,14,3.3|tbsp:6,cup:80|
peanut|H012,B505|Peanuts|peanut|567,25.8,16.1,49.2,8.5,4.6,92,0|tbsp:9,handful:30|groundnut
almond|H001,A513|Almonds|almond|579,21.2,21.6,49.9,12.5,3.7,269,0|almond:1.2,handful:28|badam
cashew|H005|Cashews|cashew|553,18.2,30.2,43.9,3.3,6.7,37,0.5|cashew:1.6,handful:28|kaju
walnut|H021|Walnuts|walnut|654,15.2,13.7,65.2,6.7,2.9,98,1.3|half:2,handful:28|akhrot
raisin|E057|Raisins|raisin|299,3.1,79.2,0.5,3.7,1.9,50,2.3|tbsp:9|kishmish
dates|E017,E019|Dates|dates|282,2.5,75,0.4,8,1,39,0.4|date:8|khajoor
makhana||Makhana, roasted|makhana|347,9.7,76.9,0.1,14.5,1.4,60,0|cup:15|fox nuts
onion|G017|Onion|onion|40,1.1,9.3,0.1,1.7,0.2,23,7.4|small:70,medium:110|
tomato|D075,D502,D074|Tomato|tomato|18,0.9,3.9,0.2,1.2,0.3,10,13.7|medium:100|
potato|F006|Potato|potato|77,2,17.5,0.1,2.1,0.8,12,19.7|medium:150|aloo
sweetpotato|F013|Sweet potato|sweetpotato|86,1.6,20.1,0.1,3,0.6,30,2.4|medium:130|
carrot|F002|Carrot|carrot|41,0.9,9.6,0.2,2.8,0.3,33,5.9|medium:61|
spinach|C033|Spinach|spinach|23,2.9,3.6,0.4,2.2,2.7,99,28|cup:30|palak keerai
cauliflower|D036|Cauliflower|cauliflower|25,1.9,5,0.3,2,0.4,22,48|cup:107|gobi
cabbage|C015|Cabbage|cabbage|25,1.3,5.8,0.1,2.5,0.5,40,36.6|cup:89|
brinjal|D031|Brinjal|brinjal|25,1,5.9,0.2,3,0.2,9,2.2|cup:82|eggplant baingan
okra|D056|Okra|okra|33,1.9,7.5,0.2,3.2,0.6,82,23|cup:100|bhindi ladies finger
beans|D050|Green beans|beans|31,1.8,7,0.2,2.7,1,37,12.2|cup:100|
peas|D061|Green peas|peas|81,5.4,14.5,0.4,5.7,1.5,25,40|cup:145,tbsp:9|matar
capsicum|D033,D034,G549|Capsicum|capsicum|26,1,6,0.3,2.1,0.4,7,128|medium:119|bell pepper
cucumber|D043|Cucumber|cucumber|15,0.7,3.6,0.1,0.5,0.3,16,2.8|medium:200,cup:104|
beetroot|F001,F500|Beetroot|beetroot|43,1.6,9.6,0.2,2.8,0.8,16,4.9|medium:82|
pumpkin|D066|Pumpkin|pumpkin|26,1,6.5,0.1,0.5,0.8,21,9|cup:116|
bottlegourd|D007|Bottle gourd|gourd|14,0.6,3.4,0,0.5,0.2,26,10|cup:116|lauki sorakkai
drumstick|D046|Drumstick|drumstick|37,2.1,8.5,0.2,3.2,0.4,30,141|piece:15|murungakkai
mushroom|J001|Mushroom|mushroom|22,3.1,3.3,0.3,1,0.5,3,2.1|cup:70|
broccoli|C500|Broccoli|broccoli|34,2.8,6.6,0.4,2.6,0.7,47,89|cup:91|
corn|D503,X518|Sweet corn|corn|86,3.3,18.7,1.4,2,0.5,2,6.8|cob:90,cup:145|
sprouts|B501,D002|Moong sprouts|sprouts|30,3,5.9,0.2,1.8,0.9,13,13.2|cup:104|
garlic|G012|Garlic|garlic|149,6.4,33,0.5,2.1,1.7,181,31|clove:3|
ginger|G014,G548|Ginger|ginger|80,1.8,17.8,0.8,2,0.6,16,5|tsp:2|
chilli|G008|Green chilli|chilli|40,2,9.5,0.2,1.5,1.2,18,242|chilli:5|
coriander|G009|Coriander leaves|coriander|23,2.1,3.7,0.5,2.8,1.8,67,27|tbsp:1|
banana|E009,E503|Banana|banana|89,1.1,22.8,0.3,2.6,0.3,5,8.7|small:80,medium:118|
apple|E001|Apple|apple|52,0.3,13.8,0.2,2.4,0.1,6,4.6|medium:180|
mango|E036|Mango|mango|60,0.8,15,0.4,1.6,0.2,11,36.4|cup:165,medium:200|
orange|E047|Orange|orange|47,0.9,11.8,0.1,2.4,0.1,40,53.2|medium:130|
papaya|D059|Papaya|papaya|43,0.5,10.8,0.3,1.7,0.3,20,60.9|cup:145|
guava|E028|Guava|guava|68,2.6,14.3,1,5.4,0.3,18,228|medium:100|
grapes|E023|Grapes|grapes|69,0.7,18.1,0.2,0.9,0.4,10,3.2|cup:150|
watermelon||Watermelon|watermelon|30,0.6,7.6,0.2,0.4,0.2,7,8.1|cup:152|
pomegranate|E055|Pomegranate|pomegranate|83,1.7,18.7,1.2,4,0.3,10,10.2|cup:174|
eggyolk|M003|Egg yolk|egg|322,15.9,3.6,26.5,0,2.7,129,0|yolk:16|
eggwhite|M002|Egg white, raw|egg|52,10.9,0.7,0.2,0,0.1,7,0|white:34|
mince|O502|Mutton mince (keema)|mutton|230,17.5,0,17.5,0,1.6,14,0|cup:220,tbsp:15|kheema
chickenmince||Chicken mince|chicken|143,17.4,0,8.1,0,0.8,6,0|cup:220,tbsp:15|keema
pork|O500,O501,O503,O504|Pork, raw|mutton|242,17,0,19,0,0.9,19,0|piece:40|ham bacon
beef||Beef, raw|mutton|250,18,0,19,0,2.2,18,0|piece:40|
pomfret|P057|Pomfret, raw|fish|120,18.8,0,4.6,0,0.8,40,0|medium:250|
mackerel|P034|Mackerel (bangda), raw|fish|170,19,0,10,0,1.3,30,0|medium:120|ayala
rohu|S006|Rohu, raw|fish|97,17.4,0,2.9,0,1,120,0|piece:90|carp
anchovy||Anchovies (nethili), raw|fish|131,20.4,0,4.8,0,3.3,147,0|cup:120|
crab||Crab meat, raw|prawn|87,18,0,1,0,0.7,89,3|cup:120|nandu
squid||Squid, raw|prawn|92,15.6,3.1,1.4,0,0.7,32,4.7|cup:120|kanava calamari
khoa|L004|Khoa (mawa)|milk|421,20,24.9,26.7,0,0.3,650,0|tbsp:18,cup:240|khoya
condensed|L508|Condensed milk|milk|321,7.9,54.4,8.7,0,0.2,284,2.6|tbsp:19,cup:304|milkmaid
milkpowder|L510,L516|Milk powder|milk|496,26.3,38.4,26.7,0,0.5,912,8|tbsp:8,cup:128|
skimmilk||Milk, skimmed|milk|35,3.4,5,0.1,0,0,122,0|glass:240,ml:1|
buttermilk|L521,L517|Buttermilk, plain|buttermilk|20,1,1.6,1,0,0,40,0|glass:240,ml:1|chaas mor
coconutmilk|H501|Coconut milk|coconut|197,2,2.8,21,0,3.3,18,1|cup:240,tbsp:15|
drycoconut|H006|Dry coconut (copra)|coconut|660,6.9,23.7,64.5,16.3,3.3,26,1.5|tbsp:5,cup:85|desiccated
coconutwater|H508|Coconut water|coconut|19,0.7,3.7,0.2,1.1,0.3,24,2.4|glass:240,ml:1|elaneer
almondmilk|H507|Almond milk, unsweetened|soymilk|15,0.6,0.6,1.2,0.2,0.3,184,0|glass:240,ml:1|
cottage|L502,L511,L518|Cottage cheese|paneer|98,11,3.4,4.3,0,0.1,83,0|cup:210|
mozzarella|L503,L513,L506|Mozzarella|cheese|280,28,3.1,17,0,0.4,505,0|slice:28,cup:112|
creamcheese|L501,L514,L515|Cream cheese|cheese|300,6,5,28,0,0.3,98,0|tbsp:15|
whippingcream|L512|Whipping cream|milk|340,2.8,2.7,36,0,0,66,0.6|tbsp:15,cup:240|
icecream|I501|Ice cream, vanilla|icecream|207,3.5,23.6,11,0.7,0.1,128,0.6|scoop:65,cup:132|
mayo|L507,X510,X509,X508|Mayonnaise|raita|680,1,1,75,0,0.2,8,0|tbsp:14|
uradwhole|B004|Whole urad, raw|urad|325,24,55,1.5,20,8,110,0|tbsp:12,cup:190|black gram
blackchana|B002|Black chana, raw|chickpea|360,19,58,5.5,18,6,150,0|tbsp:12,cup:180|kala chana kadalai
cowpea|B005|Cowpea (lobia), raw|kidneybean|336,23.5,60,1.3,10.6,8.3,110,1.5|tbsp:12,cup:170|black eyed karamani
moth|B016|Moth beans, raw|mung|343,23,61.5,1.6,16,10.8,150,4|tbsp:12,cup:190|matki
horsegram|B012|Horse gram, raw|lentil|321,22,57,0.5,5,7,287,1|tbsp:12,cup:190|kollu kulthi
soybean|B025,B503|Soya beans, raw|soya|446,36.5,30,20,9.3,15.7,277,6|tbsp:12,cup:180|
drypeas||Dried peas, raw|peas|341,24.5,60,1.2,25,4.4,55,1.8|tbsp:12,cup:190|vatana
roastedchana|B511|Roasted chana (pottukadalai)|chickpea|369,22.5,58,5.2,16,9.5,58,0|tbsp:10,cup:120|bhuna fried gram
sattu||Sattu (roasted gram flour)|flour|406,22,60,7,18,5.5,60,0|tbsp:8,cup:110|
wholewheat||Broken wheat (dalia), raw|porridge|342,12.3,75.9,1.3,12.5,2.5,35,0|cup:180,tbsp:12|cracked wheat
idliricebatter||Idli dosa batter|flour|150,4.5,30,0.6,1.5,0.9,16,0|ladle:60,cup:240|
riceflour|A505|Rice flour|flour|366,6,80,1.4,2.4,0.4,10,0|cup:120,tbsp:8|arisi maavu
cornflour|A503,K503|Cornflour|flour|381,0.3,91,0.1,0.9,0.5,2,0|tbsp:8,cup:120|cornstarch
cornmeal|A006|Maize flour (makki)|flour|362,8.1,77,3.6,7.3,3.5,6,0|cup:120,tbsp:8|
puffedricedry|A012|Puffed rice|puffedrice|402,6.3,90,0.5,1.7,4,8,0|cup:15|pori murmura
sago|I508|Sago (sabudana), dry|sabudana|358,0.2,88.7,0,0.9,1.6,20,0|cup:150,tbsp:10|javvarisi
quinoa|A009|Quinoa, raw|millet|368,14.1,64.2,6.1,7,4.6,47,0|cup:170|
amaranth|A001|Amaranth seed|millet|371,13.6,65.3,7,6.7,7.6,159,4|cup:193|rajgira
buckwheat|A514|Buckwheat|millet|343,13.3,71.5,3.4,10,2.2,18,0|cup:170|kuttu
pastadry|A507|Pasta, dry|pasta|371,13,75,1.5,3.2,1.3,21,0|cup:100|macaroni spaghetti
noodledry||Noodles, dry|noodles|360,11,74,1.5,3,1.5,20,0|cup:60,pack:70|hakka
maggi||Instant noodles, dry|noodles|440,9,62,17,3,3,30,0|pack:70|maggi
cereal|A501|Breakfast cereal|cornflakes|385,8,80,3,6,8,30,0|cup:35|muesli
cornflakesdry||Corn flakes|cornflakes|378,7,84,0.9,2.7,20,5,0|cup:28|
couscous|A502|Couscous, dry|millet|376,12.8,77.4,0.6,5,1.1,24,0|cup:173|
pav|U506,U507,U508|Pav bun|breadroll|290,9,52,5,2.5,3,100,0|pav:40|burger bun ladi
rusk||Rusk|biscuit|407,10,76,7.5,3,3,30,0|rusk:10|toast biscuit
biscuit|U500,U509|Plain biscuit|biscuit|460,7,72,16,2,3,30,0|biscuit:6|marie glucose
pizzabase|X513|Pizza base|pizza|275,8,53,3,2.5,2,60,0|base:125|
bitter|D006|Bitter gourd|gourd|21,1.4,4,0.2,3.5,0.6,20,84|cup:93,medium:100|karela pavakkai
ridge||Ridge gourd|gourd|18,0.9,3.7,0.1,1.8,0.4,14,5|cup:110|peerkangai turai
snake||Snake gourd|gourd|18,0.6,3.5,0.3,1.4,0.5,26,5|cup:110|pudalangai
ivy||Ivy gourd (tindora)|gourd|21,1.4,3.4,0.2,2.2,1,25,18|cup:100|kovakkai tendli
tinda|D073|Round gourd (tinda)|gourd|21,1.4,3.4,0.2,1,0.9,25,18|medium:60|
chayote||Chow chow|gourd|19,0.8,4.5,0.1,1.7,0.3,17,7.7|cup:130|chayote
yam|F018|Yam (suran)|sweetpotato|97,2.5,20.5,0.2,3.5,1,30,8|cup:140|senai jimikand
taro|F004|Colocasia (arbi)|potato|97,2.5,20,0.2,3.5,1,40,3|cup:120|seppankizhangu
tapioca||Tapioca (kappa)|sweetpotato|160,1.4,38,0.3,1.8,0.3,16,20.6|cup:206|cassava maravalli
rawbanana||Raw banana|banana|98,1.3,23,0.3,2.6,0.6,8,16|medium:150|vazhakkai plantain
bananaflower||Banana flower|cabbage|40,1.7,8,0.6,4.5,1.6,32,16|cup:100|vazhaipoo
bananastem||Banana stem|cabbage|18,0.5,4,0.1,1.9,1.1,10,7|cup:100|vazhaithandu
jackfruitraw||Raw jackfruit|sweetpotato|51,2.6,9.4,0.3,2.8,1.7,30,14|cup:150|kathal
jackfruit|E030|Jackfruit, ripe|mango|88,1.9,19.8,0.6,1.5,0.5,20,14|cup:150|palapazham
radish|F010,F009,F501|Radish|beetroot|18,0.7,3.9,0.1,1.7,0.4,30,17|medium:80,cup:116|mooli mullangi turnip
clusterbeans||Cluster beans|beans|40,3.2,8,0.4,5.7,1,130,49|cup:100|gavar kothavarangai
broadbeans|D508|Broad beans|beans|48,4.5,7,0.7,5,1.4,50,12|cup:110|avarakkai sem
doublebeans||Field beans, fresh|beans|60,4.8,9.5,0.4,4,1.2,40,15|cup:140|mochai
greenchana||Green chana, fresh|peas|160,9,25,2.5,8,2,60,20|cup:150|hara chana
fenugreek|C020|Fenugreek leaves|spinach|49,4.4,6,0.9,4.5,1.9,274,52|cup:30|methi
amaranthleaf|C004,C008,C026,C031,D500,C502|Amaranth leaves|spinach|35,3.6,4.5,0.5,3.5,4.5,300,60|cup:30|keerai bathua mustard greens
drumstickleaf||Drumstick leaves|spinach|64,9.4,8.3,1.4,2,4,185,52|cup:21|moringa murungai
dill||Dill leaves|coriander|43,3.5,7,1.1,2.1,6.6,208,85|cup:9|suva
mint|G016|Mint leaves|coriander|48,3.7,8.4,0.7,6.8,5,243,13|tbsp:2|pudina
curryleaf|G010|Curry leaves|coriander|108,6.1,18.7,1,6.4,0.9,830,4|sprig:2|kariveppilai
springonion|G547,D501,D058|Spring onion|onion|32,1.8,7.3,0.2,2.6,1.5,72,19|cup:100,tbsp:6|
shallot|G546|Small onion|onion|72,2.5,16.8,0.1,3.2,1.2,37,8|piece:10,cup:160|sambar shallot
lettuce|C025|Lettuce|spinach|15,1.4,2.9,0.2,1.3,0.9,36,9|cup:36|
celery|D037|Celery|coriander|16,0.7,3,0.2,1.6,0.2,40,3|cup:101|
babycorn|D042|Baby corn|corn|26,2.5,4,0.3,2,0.4,8,6|piece:10,cup:130|
lotusstem|F005,D091|Lotus stem|beetroot|74,2.6,17.2,0.1,4.9,1.2,45,44|cup:120|kamal kakdi
avocado||Avocado|guava|160,2,8.5,14.7,6.7,0.6,12,10|medium:150|butter fruit
rawmango|D057|Raw mango|mango|60,0.7,14,0.3,1.8,0.4,12,60|medium:150,tbsp:12|kairi
tomatopuree|X504,X505,X503|Tomato puree|tomato|45,1.6,9.5,0.3,1.9,1.5,18,14|tbsp:16,cup:245|sauce
ketchup||Tomato ketchup|tomato|112,1.3,26,0.2,0.3,0.4,18,4|tbsp:17|sauce
greenchutney||Green chutney|chutney|60,2.5,8,2.5,3,2.5,80,30|tbsp:15|
soysauce|X501,X507,X500,X514|Soy sauce|jaggery|60,8,5.5,0.5,0.8,1.9,19,0|tbsp:16,tsp:5|
chillisauce|G517|Chilli sauce|chilli|93,1.9,19,0.9,1.9,1.6,14,27|tbsp:16,tsp:5|schezwan
tamarind|E064|Tamarind|jaggery|239,2.8,62.5,0.6,5.1,2.8,74,3.5|tbsp:10|imli puli
lemon|E520,E033,E034,G550,G552|Lemon juice|lemonade|25,0.4,8,0.2,0.3,0.1,7,46|tbsp:15,lemon:30|nimbu
vinegar|G532,G538,G543,G539|Vinegar|lemonade|20,0,0.6,0,0,0,6,0|tbsp:15|
cocoa|V501,V504|Cocoa powder|hotchocolate|357,19.6,57.9,13.7,33,13.9,128,0|tbsp:7|
chocolate|I509|Dark chocolate|chocsauce|546,4.9,61,31,7,8,56,0|piece:10|
milkchocolate||Milk chocolate|chocsauce|535,7.6,59,30,3.4,2.4,189,0|piece:7|dairy milk
coffeepowder|V502|Instant coffee powder|coffee|250,12,41,0.5,0,4.4,141,0|tsp:2|
tea|V510,V511|Tea leaves|chai|0,0,0,0,0,0,0,0|tsp:2|
icingsugar|I504,I503,I505|Icing sugar|sugar|389,0,99.8,0,0,0,1,0|tbsp:8,cup:125|
jam|W504,W505,W501,W502,I510,I511|Jam|jam|270,0.4,69,0.1,1,0.5,20,5|tbsp:20,tsp:7|jelly
margarine|T504|Margarine|butter|717,0.2,0.7,80.5,0,0,3,0|tbsp:14|dalda vanaspati
sesame|H011,G513,G032|Sesame seeds|sprouts|573,17.7,23.5,49.7,11.8,14.6,975,0|tbsp:9,tsp:3|til ellu poppy
sesameoil|T509|Sesame oil|oil|884,0,0,100,0,0,0,0|tsp:4.5,tbsp:13.6|gingelly nallennai
mustardoil|T510|Mustard oil|oil|884,0,0,100,0,0,0,0|tsp:4.5,tbsp:13.6|
oliveoil|T502|Olive oil|oil|884,0,0,100,0,0.6,1,0|tsp:4.5,tbsp:13.6|
pistachio|H018|Pistachios|almond|560,20,27.5,45.3,10.6,3.9,105,5.6|pista:0.7,handful:28|pista
mixednuts|H505,H502,H017,H020,H500,H503|Mixed nuts and seeds|cashew|600,18,22,51,8,3.7,90,1|handful:28,tbsp:9|melon sunflower pumpkin seeds
chia|H506|Chia seeds|ragi|486,16.5,42.1,30.7,34.4,7.7,631,1.6|tbsp:12|sabja
flax||Flax seeds|sprouts|534,18.3,28.9,42.2,27.3,5.7,255,0.6|tbsp:10|alsi
pineapple|E053|Pineapple|papaya|50,0.5,13.1,0.1,1.4,0.3,13,47.8|cup:165,slice:80|
juice|E518,V509,V500,V508,V503,V505,X512|Fruit juice|lemonade|46,0.5,11,0.1,0.2,0.2,10,30|glass:240,ml:1|orange juice
strawberry|E063,E513,E500,E501,E505,E022|Strawberry|watermelon|33,0.7,7.7,0.3,2,0.4,16,58.8|cup:150|berries
cherry|E014,E504|Cherries|pomegranate|63,1.1,16,0.2,2.1,0.4,13,7|cup:140|
candied|E511,E015,E506,E514,E005,E006,E516|Dried or candied fruit|raisin|300,1.5,75,0.4,3,1,30,1|tbsp:10|tutti frutti
pear|E051,E509,E050,E054|Pear|guava|57,0.4,15.2,0.1,3.1,0.2,9,4.3|medium:178|plum peach
kiwi|E502,E062|Kiwi|guava|61,1.1,14.7,0.5,3,0.3,34,92.7|kiwi:75|
custardapple||Custard apple|guava|94,2.1,23.6,0.3,4.4,0.6,24,36|medium:150|sitaphal
sapota||Sapota (chikoo)|dates|83,0.4,20,1.1,5.3,0.8,21,14.7|medium:80|sapodilla
muskmelon||Muskmelon|papaya|34,0.8,8.2,0.2,0.9,0.2,9,36.7|cup:160|
sweetlime||Sweet lime (mosambi)|orange|43,0.8,9.3,0.3,0.5,0.7,40,50|medium:150|
plum||Plum|grapes|46,0.7,11.4,0.3,1.4,0.2,6,9.5|plum:66|
litchi|E035|Litchi|grapes|66,0.8,16.5,0.4,1.3,0.3,5,71|litchi:10|
fig||Figs, dried|dates|249,3.3,63.9,0.9,9.8,2,162,1|fig:15|anjeer
amla|E507,E515|Amla|grapes|48,0.9,10.7,0.6,4.3,1.2,25,300|amla:30|gooseberry
woodapple|E067|Wood apple|pumpkin|134,1.8,31,0.4,5,0.6,85,8|medium:150|bael
sugarcane||Sugarcane juice|lemonade|60,0.1,15,0.1,0,0.4,10,2|glass:240,ml:1|
cumin|G025|Cumin seeds|coriander|375,17.8,44.2,22.3,10.5,66,931,7.7|tsp:2|jeera
mustard|H013,G533|Mustard seeds|ragi|508,26,28,36.2,12.2,9.2,266,7|tsp:3|kadugu rai
spices|G516,G031,G523,G033,G023,G518,G024,G020,G512,G022,G019,G535,G021,G554,G536,G510,G028,G026,G529,G527,G526,G027,G515,A512,G511,G520,G531,G524,G545,G537,G521,G525,G555,X517,G534,C028,G551,G542|Spice powders and whole spices|chilli|315,12,50,12,25,20,600,20|tsp:2,tbsp:7|masala chilli turmeric garam
olives|D504,D507,D505,D506|Olives or pickle|grapes|115,0.8,6,10.7,3.2,3.3,88,1|tbsp:9|
breadcrumbs||Bread crumbs|bread|395,13,72,5,4.5,4.8,183,0|tbsp:8,cup:108|
boondi||Boondi|chickpea|540,13,42,36,5,3,40,0|tbsp:6,cup:60|
sevmix||Sev or mixture|chickpea|550,14,45,35,6,4,50,0|tbsp:6,cup:50|namkeen farsan bhujia
papad||Papad, raw|semolina|330,24,54,2,12,8,90,0|papad:10|appalam
popcorn||Popcorn, plain|corn|387,13,78,4.5,14.5,3.2,7,0|cup:8|
starch|K504,K500,K501,G544,U505,K506,K507,G540,G541,G528,G509|Seasoning|chilli|0,0,0,0,0,0,0,0|tsp:3|
cookedmutton||Mutton, cooked|muttoncurry|258,25.5,0,16.5,0,1.9,17,0|piece:30|
sodasoft||Cola or soft drink|icedtea|42,0,10.6,0,0,0,2,0|glass:240,can:330,ml:1|coke pepsi
beer||Beer|icedtea|43,0.5,3.6,0,0,0,4,0|glass:330,ml:1|
`.trim().split('\n');
