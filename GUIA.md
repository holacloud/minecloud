# Guía de MineCloud

Guía de juego de las mecánicas de fauna: cómo se consigue cada cosa y para qué sirve. Los nombres de objetos
y recetas aparecen tal y como salen en el juego (en inglés).

## Etiquetas: buscar en el inventario y en las recetas

El inventario (E) y las recetas (C) buscan también por etiquetas: `#construcción #azul` son los objetos de construcción
**y** azules, y `#azul brick` añade el texto "brick" (el texto sigue buscando por nombre, como siempre). Valen en
español o en inglés, con tilde o sin ella (`#construccion`), y a medias (`#const`). Debajo del buscador hay una línea con
las etiquetas más útiles de lo que se está viendo, para tocarlas; las que no caben se escriben a mano. Cada casilla
lleva en su borde, en letra pequeña, las etiquetas más concretas de su objeto. Una receta tiene las etiquetas de lo que fabrica. La búsqueda se
vacía cada vez que se abre el panel.

| Familia | Etiqueta |
|---|---|
| Construir | `#construcción`, `#madera`, `#piedra`, `#metal`, `#vidrio`, `#lana` |
| Minar y terreno | `#mineral`, `#naturaleza` |
| Muebles y casa | `#mueble`, `#almacén`, `#luz`, `#decoración` |
| Electricidad y máquinas | `#eléctrico`, `#lógica`, `#mecanismo`, `#transporte` |
| Equipo | `#herramienta`, `#arma`, `#armadura` |
| Comer y cultivar | `#comida`, `#bebida`, `#cultivo`, `#planta` |
| Animales | `#animal`, `#huevo`, `#fósil`, `#cebo` |
| Ciencia | `#química`, `#elemento`, `#ciencia`, `#microscopio`, `#muestra` |
| Colores | `#blanco`, `#gris-claro`, `#gris`, `#negro`, `#marrón`, `#rojo`, `#naranja`, `#amarillo`, `#lima`, `#verde`, `#cian`, `#azul-claro`, `#azul`, `#morado`, `#magenta`, `#rosa` |

Casi todas salen solas de los datos de cada objeto (`js/game/item_tags.js`); un objeto nuevo sin familia hace fallar
`test/js/item_tags.test.js`.

## Recursos de los mobs

Los animales y criaturas dan recursos de cuatro formas: al **recolectarlos** con clic derecho, al
**golpearlos**, como **botín al derrotarlos** y, en el caso de los pájaros, **mudando plumas** por su cuenta. Todo
recurso sirve para algo: entra en al menos una receta, se come o protege.

### Recolectar (clic derecho)

| Qué | Con qué en la mano | Sobre | Resultado | Espera |
|---|---|---|---|---|
| Esquilar | `iron_shears` | oveja | 1–3 `white_wool`; la oveja queda esquilada y la lana vuelve a crecer | 150 s |
| Recortar pelo | `iron_shears` | cabra, camello, caballo, perro, gato, zorro, conejo, topo | 1 `fur` | 120 s por animal |
| Ordeñar | `glass` (se gasta) | cabra, camello | 1 `milk` | 60 s por animal |
| Recoger miel | cualquier cosa | colmena | 1–2 `honeycomb` | 120 s por colmena |

**La colmena:** si recoges la miel sin una `torch` en la mano, la colonia se enfada y te persigue. Con una
antorcha en la mano el humo calma a las abejas, y también las tranquiliza si ya estaban enfadadas.

### Golpear sin matar

Algunos animales sueltan algo al golpearlos, con cierta probabilidad y una espera por animal:

| Animal | Suelta | Probabilidad | Espera |
|---|---|---|---|
| Pato, guacamayo, búho, buitre | `feather` | 40 % | 8 s |
| Águila | `feather` | 50 % | 8 s |
| Lagarto | `scale` | 35 % | 10 s |
| Tortuga | `shell` | 15 % | 60 s |
| Luciérnagas | `glow_dust` | 30 % | 20 s |
| Banco de peces | captura un pez: `raw_fish` | 20 % | — |

Además, los patos, guacamayos, búhos y buitres cercanos sueltan de vez en cuando una pluma por su cuenta.

### Botín al derrotar

Solo hay botín cuando el mob lo derrota el jugador. Las presas de depredadores (zorro, búho, águila) no dejan
nada. Donde hay porcentaje, es la probabilidad de que salga ese objeto.

Daño de cada golpe del jugador: **4** a mano (o con cualquier objeto que no sea una espada), **5** con
`wood_sword`, **6** con `stone_sword`, **7** con `iron_sword` y **8** con `gold_sword`. Los animales pacíficos
tienen 12 de vida: **3 golpes** a mano, 2 con una espada de piedra o mejor. La serpiente recibe la mitad de cada
golpe. Una abeja cae al primer golpe (la colmena no se puede destruir); los bancos de peces, las nubes de
luciérnagas y el fuego fatuo no tienen vida.

| Mob | Botín |
|---|---|
| Oveja | 1–2 `white_wool` |
| Pato, guacamayo | 1–3 `feather` |
| Águila, buitre | 2–3 `feather` |
| Cerdo, jirafa, caballo | 1–2 `leather` |
| Camello | 1–2 `leather`, `fur` (50 %) |
| Cabra | 1 `leather`, 1 `fur` |
| Murciélago | `leather` (50 %) |
| Perro, gato, conejo | 1 `fur` |
| Tortuga | 1 `shell` |
| Lagarto | 1–2 `scale` |
| Rana | `venom_sac` (15 %) |
| Abeja | `honeycomb` (10 %) |
| Araña | `venom_sac` (50 %), `white_wool` (30 %) |
| Monstruo de cueva | 1–3 `leather`, `glow_dust` (50 %) |
| Escorpión | `venom_sac`, `shell` (25 %) |
| Serpiente | 1–2 `scale`, `venom_sac` (60 %) |
| Cangrejo | 1–2 `shell` |
| Zorro | 1–2 `fur` |
| Búho | 1–3 `feather` |
| Topo gigante | 1–2 `fur` |
| Golem de tormenta | 2–3 `glow_dust`, 1–2 `iron_ore` |
| Sombra errante | 1–2 `shadow_essence` |
| Fuego fatuo | `glow_dust` al atraparlo; lo suelta él mismo |

**La sombra errante:** si la ahuyentas con luz (antorcha) en lugar de desterrarla a golpes, hay un 50 % de que deje
1 `shadow_essence`, siempre que estés a menos de 16 bloques.

### Recetas

| Resultado | Ingredientes |
|---|---|
| `cooked_fish` | `raw_fish` + `coal_ore` |
| `honey_bottle` | `honeycomb` + `glass` |
| `cheese` | 2 `milk` |
| `antivenom` | `venom_sac` + `milk` |
| `leather` (curtir) | 2 `fur` + `wood` |
| `warm_coat` | 3 `leather` + 2 `fur` |
| `scale_mail` | 6 `scale` + 2 `leather` |
| `feather_cape` | 6 `feather` + 2 `white_wool` |
| `bed` (de plumas) | 4 `feather` + 2 `white_wool` + 3 `planks` |
| 4 `torch` | `glow_dust` + `wood` |
| 4 `limestone` | `shell` + `sand` |
| 2 `obsidian` | `shadow_essence` + 2 `stone` |

### Comida y remedios (tecla G)

| Objeto | Vida | Efecto |
|---|---|---|
| `raw_fish` | +1 | — |
| `cooked_fish` | +6 | — |
| `honey_bottle` | +5 | devuelve el `glass` |
| `cheese` | +7 | — |
| `milk` | +2 | quita el veneno; devuelve el `glass` |
| `antivenom` | +1 | quita el veneno y da **3 minutos de inmunidad** al veneno; devuelve el `glass` |

### Equipo pasivo

Basta con llevarlo en el inventario; no hace falta equiparlo. Pulsar G con una prenda explica en el chat lo que
hace.

| Prenda | Efecto |
|---|---|
| `warm_coat` | −1 de daño por cada ataque de criatura |
| `scale_mail` | −2 de daño por cada ataque de criatura, sin bajar nunca de 1 |
| `feather_cape` | −60 % de daño por caída |
| `shield` | solo en la mano izquierda: −50 % de los ataques de criaturas de frente (después de restar la armadura); ver «La mano izquierda» |

Si llevas el abrigo y la cota a la vez, solo cuenta la mejor de las dos.

### Consejos

- **Contra el veneno** (serpientes, escorpiones): lleva `milk` o, mejor aún, `antivenom` antes de entrar en el
  desierto o la roca.
- **Plumas y lana** para la `feather_cape`: las plumas se consiguen sin matar a nadie, golpeando patos o esperando a
  que muden; la lana, esquilando ovejas.
- **Antorchas sin carbón:** el `glow_dust` de las luciérnagas o de un fuego fatuo atrapado da 4 antorchas con un
  solo `wood`.

## Domesticar y criar

### Domesticar

Coge en la mano la comida que le gusta al animal y haz clic derecho sobre él. Cada intento gasta una unidad.

- **Si sale bien:** aparecen corazones y el mensaje "You tamed the …!".
- **Si falla:** sale humo gris. Prueba otra vez.

| Animal | Comida | Probabilidad por intento |
|---|---|---|
| Oveja | `tall_grass`, `wheat`, `flower_yellow`, `leaves` | 1/3 |
| Pato | `tall_grass`, `wheat_seeds`, `raw_fish`, `flower_yellow` | 1/3 |
| Cerdo | `mushroom_brown`, `mushroom_red`, `wheat`, `honeycomb` | 1/3 |
| Jirafa | `acacia_leaves`, `leaves`, `jungle_leaves`, `birch_leaves` | 1/4 |
| Perro | `raw_fish`, `mushroom_brown` | 1/2 |
| Gato | `raw_fish`, `milk`, `cold_milk`, `mushroom_brown` | 1/2 |
| Guacamayo | `flower_red`, `flower_yellow`, `cherry_leaves` | 1/3 |
| Camello | `cactus`, `tall_grass`, `wheat` | 1/3 |
| Cabra | `leaves`, `tall_grass`, `wheat` | 1/3 |
| Caballo | `tall_grass`, `wheat`, `flower_yellow`, `honeycomb` | 1/4 |

Solo se domestican los de esta tabla. Las criaturas hostiles (araña, escorpión, serpiente, sombra…) y los animales
salvajes con comportamiento propio (zorro, conejo, búho, topo gigante, cangrejo, rana, lagarto, tortuga, castor, peces,
aves rapaces, abejas, hormigas, murciélagos, fuego fatuo…) no se pueden domesticar. Si les ofreces comida, no se gasta.

### Animales domesticados

- **Te siguen** y se reparten a tu alrededor, cada uno con el sitio que ocupa su cuerpo. Si te alejas más de 20 bloques
  o se atascan, reaparecen en un hueco libre cerca de ti.
- **Sentarse y quedarse quietos:** clic derecho con la mano vacía. Otro clic vuelve a ponerlos a seguirte.
  - En el caballo es **Shift + clic**, porque el clic normal lo monta.
- **No desaparecen** al alejarte, a diferencia de los salvajes.
- **Los guarda el servidor:** los ven los demás jugadores, y te esperan en cualquier navegador desde el que entres
  como el mismo jugador. Al entrar, los que te siguen aparecen a tu lado; los sentados siguen donde los dejaste, crías
  incluidas.
- **Solo te hacen caso a ti:** nadie más puede sentarlos, darles de comer, montarlos, golpearlos ni llevárselos. Los
  demás los ven seguirte, o sentados en su sitio.
- **No se pueden dejar sentados** en la parcela de otro jugador (salvo que te haya invitado) ni en la zona de inicio:
  ahí solo te siguen.
- El servidor guarda hasta **100** animales de cada jugador. Los que pasen de ahí viven solo en tu navegador, como antes.
- Los que domesticaste antes de que el servidor los guardara estaban en tu navegador: pasan al servidor solos en cuanto
  vuelves a estar cerca de donde los dejaste.
- El perro y el gato siguen haciéndose amigos tuyos solos, como antes. Domesticarlos permite además sentarlos.
- Una cabra domesticada deja de embestirte y te sigue saltando por las rocas.

### Criar

1. Dale de comer a un animal **domesticado y adulto**: entra en modo amor durante 20 s, con corazones.
2. Si hay otro de su especie en modo amor a menos de 8 bloques, se buscan y nace una **cría**.
3. Cada padre necesita **2 minutos** de descanso antes de volver a criar (dice "not hungry").

La cría:

- Nace a la mitad de tamaño y crece hasta adulta en unos **5 minutos**. Darle de comer acelera el crecimiento.
- Sigue a uno de sus padres.
- No puede criar ni ser montada hasta que crece ("too young to ride").
- Hereda los genes de sus padres: color del pelaje, tamaño de adulta y velocidad (ver Genética).

### Genética

Cada animal domesticado lleva tres genes, con dos alelos cada uno (uno de cada padre):

- **Pelaje:** una cadena de dominancia por especie (cabra: blanco > marrón; caballo: tordo > castaño > negro >
  alazán; gato: atigrado > naranja > crema; guacamayo: verde > azul > rojo > amarillo) y el alelo raro albino,
  recesivo ante todos.
- **Tamaño:** `L` / `l` con dominancia incompleta: `LL` grande (×1,15), `Ll` normal, `ll` pequeño (×0,85).
- **Velocidad:** `N` normal > `f` rápido > `s` lento (×1, ×1,3, ×0,75), también al galopar.

Los salvajes reciben genes al azar que concuerdan con su color al domesticarlos. El 2 % de las crías nace con una
mutación: uno de sus alelos de pelaje pasa a albino. El **cuaderno de cría** (`breeding_notebook`: 2 `planks` + 1
`feather`), con clic derecho sobre un domesticado, muestra su genotipo, fenotipo, padres y abuelos y, tras leer a
otro de la misma especie, el cuadro de Punnett de sus crías.

### Convivencia con otros usos del clic derecho

- Las `iron_shears` siguen esquilando y el `glass` sigue ordeñando (ver Recursos de los mobs).
- La mano vacía sienta a los domesticados.
- El cuaderno de cría lee sus genes.
- Con el caballo, el clic con la mano vacía sigue montándolo.

## Cebos y trampas

### Recetas

| Resultado | Ingredientes |
|---|---|
| 4 `bait_seeds` | 2 `tall_grass` |
| 2 `bait_seeds` | `wheat_seeds` |
| 3 `bait_worms` | 2 `dirt` |
| 2 `bait_meat` | `leather` + `mushroom_brown` |
| 2 `bait_fish` | `raw_fish` |
| 2 `bait_honey` | `honeycomb` |
| `fishing_rod` | 2 `wood` + `iron_ore` |
| `bug_net` | `wood` + 2 `white_wool` |
| `cage_trap` | 4 `planks` + 2 `iron_ore` |

El `firefly_jar` no se fabrica: se consigue cazando luciérnagas con la red.

### Cebos

Con un cebo en la mano, haz clic derecho en el suelo para dejar un montoncito.

- Dura **2 minutos** y atrae a los animales que les gusta en un radio de **16 bloques**.
- Los animales acuden, comen bajando la cabeza y el montón va encogiendo.
- Después se quedan por la zona entre 25 y 40 segundos.

| Cebo | Atrae a |
|---|---|
| `bait_seeds` | oveja, pato, cerdo, jirafa, guacamayo, camello, cabra, caballo, castor, hormiga |
| `bait_worms` | pato, cerdo, rana, tortuga, lagarto, escorpión (y los peces, pero solo en el anzuelo de la caña) |
| `bait_meat` | perro, gato, araña, monstruo de cueva, hormiga |
| `bait_fish` | gato, tortuga, cangrejo |
| `bait_honey` | abeja (liban el cebo en lugar de las flores), hormiga |

Los animales salvajes con comportamiento propio (zorro, conejo, búho, buitre, águila, serpiente, topo gigante) no van
hacia los cebos, y por eso ni su ficha del bestiario ni el aviso «Lures: …» del chat los nombran: su
movimiento no atiende a `getMobGoal`. Solo si uno pasa por casualidad a menos de 1,4 bloques lo mordisquea. Las mascotas
que te siguen también los ignoran. Las hormigas no vienen sueltas: si el cebo está cerca, abren un camino hasta él.

### Jaula (`cage_trap`)

1. Haz clic derecho en el suelo para colocarla. La puerta queda mirando hacia ti.
2. Con un cebo en la mano, haz clic derecho sobre la jaula vacía para meterlo dentro.
3. Cuando un animal entra a comer, la puerta se cierra de golpe y el animal queda atrapado.
4. Haz clic derecho sobre la jaula o sobre el animal atrapado y obtendrás **el huevo de ese animal** y la jaula.

Si la jaula está vacía y no llevas un cebo en la mano, el clic derecho la recoge.

**Caben:** oveja, pato, cerdo, perro, gato, araña, rana, tortuga, lagarto, escorpión, cabra, cangrejo, castor, zorro,
conejo, serpiente y topo gigante. Estos cuatro últimos no van hacia el cebo: solo caen si pisan la jaula por casualidad.

**No caben:** los animales grandes, los voladores y los peces.

**Nunca caen:** los animales domesticados y los que se montan (el cebo de una jaula tampoco atrae a las mascotas).
A las ranas, los lagartos y las tortugas, que se mueven a su manera, el cebo de la jaula los empuja hasta el centro.

Las jaulas, también con su animal dentro, se guardan al recargar la página. Solo existen en tu navegador.

### Caña de pescar (`fishing_rod`)

1. Haz clic derecho apuntando al agua (hasta 9 bloques) para lanzar. Verás el sedal y el corcho.
2. Espera a que pique: el corcho se hunde, salpica y suena.
3. Tienes **1,1 segundos** para recoger con otro clic derecho.

| Captura | Probabilidad |
|---|---|
| `raw_fish` | 72 % |
| `shell` | 12 % |
| Basura (`leaves`, `wood`, `dirt` o `tall_grass`) | resto |

**Para que piquen antes:**

- Lleva `bait_worms` o `bait_fish` en el inventario. Se gasta uno por lanzamiento.
- Pesca cerca de un banco de peces. Los peces se acercan nadando.

El sedal se corta si cambias de objeto o te alejas.

### Red (`bug_net`)

Haz clic derecho con la red sobre una criatura pequeña cercana (hasta 4,5 bloques):

| Criatura | Obtienes |
|---|---|
| Luciérnagas | `firefly_jar` (la nube pierde luciérnagas y desaparece si quedan pocas) |
| Abeja | `bee_egg` |
| Murciélago | `bat_egg` |
| Fuego fatuo | `glow_dust` |
| Hormiguero | `ant_colony_jar` |

### Frasco de luciérnagas (`firefly_jar`)

- Haz clic derecho en el suelo para colocarlo. Es una lámpara: las luciérnagas parpadean dentro y brillan, con bloom
  en Ultra.
- Clic derecho sobre el frasco: lo recoges.
- Clic derecho con la red: liberas las luciérnagas.

Los frascos colocados se guardan al recargar la página.

## Bestiario

Un cuaderno de campo con todo lo que vive en el mundo: 35 animales y criaturas y 17 organismos microscópicos, 52 tarjetas
en total, en el idioma del juego (`js/game/bestiary_text.js`). Los [animales extintos](#animales-extintos) van aparte.

- **Abrir:** tecla **B**, o el botón "Bestiario (B)" de la pestaña Juego del menú de pausa.
- **Cerrar:** Escape, B, el botón "Cerrar" o un clic fuera del panel.

### Descubrir especies

Una especie queda descubierta cuando la ves de cerca: a menos de 12 bloques y mirando hacia ella, o a menos de 2,5
bloques aunque no la mires. Al descubrir una nueva aparece el aviso "Nueva entrada en el bestiario: …" con un acorde suave.
Derrotar a una criatura que aún no conocías también la descubre.

### Qué muestra

- **Cuadrícula de tarjetas:**
  - Las especies descubiertas aparecen con su retrato en color, hecho con su propio modelo.
  - Las que faltan salen como una silueta negra con "???" y una pista de dónde encontrarlas.
  - Arriba se ve el progreso, por ejemplo "12 / 52 descubiertas".
- **Ficha de cada especie:**
  - El modelo girando en 3D.
  - Una descripción de su comportamiento y de cómo interactuar con ella.
  - Etiquetas de temperamento (pasivo, amistoso, neutral u hostil) y de actividad ("Actividad: de día"…).
  - Hábitat.
  - Las tablas de las otras mecánicas: **Dieta** (con qué se domestica; solo sale en los que se pueden domesticar),
    **Botín** (qué recursos da) y **Cebos** (los que le hacen acudir; solo sale en los que van hacia un cebo;
    en los peces, **Cebo de anzuelo**: lo que se pone en la caña).
  - Número de encuentros, criaturas derrotadas y fecha del primer avistamiento.

Solo cuentan como derrotadas las criaturas que derrota el jugador, no las que cazan otros animales. El progreso
se guarda en el navegador.

Los 17 organismos del [microscopio](#microscopio-y-tardígrados) son tarjetas más, pero solo se descubren
identificándolos en su panel. Su ficha enseña su dibujo animado y su tamaño real, sin temperamento, dieta, objetos ni
derrotas. No cuentan para el cuaderno completo: el contador suma las 52 tarjetas, pero el aviso "¡Tu bestiario está
completo!" y el código de la última página (`B31X`) solo miran los 35 animales y criaturas, y pueden salir con el contador
en "35 / 52". Uno de esos 35, el golem de cobre, no aparece solo: hay que construirlo, o sacarlo de su huevo.

### Animales extintos

Una especie con `hiddenUntilDiscovered: true` en su `info` (`js/mobSpecies.js`) es un animal extinto: no aparece por su
cuenta, y solo se ve cuando alguien encuentra su fósil y lo devuelve a la vida. En el bestiario van al final del panel,
bajo el título **Animales extintos**, y solo si hay alguno en el juego:

- **Tarjeta secreta.** Mientras no hayas visto uno vivo, su tarjeta es igual para todos: una silueta con un "?", sin
  nombre y sin hábitat, y su ficha solo dice "Un animal extinto. Encuentra su fósil y devuélvelo a la vida para verlo.".
- **Descubrirlo** es verlo de cerca, como a cualquier otro; vale el que haya revivido otro jugador. Entonces su tarjeta
  es como las demás, con la etiqueta "Extinto", y su hábitat dice dónde y cuándo vivió de verdad.
- **Cuenta propia.** Junto al título pone cuántos llevas "vistos con vida". No suman en el contador de arriba ni hacen
  falta para el cuaderno completo ni para el código `B31X`.
- **Evolución.** Si la especie dice `ancestorOf: '<especie viva>'`, es su antepasado o un pariente antiguo, y la ficha de
  las dos enseña un pequeño árbol: los retratos de los extintos, una flecha y el del animal que vive hoy, con "Extinto"
  o "Vive hoy" debajo. El que aún no has descubierto sale sin nombre (el extinto, con su "?"). Un clic en un retrato
  lleva a su tarjeta. Varias especies extintas pueden nombrar a la misma viva.
- La hierba alta y las hojas no dan nunca el huevo de un animal extinto; `/mob` sí lo hace aparecer.

La guía los reúne en el tema 261, con una fila por especie; no salen en el índice de mobs (16).

Los que hay en el juego (su fósil, de qué animal de hoy son antepasados y cómo se portan):

| Animal | Tema | Antepasado de | Fósil | Cómo es en el juego |
|---|---|---|---|---|
| Dodo (`dodo`) | 265 | — | `fossil_dodo`, en `old_bones` | Pasea y picotea; confiado: va andando hasta el jugador más cercano que esté a menos de 6 bloques (y a menos de 8 de su casa) y se para a 1,7. 12 de vida, 1–2 `feather`. Se domestica con `wheat_seeds`, `wheat`, `mushroom_brown` o `flower_red` (1 de 2). Sin cebo; cabe en la jaula. |
| Eohippus (`eohippus`) | 268 | caballo | `fossil_eohippus`, en `fossil_rock_rare` | Un caballito del tamaño de un perro que pasta. 8 de vida, 1 `leather`. Se domestica con lo que come el caballo (`tall_grass`, `wheat`, `flower_yellow`, `honeycomb`; 1 de 3) y no se puede montar. Sin cebo; cabe en la jaula. |
| Kubanochoerus (`kubanochoerus`) | 269 | cerdo | `fossil_kubanochoerus`, en `fossil_rock_rare` | Un cerdo gigante con un cuerno en la frente; hoza. Neutral: si le pegas, agacha la cabeza 0,7 s y carga unos 3 bloques en línea recta (3 de daño y un empujón, solo a quien le pegó). 24 de vida, 2–4 `leather`. No se domestica, ni cebo ni jaula. |
| Trilobites (`trilobite`) | 266 | — | roca, común; 4 bloques de agua | Marino. Camina por el fondo, sube escalones de un bloque y descansa a menudo; al golpearlo, 6 veces de cada 10 se enrolla en una bola de 3 a 5,5 s. 2 golpes. Pacífico |
| Amonites (`ammonite`) | 267 | — | roca, común; 6 bloques de agua | Marino. Flota a media agua y avanza a chorros con la concha por delante. 3 golpes; deja 1 `shell`. Pacífico |
| Plesiosaurio (`plesiosaur`) | 270 | — | esqueleto (3 piezas), legendario, peso 2; 120 bloques de agua | Marino, 5 bloques de largo. Nada con cuatro aletas a 1,1 bloques/s y cada 35 a 60 s sube a sacar la cabeza del agua para respirar. 10 golpes. Pacífico |
| Lobo terrible (`dire_wolf`) | 271 | perro | `fossil_dire_wolf`, en `fossil_rock_rare` | Un lobo grande y pesado. Hostil de día y de noche: va a por el jugador más cercano a menos de 16 bloques (el mismo para todos; lo elige el servidor), corre a 2,4 bloques/s y muerde 3 de daño; suelta a más de 24 bloques de él o de 32 de su casa. 16 de vida, 1–2 `fur`. No se domestica, ni cebo ni jaula. |
| Esmilodón (`smilodon`) | 272 | gato | `fossil_smilodon`, en `fossil_rock_rare` | El felino de dientes de sable. Hostil de día y de noche: viene desde 12 bloques, corre a 2 bloques/s y pega 5 de daño; suelta a más de 18 bloques de él o de 26 de su casa. 20 de vida, 1–2 `fur` y 1 `leather` (50 %). No se domestica, ni cebo ni jaula. |
| Sivaterio (`sivatherium`) | 273 | jirafa | `fossil_sivatherium`, en `fossil_rock_rare` | Una jirafa con cuerpo de alce, de 2,8 bloques hasta la punta de los cuernos; pasta. Pacífico. 28 de vida, 2–4 `leather`. Se domestica con las hojas de la jirafa (`acacia_leaves`, `leaves`, `jungle_leaves`, `birch_leaves`; 1 de 4). Sin cebo ni jaula. |
| Titanotylopus (`titanotylopus`) | 274 | camello | `fossil_titanotylopus`, en `fossil_rock_rare` | Un camello gigante de 3,4 bloques; pasta y se tumba como el camello. Pacífico. 30 de vida, 2–4 `leather` y 1–2 `fur`. Se domestica con lo que come el camello (`cactus`, `tall_grass`, `wheat`; 1 de 3) y entonces **se monta** (su propio `mount`: ojos a 3,5 bloques, 7,5 bloques/s, salto de unos 2 bloques, 4 bloques libres de altura). Sin cebo ni jaula. |
| Castoroides (`castoroides`) | 292 | castor | `fossil_castoroides`, en `fossil_rock_rare` | Un castor del tamaño de un oso, con dos incisivos naranjas; anda despacio y no construye nada. Pacífico. 20 de vida, 2–3 `fur`. No se domestica, ni cebo ni jaula. |
| Myotragus (`myotragus`) | 275 | cabra | `fossil_myotragus`, en `fossil_rock_rare` | La cabra-ratón: medio bloque de alto, con los dos ojos al frente. Pasta y camina despacio (a la mitad del paso de una cabra); no trepa ni embiste. 10 de vida, 1 `leather`; `fur` con las tijeras. Se domestica con lo que come la cabra (`leaves`, `tall_grass`, `wheat`; 1 de 3). Sin cebo; cabe en la jaula. |
| Argali gigante (`argali`) | 276 | oveja | `fossil_argali`, en `fossil_rock_rare` | Una oveja salvaje enorme con los cuernos en espiral; pasta. Neutral: si le pegas, agacha los cuernos 0,8 s y carga unos 4 bloques en línea recta (2 de daño y un empujón más fuerte que el de la cabra, solo a quien le pegó). 20 de vida, 1–2 `leather` y 1–2 `fur`; `fur` con las tijeras. No se domestica, ni cebo ni jaula. |
| Nuralagus (`nuralagus`) | 277 | conejo | `fossil_nuralagus`, en `fossil_rock_rare` | El conejo gigante que no sabe saltar: camina despacio y pasta, sin madriguera y sin huir. 12 de vida, 1–2 `fur`; `fur` con las tijeras. Se domestica con `flower_yellow`, `tall_grass` o `flower_red` (1 de 3). Sin cebo; cabe en la jaula. |
| Onychonycteris (`onychonycteris`) | 283 | murciélago | `fossil_onychonycteris`, en `fossil_rock_rare` | Un murciélago primitivo con una garra en cada dedo. Es un mob de tierra con `flyHeight`: revolotea a 1,4 bloques del suelo y, cuando lleva 1,5 s sin ir a ninguna parte, baja, pliega las alas y se posa; despega para moverse o si le pegan. 6 de vida, 1 `leather` la mitad de las veces. Pacífico; no se domestica, ni cebo ni jaula. |
| Titanoboa (`titanoboa`) | 284 | serpiente | `fossil_titanoboa`, en `fossil_rock_rare` | La serpiente más grande: 7 bloques de cuerpo que sigue el rastro de la cabeza, sin veneno. Aparece enroscada. Hostil: va a por el jugador más cercano a menos de 10 bloques, a 1,3 bloques/s (anda a 0,5), se yergue y sisea a menos de 5 y muerde a 1,2 (4 de daño); lo deja a más de 15 bloques, o a más de 23 de su casa. 28 de vida, 2–4 `scale`. No se domestica, ni cebo ni jaula. |
| Megalania (`megalania`) | 285 | lagarto | `fossil_megalania`, en `fossil_rock_rare` | Un varano de 4 bloques con la cola pesada; saca la lengua bífida cada 2,5 a 6 s (sin parar cuando caza). Hostil: va a por el jugador más cercano a menos de 12 bloques, a 1,5 bloques/s (anda a 0,4), y muerde (3 de daño, sin veneno); lo deja a más de 18 bloques, o a más de 26 de su casa. 20 de vida, 2–4 `scale`. No se domestica, ni cebo ni jaula. |
| Arquelón (`archelon`) | 286 | tortuga | roca, raro; 60 bloques de agua | Marino, 3 bloques de largo y 3,5 de aleta a aleta. Rema con las aletas a 0,75 bloques/s, descansa a ratos y cada 45 a 80 s sube a sacar la cabeza del agua para respirar. 28 de vida (7 golpes); deja 1–2 `leather`. Pacífico |
| Beelzebufo (`beelzebufo`) | 287 | rana | `fossil_beelzebufo`, en `fossil_rock_rare` | Una rana de 1 bloque con cuernecitos; salta, nada y croa como la rana (movimiento `hop`: cada cliente mueve su copia, a menos de unos 8 bloques de su casa). Neutral: si le pegas se aparta, abre la boca 0,6 s y salta hasta 3 bloques hacia donde estabas (2 de daño si su boca cae a menos de 0,9 bloques; solo a quien le pegó, y no dentro del agua). 16 de vida; no deja nada. No se domestica, ni cebo ni jaula. |
| Dunkleosteus (`dunkleosteus`) | 288 | pez | roca, raro; 60 bloques de agua | Marino, 3,5 bloques de largo: un pez acorazado con cuchillas de hueso en vez de dientes. Nada a 0,9 bloques/s. Hostil solo dentro del agua: va a por un jugador que esté en ella a menos de 9 bloques, a 2 bloques/s, y muerde (4 de daño); en la orilla estás a salvo. 30 de vida (8 golpes); deja 2–3 `raw_fish` |
| Pulmonoscorpius (`pulmonoscorpius`) | 289 | escorpión | `fossil_pulmonoscorpius`, en `fossil_rock_rare` | Un escorpión de 1,7 bloques con ojos grandes. Hostil de día y de noche: va a por el jugador más cercano a menos de 10 bloques, a 1,2 bloques/s, y lanza la cola (2 de daño y veneno: 4 puntos más). 12 de vida, 1–2 `venom_sac` y, la mitad de las veces, 1 `shell`. No se domestica, ni cebo ni jaula. |
| Mongolarachne (`mongolarachne`) | 290 | araña | `fossil_mongolarachne`, en `fossil_rock_rare` | Una araña de patas largas con manchas doradas. Neutral: si le pegas, se gira, levanta las patas de delante 0,6 s y muerde a quien siga a menos de 1,7 bloques (1 de daño, solo a quien le pegó). 8 de vida, 1–2 `white_wool`. No se domestica; sin cebo; cabe en la jaula. |
| Callichimaera (`callichimaera`) | 291 | cangrejo | `fossil_callichimaera`, en `fossil_rock_rare` | Un cangrejo diminuto de ojos enormes que anda hacia delante remando con sus patas planas; ni corre de lado ni se entierra. Pacífica. 6 de vida, 1 `shell`. No se domestica; sin cebo; cabe en la jaula. |
| Hormiga infernal (`hell_ant`) | 293 | hormiga | `fossil_hell_ant`, en `amber_rock` | Una sola hormiga grande, sin colonia, con un cuerno y dos mandíbulas que se cierran hacia arriba. Hostil de día y de noche: va a por el jugador más cercano a menos de 6 bloques, a 1,4 bloques/s, y muerde (1 de daño). 6 de vida; no deja nada. No se domestica; sin cebo; cabe en la jaula. |
| Abeja antigua (`ancient_bee`) | 294 | abeja | `fossil_ancient_bee`, en `amber_rock` | Una sola abeja, sin colmena. Vuela a 1 bloque del suelo sin parar las alas y, si lleva 4 s sin tener adónde ir, se posa y las pliega. Pacífica: no pica. 6 de vida; no deja nada. No se domestica; sin cebo; cabe en la jaula. |
| Luciérnaga antigua (`ancient_firefly`) | 295 | luciérnaga | `fossil_ancient_firefly`, en `amber_rock` | Un solo escarabajo con cuerpo. Vuela a 0,9 bloques del suelo y, si lleva 5 s sin tener adónde ir, se posa y cierra las cubiertas de las alas. De 18:00 a 6:00 su farol brilla y da un destello cada 2,5 a 4,5 s; no ilumina los bloques. Pacífica. 6 de vida, 1 `glow_dust`. No se domestica; sin cebo; cabe en la jaula. |
| Vegavis (`vegavis`) | 278 | pato | `fossil_vegavis`, en `fossil_rock_rare` | Un pato fino y bajo de pico puntiagudo; pasea y picotea el suelo. Pacífico. 8 de vida, 1–2 `feather` (y suelta plumas). Se domestica con lo que come el pato (`tall_grass`, `wheat_seeds`, `raw_fish`, `flower_yellow`; 1 de 3). Sin cebo; cabe en la jaula. |
| Loro Heracles (`heracles`) | 279 | guacamayo | `fossil_heracles`, en `fossil_rock_rare` | Un loro de 1 bloque de alto que no vuela; pasea despacio. Neutral: si le pegas, se gira, abre las alas y el pico 0,6 s y muerde a quien siga a menos de 1,9 bloques (2 de daño, solo a quien le pegó). 16 de vida, 1–3 `feather`. No se domestica, ni cebo ni jaula. |
| Búho gigante de Cuba (`giant_owl`) | 282 | búho | `fossil_giant_owl`, en `fossil_rock_rare` | Un búho de 1,1 bloques sobre patas largas; anda al paso de una cabra, de día y de noche, y no vuela. Neutral: si le pegas, se gira, abre las alas 0,5 s y da una patada a quien siga a menos de 2 bloques (2 de daño y un empujón, solo a quien le pegó). 16 de vida, 1–3 `feather`. No se domestica, ni cebo ni jaula. |
| Águila de Haast (`haast_eagle`) | 280 | águila | `fossil_haast_eagle`, en `fossil_rock_rare` | Voladora (movimiento `glide`), 2,6 bloques de punta a punta. Da vueltas a unos 8 bloques del suelo, a menos de 12 de su casa; cada 35 a 70 s baja a posarse de 10 a 22 s. Hostil: si estás en el suelo debajo, a menos de 10 bloques y sin techo, chilla (y lo dice el chat), a los 1,6 s se lanza a 9 bloques/s (2 de daño si te alcanza) y no repite en 25 a 40 s. 16 de vida, 2–3 `feather`. No se domestica, ni cebo ni jaula. |
| Argentavis (`argentavis`) | 281 | buitre | `fossil_argentavis`, en `fossil_rock_rare` | Volador (movimiento `glide`), 5 bloques de punta a punta: un cóndor gigante. Da vueltas anchas y lentas a unos 10 bloques del suelo, a menos de 14 de su casa, aleteando solo cada 10 a 20 s; cada 60 a 120 s baja a posarse de 15 a 30 s. Pacífico. 20 de vida, 2–4 `feather`. No se domestica, ni cebo ni jaula. |
| Pterosaurio (`pterosaur`) | 298 | — | `fossil_pterosaur`, en `fossil_rock_rare` | Volador (movimiento `glide`), 5 bloques de punta a punta: un reptil de alas de piel, pico sin dientes y cresta, con 2 colores. Da vueltas a unos 9 bloques del suelo, a menos de 14 de su casa; cada 50 a 100 s baja a posarse de 12 a 25 s. Pacífico; no pesca. 16 de vida, 1–2 `leather`. No se domestica, ni cebo ni jaula. |
| Mamut (`mammoth`) | 296 | — | esqueleto (3 piezas: `fossil_mammoth_skull`, `_spine`, `_tail`), raro, peso 6 | Un elefante lanudo de 3,3 bloques con colmillos curvados; pasta y balancea la trompa. Neutral: si le pegas, barrita, baja los colmillos 1 s y carga unos 4 bloques en línea recta a 6 bloques/s (4 de daño y un empujón hacia arriba si llega a menos de 2,6 bloques; solo a quien le pegó; se para antes de que la cabeza choque con un muro, una valla o un desnivel). 48 de vida, 3–5 `fur` y 2–4 `leather`. No se domestica, ni cebo ni jaula. |
| Triceratops (`triceratops`) | 297 | — | `fossil_triceratops`, en `fossil_rock_rare` | Un dinosaurio de 6 bloques de largo y 2,7 de alto, con tres cuernos, pico y gola; pasta. Neutral: si le pegas, brama, baja los cuernos 1 s y carga unos 4 bloques en línea recta a 6,5 bloques/s (4 de daño y un empujón si llega a menos de 3 bloques; solo a quien le pegó). 44 de vida, 3–5 `leather`. No se domestica, ni cebo ni jaula. |
| Gliptodonte (`glyptodon`) | 301 | — | `fossil_glyptodon`, en `fossil_rock_rare` | Un armadillo gigante de 1,4 bloques con un caparazón de placas; pasta y anda muy despacio. Pacífico. 40 de vida, 2–4 `leather`. Se domestica con `tall_grass`, `wheat` o `leaves` (1 de 3) y entonces **se monta** (su propio `mount`: ojos a 2,7 bloques, 5 bloques/s, salto de 1 bloque, 3 bloques libres de altura); a quien lo monta, los golpes de los animales le hacen la mitad de daño. Sin cebo ni jaula. |
| Deinoterio (`deinotherium`) | 302 | — | `fossil_deinotherium`, en `fossil_rock_rare` | Un pariente de los elefantes de 3,5 bloques, con orejas grandes, trompa corta y dos colmillos en la mandíbula de abajo que se curvan hacia abajo; pasta. Pacífico. 48 de vida, 3–5 `leather`. No se domestica, ni cebo ni jaula. |
| Diplodocus (`diplodocus`) | 303 | — | esqueleto (3 piezas: `fossil_diplodocus_skull`, `_spine`, `_tail`), legendario, peso 2 | El mob más grande: 14 bloques de largo y 5 de alto en las caderas, la cabeza a más de 6 bloques en un cuello largo y una cola de látigo; anda muy despacio. Con hojas a la altura de la cabeza, estira el cuello y mastica (no rompe bloques). Pacífico. No mete el pecho en paredes, vallas, desniveles de más de 3 bloques ni bajo techos más bajos que su lomo (mira 2 bloques por delante); saca al jugador de entre sus patas, pero se puede pasar bajo su barriga. 100 de vida, 4–8 `leather`. Se domestica con `leaves`, `jungle_leaves` o `acacia_leaves` (1 de 3) y entonces **se monta** (ojos a 6,4 bloques, 3 bloques/s, salto de 1 bloque, 7 bloques libres de altura). Sin cebo ni jaula. Necesita unos 15 bloques de sitio alrededor de la máquina. |
| Tiranosaurio (`tyrannosaurus`) | 304 | — | esqueleto (3 piezas: `fossil_tyrannosaurus_skull`, `_spine`, `_tail`), legendario, peso 1 (el más raro) | 8 bloques de largo y 4,2 de alto, cabezota con dientes y bracitos de dos dedos. Hostil de día y de noche a menos de 16 bloques (el servidor elige a quién persigue): anda tras él a 2,2 bloques/s, gira despacio (unos 80° por segundo), se para a 3 bloques y muerde con las mandíbulas (6 de daño cada 1,5 s). Con el jugador delante a entre 5 y 12 bloques, ruge 1,2 s y embiste en línea recta a 7,5 bloques/s hasta 1,6 s (7 de daño y un empujón a menos de 3,6 bloques; solo lo ve el perseguido), descansa 2 s y no repite en 4 s; si le pegas, también embiste. Suelta a 24 bloques de él o a 32 de su casa. 120 de vida, 3–6 `leather` y 2–4 `scale`. No se domestica, ni cebo ni jaula. |
| Megalodón (`megalodon`) | 305 | — | esqueleto (3 piezas: `fossil_megalodon_skull`, `_spine`, `_tail`), legendario, peso 2; 300 bloques de agua | Marino, el más grande: 9 bloques de largo y 2,5 de alto con la aleta; un tiburón con dientes triangulares y cola de media luna. Patrulla a 1,2 bloques/s. Hostil solo dentro del agua: va a por un jugador que esté en ella a menos de 14 bloques, a 2,2 bloques/s, y muerde (5 de daño), pasa de largo y da la vuelta; en la orilla estás a salvo. Persigue sin hacer daño a arquelones, amonites y trilobites. 80 de vida (20 golpes); deja 3–6 `raw_fish` |
| Anomalocaris (`anomalocaris`) | 299 | — | roca, raro; 16 bloques de agua | Marino, 1 bloque de largo: aletas que ondulan de delante atrás, dos brazos con púas y ojos sobre tallos. Nada a 0,7 bloques/s cerca del fondo. Hostil solo dentro del agua: va a por un jugador que esté en ella a menos de 6 bloques, a 1,4 bloques/s, y pellizca (1 de daño). Persigue a los trilobites de su agua y les lanza bocados, sin hacerles daño. 8 de vida (2 golpes); no deja nada |
| Meganeura (`meganeura`) | 300 | — | `fossil_meganeura`, en `fossil_rock_rare` | Una prima gigante de las libélulas, 0,7 bloques de punta a punta de las alas. Es un mob de tierra con `flyHeight`: vuela a 1,5 bloques del suelo a 1,4 bloques/s batiendo sus cuatro alas y, si lleva 4 s sin tener adónde ir, se posa con las alas extendidas (solo baja su modelo). Pacífica. 6 de vida, no deja nada; cabe en la jaula |

**Los animales marinos** (`js/game/sea_animals.js`, el movimiento `cruise`, uno para todos). Solo reviven junto al agua que pide su fósil (`water`), aparecen dentro de ella y no salen nunca: miran por delante tanto como mide su cuerpo, frenan y giran antes de una pared, del fondo o de la superficie, y no atraviesan ni la roca ni el vidrio. Cada especie dice en su `info` dónde le gusta estar: `seaDepth` (`'bed'`, camina por el fondo, o de 0 a 1, a qué altura del agua nada), `seaBreath` (cada cuántos segundos sube a respirar aire), `seaJet` (avanza a chorros, de espaldas), `seaIdle` (qué parte del tiempo pasa quieto), `seaCurl` (con qué probabilidad se hace una bola al golpearlo) y `seaRange` (cuánto se aleja de donde revivió: por defecto, 3 bloques más su largo). Golpeados huyen a 2,4 veces su velocidad. Uno hostil (con `hostile` y `attackDamage`) solo va a por un jugador que esté dentro del agua: en la orilla estás a salvo. Cerca de él, si lo tiene de lado, frena casi del todo y gira la cabeza hacia él en vez de dar vueltas a su alrededor; tras cada mordisco pasa de largo 1,5 s y da la vuelta; su mordisco llega 0,9 bloques desde la boca, y una décima más por cada bloque de largo por encima de 4. Si no hay nadie en el agua cerca, persigue a los animales marinos pacíficos de menos de 0,55 veces su largo que tenga a menos de 5 bloques y les lanza un bocado: se escapan o se hacen una bola, sin daño, y los deja en paz al menos 8 s. Un cuerpo de más de 6 bloques (el megalodón) no se para a girar: frena hasta la velocidad cuyo giro cabe en el agua que tiene delante, nunca por debajo de 0,3 veces la suya, así que en un lago patrulla y en un estanque pequeño da vueltas despacio. Uno más alto que su agua nada igual, con lo que sobresale fuera. Si se quedan sin agua esperan tumbados en el suelo, sin morir, hasta que vuelve. `/mob` y el huevo los ponen en el agua más cercana, y avisan si no la hay. Cada cliente mueve su copia: lo que comparten todos es el sitio donde revivió y las paredes de su estanque.

**Los grandes voladores** (`js/game/gliders.js`, el movimiento `glide`, uno para todos). Reviven en el suelo, junto a la máquina, y a los pocos segundos despegan: suben 2 bloques en vertical, abren las alas y dan vueltas sobre su casa, planeando, con unos aleteos de vez en cuando; se inclinan en los giros, y giran según el tamaño de sus alas (uno grande necesita círculos anchos). Cada cierto tiempo bajan a posarse en el sitio más alto que ven cerca de su casa, o en el suelo, y vuelven a despegar. Nunca salen de su radio ni se meten en un bloque: su cuerpo es una fila de puntos de punta a punta de las alas, y un paso solo se da si ninguno entra en un bloque (el agua cuenta); unas pocas veces por segundo miran lo que tienen delante y el suelo, pasan por encima de lo bajo y rodean lo alto. Con un techo encima no vuelan: en el suelo salen revoloteando de debajo si hay cielo abierto a menos de 4 bloques, y si no se quedan; un techo puesto encima mientras vuelan (algo a menos de 5 bloques sobre su lomo durante 4 s) los hace bajar despacio. Golpeados despegan y no se posan en 20 s. Cada especie dice en su `info` `glideHeight` (a qué altura sobre el suelo vuela: 8), `glideRange` (cuánto se aleja de su casa: 12), `glideAloft` (segundos en el aire entre dos posadas), `glidePerch` (segundos posado) y `glideBeat` (segundos de planeo entre dos tandas de aleteos); su envergadura se lee de su modelo. Uno hostil (con `hostile` y `attackDamage`) se lanza en picado, una vez, sobre un jugador que esté en el suelo debajo de él, a menos de `chaseDistance` bloques y cerca de su casa: antes chilla y lo dice el chat, y no se lanza si el jugador tiene un bloque a menos de 5 sobre la cabeza, está en el agua o no lo ve. Cada cliente mueve su copia, y el picado es de cada cliente: lo que comparten todos es la casa. El servidor los crea con `Radius: 0`. `/mob` y el huevo los ponen posados en el suelo.

## Cultivos

1. **Semillas:** al romper `tall_grass` cae además `wheat_seeds` el 35 % de las veces.
2. **Labrar:** clic derecho con cualquier azada (`*_hoe`) en `grass` o `dirt` sin nada encima: se convierte en
   `farmland` (tierra de cultivo). Al romperla devuelve `dirt`.
3. **Sembrar:** clic derecho con `wheat_seeds` en la `farmland`: brota el trigo.
4. **Crecer:** pasa por cuatro fases, de 50 a 90 s cada una (madura en unos 2,5–4,5 minutos). Lo hace crecer el
   servidor, así que todos los jugadores ven lo mismo y sigue creciendo aunque no haya nadie.
5. **Cosechar:** el trigo maduro (dorado) da 1 `wheat` y 1–2 `wheat_seeds`; el que no está maduro devuelve su
   semilla.

| Resultado | Ingredientes |
|---|---|
| `bread` (+5 de vida con G) | 3 `wheat` |
| 2 `bait_seeds` | `wheat_seeds` |

El `wheat` doma y enamora a ovejas, cerdos, camellos, cabras y caballos; las `wheat_seeds`, a los patos.

## Tiempo y estación meteorológica

El chaparrón del día (uno de cada veinte días) se decide al amanecer a partir del número de día: llueve a la vez
para todos y se puede pronosticar. El viento es el mismo para todos (sigue al reloj del mundo): cambia de dirección
despacio, sopla más en lo alto y antes y durante la lluvia, y casi nada bajo techo o en cuevas.

El sol sale por el este (+x) al amanecer (6:00), a mediodía está al sur (+z), en lo más alto, y se pone por el
oeste al anochecer (18:00); la luna va siempre al lado contrario: sale por el este al anochecer y se pone por el
oeste al amanecer. Es el mismo sentido en que giran las estrellas. Con la brújula de la pantalla (N, E, S, W) y
la hora, el sol sirve para orientarse.

| Resultado | Ingredientes |
|---|---|
| `thermometer` | 2 `glass` + 1 `element_hg` |
| `barometer` | 1 `glass` + 1 `element_hg` + 2 `planks` |
| `anemometer` | 1 `copper_block` + 1 `iron_ore` + 1 `planks` |
| `weather_station` | 1 `thermometer` + 1 `barometer` + 1 `anemometer` + 1 `glass` + 2 `planks` |

- **En la mano**, cada instrumento muestra sus lecturas en un panel abajo a la derecha; **clic derecho** las
  escribe en el chat.
- **Termómetro:** según el bioma, la hora, la altitud, la lluvia, el agua y las cuevas.
- **Barómetro:** presión y tendencia, y el pronóstico ("Rain expected today around 16:15", "Clear skies
  today"); la presión baja en las tres horas previas al chaparrón, deprisa en la última. Avisa "Storm brewing"
  cuando puede nacer un golem de tormenta.
- **Anemómetro:** velocidad (m/s, km/h, Beaufort) y de dónde viene el viento.
- **Estación:** es un bloque de dos de alto que se monta encima de otro; la veleta y las cazoletas siguen al viento y
  el pluviómetro mide la lluvia del día. Al mirarla muestra todo; clic derecho, informe en el chat; se rompe como
  cualquier bloque, y también cae si se rompe el de debajo. Se guarda en el servidor y la ven todos. Las que quedaban
  en el navegador de cada jugador pasan solas al mundo cuando este pasa cerca.

## Microscopio y tardígrados

Temas 237 a 244 de la guía del juego.

| Resultado | Ingredientes |
|---|---|
| `microscope` | 2 `glass` + 1 `copper_block` + 1 `iron_ore` + 1 `planks` |
| `microscope` (hierro) | 2 `glass` + 2 `iron_ore` + 1 `planks` |
| 3 `test_tube` | 1 `glass` |
| 4 `glass_slide` | 1 `glass` |
| `micropipette` | 1 `glass` + 1 `leather` |
| `tardigrade_tube` | 1 `tardigrade_tun` + 1 `water_flask` |

- **Tomar una muestra:** `test_tube` con clic derecho sobre agua o musgo. El bloque se queda. Lo que lleva lo decide el
  servidor y queda escrito en el tipo del objeto (`sample_<hábitat>_<a|b|c|d>`): el mismo sitio da siempre lo mismo.

| Dónde | Muestra | Sitios con tardígrado |
|---|---|---|
| Agua que no es la del terreno de esa columna | `sample_still_water` | ninguno |
| Lago con `Mountain ≥ 0,10` | `sample_mountain_lake_*` | 50 % |
| Lago con `Forest ≥ 0,5` | `sample_forest_lake_*` | 35 % |
| Lago con `Desert ≥ 0,5` | `sample_oasis_*` | ninguno |
| Otro lago | `sample_plains_lake_*` | ninguno |
| `moss` (orillas de lagos de bosque y montaña) | `sample_moss_*` | 60 % |

- **Preparar:** con algo observable seleccionado (una muestra, hojas, `wheat`, `milk`, `cheese`, setas, flores, `dirt`,
  `honeycomb`, lana, `raw_fish`) y el microscopio libre, clic derecho (en táctil, tocar): gasta un `glass_slide`, prepara
  y abre el panel. Sin portaobjetos, lo dice y cómo se hacen. Con uno ya puesto, solo lo enseña y avisa de que hay que
  retirarlo: nunca lo cambia. Con un `glass_slide` seleccionado y el microscopio libre: frotis de la propia mejilla. Con
  otra cosa y el microscopio libre no se abre nada, y un mensaje dice qué hacer. El tubo vacío se devuelve.
- **Retirar y cerrar:** el panel solo existe con un portaobjetos. Retirarlo lo devuelve lavado y cierra el panel. Escape
  o ✕ cierran y lo dejan puesto: sigue secándose y lo ve quien mire después.
- **Disposición:** en pantalla ancha (de 5:4 en adelante) el campo, tan alto como cabe, va a la izquierda, y a la derecha
  queda una columna de al menos 340 px (o el 45 % del panel, en pantallas pequeñas): arriba el estado del portaobjetos y
  la descripción de lo seleccionado, o sin selección una pista y la luz; al pie, los aumentos, el enfoque y la barra de
  iconos. En pantalla estrecha va todo en una columna: el campo, la ficha sobre él y los controles debajo.
- **Panel:** el campo ocupa casi todo. Todo lo demás son iconos en una barra abajo (aumento, retirar, gota, capturar,
  tinción, filtro, campo oscuro, guía), con nombre debajo y tooltip, siempre los mismos. El que no se puede usar sale gris
  y al pulsarlo dice por qué: la gota, mientras el portaobjetos sigue mojado; capturar, sin un tardígrado seleccionado. Tinción y filtro abren un recuadro sobre su icono, que Escape cierra antes
  que el panel. Está en el idioma del juego (`js/gameLang.js`, en la guía y en el menú de pausa); el bestiario también
  (`js/game/bestiary_text.js`); el inventario y las recetas siguen en inglés.
- **Luz:** sin luz, el campo se ve negro. Sirve el sol de día con el bloque al aire libre, o cualquier cosa que dé luz a
  dos bloques o menos. `light_bulb` (5 W, luz de nivel 7, `light_bulb:on`) y `electric_lamp` (10 W, nivel 14) necesitan
  corriente; si hay una apagada al lado, el panel lo dice. La bombilla ilumina el campo más tenue que la lámpara o el sol.
- **Mirar:** arrastrar mueve la platina; botones (encima del enfoque) o pellizco, 40×, 100×, 400× y 1000×; barra o rueda, el
  enfoque. 1000× es un objetivo de aceite en la realidad; aquí no pide aceite. Lo que se identifica a 400× se ve de cerca. Clic en un
  organismo: lo identifica y lo apunta en el bestiario.
- **Capturar:** con `micropipette` y un `test_tube` vacío, un tardígrado seleccionado pasa a `tardigrade_tube`, o a
  `tardigrade_tun` si el portaobjetos está seco.
- **Criptobiosis:** un portaobjetos se seca en un día de juego (240 s). Lo demás muere o se enquista; el tardígrado queda
  en barrilito, y una gota de `water_flask` lo revive en unos 20 s. El congelador también hace `tardigrade_tun`.
- Sin premio, y ningún microbio hace daño al jugador. Nada cambia en el inventario.

### Tinciones, filtros y campo oscuro

Temas 246 y 247 de la guía del juego.

| Resultado | Ingredientes |
|---|---|
| `methylene_blue` | 1 `coal_ore` + 1 `element_s` + 1 `water_flask` |
| `darkfield_stop` | 1 `glass_slide` + 1 `coal_ore` |

`iodine_tincture` sigue saliendo de la mesa de laboratorio (2 I + 1 `glass`).

- **Tinción:** con un portaobjetos puesto, su recuadro pregunta primero y avisa del precio. La aplica el servidor (`microscopeStain`), se guarda en la preparación y la ven todos los que miren. Una por portaobjetos; el frasco se gasta y devuelve su `glass`; al retirar el portaobjetos se va.
- **Lo que cuesta:** un portaobjetos teñido queda fijado. Nada se mueve ni se seca, y el servidor rechaza capturar y echar una gota: un tardígrado teñido no revive. Es una regla del juego: en la realidad hay tinciones vitales, en dosis muy bajas.
- **Lo que enseña, por organismo** (`stains` en `microbes.js`):

| Tinte | Almidón (células vegetales, pirenoides de espirogira, granos de `wheat`) | Resto |
|---|---|---|
| `iodine_tincture` | azul negro | amarillo pardo; glucógeno pardo rojizo en levadura, cianobacterias y células animales; la euglena guarda paramilón y sus granos quedan pálidos |
| `methylene_blue` | no cambia | núcleos azul oscuro; bacterias y levadura azules enteras; las esporas de bacteria quedan como huecos claros |

- **Filtros:** en su recuadro, de lo que lleves: `cobalt_glass`, `<color>_stained_glass` y `<color>_stained_glass_pane`. Multiplican el color de la luz junto con el de la lámpara. No se gastan; son de cada jugador y no se guardan.
- **Campo oscuro:** con `darkfield_stop` encima, se activa con su icono. No se gasta; es de cada jugador y no se guarda. Fondo negro, bordes brillantes, y un brillo que depende de la luz del campo:

| Nivel de luz del campo | Fuente | Brillo |
|---|---|---|
| 0,70 | `light_bulb` | 0,31: muy tenue |
| 0,77 | `candle` | 0,53: flojo |
| 0,88 o más | lámpara de mesa, `lantern`, `electric_lamp`, sol pleno | 0,87 a 1: bueno |

### Lo que no vive, al microscopio

Temas 258 y 259 de la guía del juego (`js/game/specimens.js`, `js/game/specimens_text.js`,
`pkg/network/microscope_specimens.go`). Más de 170 objetos sin nada vivo van a un portaobjetos como cualquier muestra
(gastan un `glass_slide` y uno del objeto; la `honey_bottle` devuelve el `glass`). No se secan, no hay nada que
identificar ni capturar, y no tienen ficha en el bestiario. Bajo el campo, una línea dice qué es y qué enseña el aumento
actual, o qué hizo la tinción.

| Familia | Objetos |
|---|---|
| Madera | tronco y tablones de los nueve árboles (`wood`, `planks`, `<árbol>_wood`, `<árbol>_planks`) |
| Arena y rocas | `sand`, `stone`, `stone_bricks`, `cobblestone`, `granite`, `marble`, `basalt`, `slate`, `limestone`, `obsidian`, `concrete`, `brick` |
| Menas | `coal_ore`, `iron_ore`, `gold_ore`, `copper_ore`, `tin_ore`, `zinc_ore`, `lead_ore`, `silver_ore` |
| Metales | `iron_block`, `copper_block`, `gold_block`, `steel_ingot`, `bronze_ingot`, `brass_ingot`, `meteoric_iron`, `gold_leaf`, los elementos Fe, Cu, Au, Ag, Ni, Pt, Al, Zn, Mg, Ti, Co, Be, Cr, Mn, W, Sn, Pb |
| Cristales | `salt`, `baking_soda`, `copper_sulfate`, `fluorite`, `pyrite`, `quicklime`, `rust_pigment`, `ice`, `ruby`, `sapphire`, los elementos S, I, C, Si, B |
| Vidrio | `glass`, `glass_pane`, `cobalt_glass`, `<color>_stained_glass`, `<color>_stained_glass_pane` |
| Fibras | `<color>_carpet`, `<color>_curtain`, `fur`, `feather`, `leather`, `scale`, `shell` |
| Electrónica | las siete puertas lógicas, `rain_sensor`, `daylight_sensor`, `solar_cell`, `solar_panel`, `light_bulb`, `copper_wire`, `mirror`, `wall_mirror` |
| Comida y plantas | `bread`, `wheat_seeds`, `honey_bottle`, `cooked_fish`, `salted_fish`, `cactus`, `moss`, `tall_grass`, `grass` |
| Papel | `blueprint`, `written_blueprint`, `star_chart`, `breeding_notebook` |

- **Tinciones:** el yodo vuelve negro azulado el almidón (trigo, pan, radios de la albura, cloroplastos, papel encolado);
  el azul de metileno tiñe núcleos (semilla, cactus, musgo, hierba, músculo). Minerales, metales, vidrio y gemas no toman
  nada. La sal, el bicarbonato y el sulfato de cobre se disuelven en el agua del colorante.
- **Lo opaco** (metales, casi todas las menas, silicio, la plata de un espejo, el cobre) es negro con la luz de abajo. A
  40× se ve su superficie con la luz de la sala; a 100× menos; a 400× y 1000× queda oscuro.
- No van: huevos de mobs, herramientas y armas, líquidos, bloques con forma (escaleras, losas, puertas, vallas), muebles,
  gases y metales que reaccionan con el aire o el agua (H, He, N, O, F, Ne, Ar, Cl, Li, Na, K, Ca, Hg, P), `bedrock`.

### Cultivos de microbios: incubadora, autoclave y filtro

Temas 253 a 255 de la guía del juego (`js/game/cultures.js`, `pkg/network/microbes.go`). Ningún microbio daña al
jugador: los cultivos viven dentro de la incubadora, en el servidor, y en el inventario no cambia nada.

| Resultado | Ingredientes |
|---|---|
| `incubator` | 4 `iron_ore` + 2 `glass` + 1 `thermometer` |
| `autoclave` | 3 `iron_block` + 1 `glass` |
| 2 `petri_dish` | 1 `glass` |
| `agar_plate` | 1 `petri_dish` + 1 `wheat` + 1 `water_flask` |
| `agar_plate_unsterile` | 1 `used_dish` + 1 `wheat` + 1 `water_flask` (lleva esporas de moho) |
| `water_filter` | 1 `sand` + 1 `coal_ore` + 1 `test_tube` |

- **Incubadora:** clic derecho (en táctil, tocar) abre su panel: tres placas, la temperatura de dentro, la elegida (de 5 a
  45 °C, con barra o − y +), corriente, luz y la curva de la placa elegida. Gasta 20 W solo mientras algo crece. Sin
  corriente se queda a la temperatura del sitio (el modelo del termómetro, portado al servidor).
- **Sembrar:** flores o `honeycomb` dan levadura; `milk` o `cheese`, lactobacilos; `dirt`, bacterias del suelo; una
  muestra con cianobacterias, cianobacterias (solo crecen con sol directo o una lámpara de cultivo cerca); un cultivo, el
  suyo. Una siembra por placa.
- **Sacar:** con 10⁶ células o más, un `culture_*` y una `used_dish`; si no, solo la `used_dish`; sin nada crecido, la
  placa tal cual. Una placa sin esterilizar con moho da `culture_mould`.
- **Modelo:** por placa, log10 de células, latencia (trabajo h0 = 2) y nutriente; ritmo con el modelo de temperaturas
  cardinales de Rosso. Las cuatro fases (latencia, exponencial, estacionaria, muerte). Unos 3 minutos de 10³ a 10⁹ a la
  temperatura óptima, y un día de juego llena antes de morir. El moho frena a lactobacilos y bacterias del suelo
  (penicilina) y deja un anillo limpio en la placa.

| Microbio | Mín. | Ópt. | Máx. |
|---|---|---|---|
| Levadura | 5 | 30 | 42 |
| Lactobacilo | 15 | 42 | 48 |
| Bacterias del suelo | 10 | 30 | 45 |
| Cianobacterias (con luz) | 15 | 28 | 38 |
| Moho Penicillium | 4 | 23 | 37 |

- **Autoclave:** máquina eléctrica de 40 W bajo demanda, panel de cofre: `used_dish` → `petri_dish` (10 s),
  `agar_plate_unsterile` → `agar_plate` (15 s).
- **Filtro:** como un tubo, sobre agua: `sample_filtered`, que al microscopio solo enseña unas pocas bacterias.
- **Kit de pruebas:** `/culturekit`, solo en modo creativo.

## Metales

Temas 248 y 249 de la guía del juego. Lo decide `pkg/terrain/ores.go`, y `js/terrainGen.js` hace lo mismo.

El fondo del mundo es la roca madre, en y = −14 y en la mitad de las casillas de y = −13 (y = −5 y −4 en los chunks guardados antes de que el mundo se hiciera más hondo). Hay **vetas** dentro de la piedra (bloques unidos, que cruzan los bordes de los chunks) y **afloramientos** al aire libre: en la roca de las montañas y, muy de vez en cuando, en una cuesta de 45 grados o más de cualquier otro bioma. No sustituyen al agua, a la arena de playa, al musgo ni a la tierra donde crece algo.

| Mineral | Sobre todo en | Profundidad | En la fundición | A mano (C) |
|---|---|---|---|---|
| `coal_ore` | llanura, bosque, montaña | sobre todo de y = 0 a y = 3; en la montaña, cualquiera | combustible | se usa tal cual |
| `iron_ore` | montaña, y todas las demás | y < 4; en la montaña, cualquiera | 1 `iron_block` | se usa tal cual |
| `copper_ore` | desierto y montaña | y < 4; en la montaña, cualquiera | **2** `copper_block` | 1 `copper_ore` + 1 `coal_ore` → 1 |
| `tin_ore` | solo montaña | cualquiera | **2** `element_sn` | 1 `tin_ore` + 1 `coal_ore` → 1 |
| `zinc_ore` | llanura y bosque, y en bolsas dentro del plomo | y < 4; en la montaña, cualquiera | **2** `element_zn` | 1 `zinc_ore` + 1 `coal_ore` → 1 |
| `lead_ore` | montaña; llanura y bosque | y < 4; en la montaña, cualquiera | **2** `element_pb` | 1 `lead_ore` + 1 `coal_ore` → 1 |
| `silver_ore` | montaña, y en bolsas dentro del plomo | y < 4; en la montaña, cualquiera | **2** `element_ag` | 1 `silver_ore` + 1 `coal_ore` → 1 |
| `gold_ore` | montaña; muy poco en otros sitios | y < 0, más cuanto más hondo; en la montaña, cualquiera | 1 `gold_block` | se usa tal cual |

Del metal de construir a la mesa de laboratorio (tecla C, y solo en este sentido):

| Resultado | Ingredientes | Receta |
|---|---|---|
| 1 `element_cu` | 1 `copper_block` | *Extract CU from Copper Block* |
| 1 `element_fe` | 1 `iron_block` | *Extract FE from Iron Block* |
| 1 `element_au` | 1 `gold_block` | *Extract AU from Gold Block* |

Las recetas antiguas (*Refine* para los bloques de metal y *Synthesize* para los elementos) siguen todas.

Un mundo guardado conserva sus chunks: las vetas nuevas solo salen en los que aún no se habían generado.

## Fósiles y ámbar

Temas 262 y 263 de la guía del juego. Los hace `pkg/terrain/fossils.go` con el terreno, y `js/terrainGen.js` hace lo mismo; los bloques, los objetos y qué animal hay dentro son de `js/game/fossils.js`.

Lo que hay en la roca de un chunk se decide solo con sus coordenadas y cabe entero en él. Un fósil solo sustituye a piedra normal (los huesos recientes, a tierra o arena): nunca a un mineral ni a la roca madre, ni a nada por debajo de y = −11, ni al bloque de arriba de una columna.

| Bloque | Dónde | Altura | Cuántos |
|---|---|---|---|
| `fossil_rock` | piedra, cualquier bioma | de y = −11 a y = 2 | dos o tres bolsas en casi todos los chunks (tres intentos al 90 %), de 1 a 3 bloques que se tocan; unos 4,7 bloques por chunk |
| `fossil_rock_rare` | piedra, cualquier bioma | de y = −11 a y = −3 | un bloque en 4 de cada 5 chunks |
| `fossil_bones_skull`, `fossil_bones_spine`, `fossil_bones_tail` | piedra, cualquier bioma | de y = −11 a y = −4 | un esqueleto en 1 de cada 14 chunks: tres bloques en línea a lo largo de x o de z, a la misma altura, la columna en medio y cada extremo a 2 o 3 bloques de ella; si un mineral ocupara una de las tres casillas, no hay esqueleto |
| `amber_rock` | piedra bajo columnas de bosque, con al menos un bloque de piedra encima | de y = 3 a y = 12, casi todo de 3 a 5 | bolsas de 1 a 3; hay en 2 de cada 5 chunks de bosque |
| `old_bones` | de 1 a 3 bloques bajo el suelo, en tierra seca: arena de playa (fuera del desierto) o tierra de llanura | la del suelo | 1 columna de cada 110 en la playa, 1 de cada 1500 en la llanura |

Estas cantidades no se ajustaron por chunk, sino a lo que encuentra quien cava una galería de 1 × 2: ve los dos bloques de cada paso y los seis que los tocan. En roca profunda, con los pies entre y = −10 e y = −6, sale un fósil común cada 140 pasos más o menos (un bloque cada 90), uno raro cada 360 y un bloque de esqueleto cada 1200 (un esqueleto cada 1900). Diez minutos de galería, unos 400 pasos, dan dos fósiles comunes o más casi 9 veces de cada 10 y enseñan uno raro 2 veces de cada 3. Bajo un bosque, con los pies en y = 3 o en y = 4, sale ámbar cada 150 o cada 220 pasos. Lo mide `TestATunnelMeetsFossilsAsOftenAsItWasTunedTo` (`pkg/terrain/fossils_test.go`) con márgenes amplios; los recuentos por chunk están fijados al 15 %.

Al romperlo, un bloque nunca se da a sí mismo: da el fósil del animal que tiene dentro (`fossilItemAt`, por el `dropAt` del bloque; el robot recibe lo mismo). El animal sale de la posición del bloque, con los pesos de las especies de su clase: `fossil_rock` elige entre las de roca comunes, `fossil_rock_rare` entre las raras y legendarias, `amber_rock` entre las de ámbar y `old_bones` entre las de huesos. Los tres bloques de un esqueleto eligen por su chunk, así que dan el cráneo, la columna y la cola de un mismo animal. Mientras ninguna especie tenga un fósil de esa clase, dan `cobblestone`, `amber` (un objeto sin receta) y `dirt`.

Una especie dice su fósil al registrarse, con el campo `fossil` de `registerSpecies` (`js/extensions.js`):

| Campo | Valores | Por defecto |
|---|---|---|
| `source` | `rock`, `amber`, `bones` (huesos recientes), `skeleton` (tres piezas) | obligatorio |
| `rarity` | `common`, `rare`, `legendary` | obligatorio |
| `weight` | probabilidad frente a las demás especies del mismo bloque | 1 |
| `water` | bloques de agua unidos que necesita para revivir (animal marino) | 0 |
| `seconds` | lo que tarda en revivir | 20, 45 o 120 según la rareza |

De ahí salen sus objetos: `fossil_<especie>`, o `fossil_<especie>_skull`, `_spine` y `_tail` si es un esqueleto (`fossilItemsOf`). Cada uno lleva `revives` (la especie), `rarity` y, en los esqueletos, `piece`. Se buscan con `#fósil`.

Un mundo guardado conserva sus chunks: los fósiles solo salen en los que aún no se habían generado.

## Máquina de revivir

Tema 264 de la guía del juego. Todo lo decide el servidor (`pkg/network/revival.go`); `js/game/revival.js` tiene el bloque, la receta y el panel.

| Resultado | Ingredientes |
|---|---|
| `revival_machine` | 4 `iron_block` + 4 `glass` + 6 `copper_wire` + 1 `electric_motor` + 1 `water_bucket` |

- **Qué es:** un cofre de tres huecos (`storage.go`) que solo admite fósiles, y un consumidor eléctrico de **100 W** que solo los pide mientras trabaja. No tiene mensajes propios del cliente: los fósiles entran y salen con `storagePut` y `storageTake`, que ya se rechazan en la parcela de otro.
- **Huecos:** `fossil_<especie>` va al primero; `fossil_<especie>_skull`, `_spine` y `_tail`, cada uno al suyo. Hacen un juego cuando son todos de un mismo animal y no falta ninguna pieza. Caben varios iguales por hueco: cada animal gasta uno de cada.
- **Corriente:** entra por los cuatro lados y por debajo. Una manivela girando (100 W) o una noria con tres lados mojados (105 W) bastan; un generador de radioisótopos (80 W), no. Sin corriente espera y conserva lo hecho.
- **Señal:** su cara de **arriba** es su entrada de señal y no conduce (`SignalTop` en `powerKinds`, `conducts` en `logic.go`): lo que tiene encima nunca se une a la red que la alimenta. Hay señal cuando el bloque de encima es eléctrico, conduce hacia abajo y su red lleva señal: una palanca activada, un pulsador pulsado (1,5 s), una placa, un sensor o una puerta encendidos, o un cable cuya red tiene corriente o un bloque lógico encendido.
- **Arranque, por nivel:** en el primer tick (cada 200 ms) en que hay juego completo, señal, agua si hace falta y menos de 12 animales guardados a 32 bloques o menos. Desde ahí ya no necesita la señal. Con la palanca activada arranca al meter el fósil, y con varios fósiles hace un animal tras otro.
- **Trabajo:** cuenta los segundos con corriente hasta los de su especie (20, 45 o 120). Sacar un fósil lo para y se pierde lo hecho. Mientras trabaja de verdad el servidor la nombra `revival_machine:on` (brilla, luz de nivel 9, y las cuatro luces de su base corren una tras otra: `revivalLightsUpdate` las pinta en la textura que comparten todas las que trabajan).
- **Agua:** un animal marino necesita que la máquina toque tantos bloques de `water` unidos como diga su fila (4, 6, 16, 60, 120 o 300), contados por inundación desde sus seis caras, a 16 bloques o menos hacia cada lado.
- **El animal:** al terminar se gastan los fósiles y el servidor crea un animal guardado (`animalSpawn`, origen `revival`), sin dueño. El de tierra aparece en una casilla libre a 3 bloques o menos, a la altura de la máquina si puede ser, con suelo debajo, dos casillas libres y otra al lado a la que andar; solo si no hay ninguna, encima de la máquina. El marino, en la casilla de su agua con más agua alrededor, a 4 bloques o menos. Esa casilla es su hogar. Nunca en otra parcela o zona que la de la máquina. Sin sitio, espera con el trabajo hecho y vuelve a mirar cada segundo.
- **Aviso:** `revivalDone {x, y, z, species, id, at}` a los jugadores a 48 bloques o menos: sonido a menos de 40, chispas a menos de 24, y a menos de 16 la especie queda descubierta en el bestiario (`bestiaryEncounter`).
- **Clic derecho:** abre su panel, salvo en la cara de arriba con un bloque en la mano, que se coloca ahí (la palanca de su señal); agachado se construye contra ella como contra un cofre. Dice `storagePanel: false` para que el panel de cofre (`js/game/storage.js`) no se abra nunca sobre ella.
- **Panel:** la barra aparece ya en su sitio al abrirlo y solo después avanza. Dice qué falta con palabras, en los dos idiomas (`revivalStatusLines`), con lo que el servidor manda en `revival` dentro de `storageContents`. El nombre del animal es "???" hasta que el jugador ha visto uno vivo.

La tabla del servidor es `revivalSpecies`: por especie, `Pieces` (1 o 3), `Water`, `Seconds`, `Radius` (cuánto la pasea el servidor: más de 0 solo si su movimiento tiene `walksToGoal`), `Speed` (su `info.speed`) y `Chase`. `test/js/revival.test.js` compara cada especie que declara un fósil con su fila y dice qué campo cambiar.

## Puertas lógicas

Placas finas con una flecha que señala la salida (tema 209). Las simula el servidor 5 veces por segundo
(`pkg/network/logic.go`, dibujadas por `js/game/logic.js`): encendida, una puerta conduce por todas sus caras menos
las de entrada; apagada, corta. Una entrada tiene señal si lo que la toca es un interruptor, sensor o puerta
encendidos, o una red con electricidad.

| Puerta | Entradas | Encendida cuando | Símbolo |
|---|---|---|---|
| `and_gate` | izquierda y derecha | las dos | `&` |
| `nand_gate` | izquierda y derecha | todas las veces menos con las dos (sin nada conectado, encendida) | `&` con circulito |
| `or_gate` | izquierda y derecha | alguna | `≥1` |
| `xor_gate` | izquierda y derecha | solo una | `=1` |
| `not_gate` | atrás | la entrada está apagada | `1` con circulito |

| Resultado | Ingredientes |
|---|---|
| 2 de cada una | 1 `element_si` + 2 `copper_wire` + 1 `cobblestone` |

El retardo y el biestable están en el tema 210. Una NAND recién puesta se dibuja apagada hasta el siguiente tick del
servidor (0,2 s), que la enciende.

## Bloque luminoso

Un cubo decorativo que brilla solo (tema 245). No es eléctrico, no ilumina lo que tiene alrededor y no sirve para un
microscopio: la luz del juego tiene nivel pero no color.

| Resultado | Ingredientes |
|---|---|
| `glow_block` | 1 `glass` + 1 `torch` |

- **Color:** clic derecho abre su panel. Hay 5 temperaturas (2700, 3000, 4000, 5000 y 6500 K) y un cubo RGB de 6 pasos por
  canal, 221 estados en total, escritos en el nombre: `glow_block` (3000 K), `glow_block:k6500`, `glow_block:rgb503`.
  Cambia para todos; el servidor comprueba el alcance y el nombre.
- **Al romperlo** da un `glow_block` normal: el color no se guarda en el inventario. Los planos y `/build` sí lo guardan.

## La mano izquierda

Una casilla para llevar algo mientras la derecha trabaja (tema 251, `js/game/offhand.js`).

- **X** con la izquierda vacía le pasa el objeto seleccionado. Con la izquierda ocupada nunca intercambia: solo la vacía, y lo que
  llevaba vuelve a la primera casilla de la barra rápida (`promoteTypeToHotbar`, las demás se corren un sitio) sin seleccionarse;
  la derecha sigue con lo que tenía (`selectedSlot` es un índice del inventario, que no cambia de orden), y si estaba vacía sigue
  vacía. En una barra llena se cae la última casilla, o la anterior si la última es la de la derecha. **Mayús + X** y la casilla
  de arriba del inventario también lo dejan en la primera casilla. En el inventario, el botón **L** de cada objeto. En táctil, el
  botón **L** de arriba y **Left hand** en el menú hacen lo mismo que **X**.
- **Una unidad de verdad:** sale de `inventoryCounts` y se guarda como `offhand` en `minecloud-inventory-state`, en el mismo JSON,
  así que no se duplica. Colocar, tirar (Q), fabricar, cofres y microscopio solo ven el contador: no pueden tocarla. Morir no cambia
  el inventario.

| Objeto | En la izquierda |
|---|---|
| `torch` | luz 14; su humo calma a las abejas |
| `lantern` | luz 13 |
| `candle` | luz 9 |
| `firefly_jar` | luz 7 |
| `multimeter` | lee el bloque eléctrico que miras, sin clic |
| `thermometer`, `barometer`, `anemometer` | su panel (un solo panel para las dos manos) |
| `helium_balloon` | caída lenta y sin daño |
| `shield` | −50 % de los ataques de criaturas de frente |
| picos, palas, hachas (`wood`, `stone`, `iron`, `gold`, `steel`) | con otro del mismo tipo en la derecha, mina a ×1,5 |
| espadas (`wood`, `stone`, `iron`, `gold`, `steel`) | con otra en la derecha, suma el 50 % de su daño |

- **Fuera de la lista:** lo que pide clic derecho (telescopio, cinta métrica, red, caña, azadas, tijeras...) y las lámparas de mesa, de pie y
  candelabros, que no son para llevar en la mano. No hay brújula ni reloj como objetos: están siempre en pantalla.
- **Dos herramientas:** dos del mismo tipo (`pickaxe`, `shovel` o `axe`) y la de la derecha buena para el bloque: multiplicador del
  peor material × 1,5 (`OFFHAND_PAIR_SPEED`). Con una mucho peor, la buena va más lenta que sola (hierro 2,6; hierro + madera 2,175). Si no se
  cumple, la derecha mina como siempre. La izquierda sola no mina: la mano derecha se mira con `getSelectedHeldItemType`, así que tras pasar la
  última unidad se pica con la mano vacía. Los brazos golpean por turnos, en primera persona.
- **Dos espadas:** daño = derecha + 50 % de la izquierda (`PLAYER_LEFT_SWORD_SHARE`), en medios puntos; sin cooldown. Sin espada en la derecha, 4.
  Cada golpe alterna el brazo.
- **Escudo:** `shield`, 4 `planks` + 2 `iron_ore`, sin durabilidad, tema 252. Es un modificador de daño: solo en la izquierda, solo tipo `mob` y solo
  si `applyDamage` recibe `source` (la posición del atacante) a ≤ 60° de donde mira el jugador, en el plano. Sin `source`: anguila, hormigas. No lo
  reducen veneno, caída, rayo del cielo ni vacío; sí la picadura previa al veneno y el rayo que lanza el golem. Corre tras la armadura. La vida
  puede quedar en medios puntos.
- **Luz:** alcance en bloques = nivel × 9 / 14. Tres huecos en el sombreador del terreno (`world.setCarriedLights`): el jugador y los dos
  jugadores más cercanos con luz, a menos de 40 bloques. No rehace chunks. Mobs y avatares solo reciben la luz propia, por la luz puntual
  que ya llevaba la cámara. Las luces alumbran también en la mano derecha.
- **Microscopio:** una luz en cualquier mano cuenta si estás a 3 bloques o menos.
- **Red:** el campo `offhandItem` de `playerMove`; los clientes antiguos lo ignoran y los que no lo mandan salen con la mano vacía.

## Cortinas

Las cortinas (`<color>_curtain`, tema 230, `js/game/decor.js`) se corren con clic derecho, por `joineryToggle` como puertas y verjas.

- **Tiras verticales:** el clic corre también las cortinas que cuelgan justo encima y debajo con la misma orientación (de cualquier
  color), las más cercanas primero, alternando arriba y abajo, hasta 10 en total con la pulsada (`CURTAIN_STRIP_LIMIT`). Un hueco, otro
  bloque, una cortina que mira a otro lado o un chunk sin cargar cortan la tira. Todas acaban en el estado al que va la pulsada; cada una
  conserva su color. El alcance solo se mira en la pulsada: se tira del cordón y se corre la tira.
- **Red:** una sola cortina va como `blockPlace`, como siempre. Una tira va en un mensaje `curtainStrip` (`pkg/network/curtains.go`) con
  todos los bloques. El servidor la escribe entera o nada: una sola columna seguida, como mucho 10, cada celda sigue siendo esa misma
  cortina con la misma orientación. Si algo falla (alguien rompió una, otra orientación, fuera del mundo) no cambia nada y solo el que la
  mandó recibe un `curtainStrip` con lo que hay de verdad (`blockType` vacío es aire). Si vale, todos reciben un solo `curtainStrip`.
  `blockPlace`, `blockBreak` y `curtainStrip` pasan por un mismo cerrojo (`blockEditMu`), así que nadie rompe una entre la comprobación y
  la escritura.
- **Lado:** el estado `side` (`right` o `left`) dice hacia dónde se recoge la tela abierta, visto desde delante. Al colocarla sale del
  punto de la cara en que se hace clic, respecto a quien mira (como la bisagra de una puerta): mitad derecha, `right`; izquierda, `left`;
  el centro, `right`. Cerrada se ve igual. `right` es como se abrían todas antes, así que es el valor por defecto y los nombres guardados
  no cambian: `red_curtain`, `red_curtain:e:open`; solo el izquierdo añade `:left` (`red_curtain:e:open:left`). 16 colores × 4
  orientaciones × 2 estados × 2 lados, todos registrados. Una tira copia solo `drawn`: cada cortina conserva su color y su lado, y el
  servidor rechaza una tira que cambie un lado.
- **Planos y `/build`:** colocan cada cortina con su nombre y estado, con `blockPlace`; no les afecta.

## Parcelas

Las parcelas (`claim_marker`, tema 260, `js/game/claims.js`, `pkg/network/claims.go`) protegen un trozo del mundo para un
jugador. Las decide el servidor; el cliente solo dibuja, avisa y comprueba antes por cortesía.

- **Mojón:** receta `Make Claim Marker` (C), 2 `stone_bricks` + 1 `copper_ore`. Colocarlo (un `blockPlace` de `claim_marker`)
  es reclamar: bajo `blockEditMu`, el servidor mira el alcance (`storageReach`, 9 bloques), que el jugador estable
  (`Client.stablePlayerID`, fase 1) no tenga ya parcela, que el cuadrado no pise otra ni la zona de inicio y que deje al
  menos `claimGap` (8) columnas libres entre sus bordes y los de cualquier otra parcela y la zona de inicio
  (`claimRect.gapTo`: columnas libres en x o en z, la mayor; `nearestLocked` busca en los chunks del cuadrado crecido 8);
  crea la parcela y solo entonces escribe el bloque (si la escritura falla, la deshace). Si no, `claimRefused` con `reason`
  `already`, `overlap` (y `owner`), `overlapSpawn`, `tooClose` (con `owner` de la más cercana, `distance` y `gap`),
  `tooCloseSpawn` (`distance`, `gap`), `reach` o `noPlayer`, y el cliente devuelve el mojón al inventario. Solo se mira al
  reclamar: las parcelas guardadas más cerca de antes siguen valiendo (al cargar solo se descartan solapes). `claimList`
  lleva `gap` para la comprobación de cortesía del cliente.
- **Plazas de la red de portales:** tras la zona de inicio y antes que las demás parcelas, el cuadrado no puede pisar la huella
  de 31 × 31 de ninguna plaza de los 4 niveles (`portalsFootprints`, calculadas una vez al arrancar; construida o no) y deja
  `claimPlazaGap` (5) columnas libres hasta ella, contadas con `gapTo`: `claimRefused` con `reason` `overlapPlaza` o
  `tooClosePlaza` (`distance`, `gap`), y `plaza` con la dirección (se omite para la central, que además cae dentro de la zona
  de inicio, cuyo motivo va antes). Nadie queda exento, tampoco el administrador, igual que con `claimGap`. `claimList` lleva
  `plazaGap` (con `spawn`: sin zona de inicio, en las pruebas de otras mecánicas, tampoco se miran las plazas), y el cliente
  comprueba lo mismo por cortesía con `PORTALS_PLAZAS` y `PORTALS_FOOTPRINT` de `js/game/portals.js`. `createSpaced` con
  otro `gap` usa el menor de los dos para las plazas (con 0, solo que no las pise).
- **Tamaño:** 17 × 17 columnas centradas en el mojón (`claimRadius` = 8), del bedrock al cielo: la protección solo mira x y z.
  Una por jugador. **Zona de inicio:** x y z de −16 a 15 (32 × 32 alrededor de (0, 0)), sin dueño.
- **Quitar:** romper el mojón (solo el dueño o el administrador, porque está dentro de su propia parcela) o taparlo con otro
  bloque quita la parcela. En el cliente, romperlo o «Quitar la parcela» en el panel preguntan antes.
- **Guardado:** `data/world/claims.json`, `claims` (por id: marcador, dueño, nombre, fecha). Al cargar se descarta lo imposible (sin dueño,
  segunda del mismo dueño, solapes; se queda la más antigua). Índice por chunk (`byChunk`): una parcela toca como mucho 3 × 3
  chunks y un chunk como mucho 4 parcelas, así que mirar una columna es un acceso a un mapa y unas pocas comparaciones.
- **Protección (`claimCheck`):** se permite si la columna no es de nadie, si es de tu parcela o si eres el administrador (sesión
  con la clave de creativo, `claimAdmin`: la única excepción, y explícita). Caminos protegidos: `blockPlace`, `blockBreak`,
  `curtainStrip`, `glowSet`, `sprayPaint`, `logicPress`; `storageOpen`, `storagePut`, `storageTake` (todo almacén: cofres,
  neveras, armarios, hornos, fundición, horno de arco, autoclave, incubadora, microscopio); `microscopePrepare`, `microscopeClear`,
  `microscopeDrop`, `microscopeCapture`, `microscopeStain`; `cultureLoad`, `cultureInoculate`, `cultureHarvest`, `cultureSet`;
  `constructionStock` (solo lo manda el administrador, pero pasa por la misma comprobación). Los almacenes contestan además su
  `storageResult` con `reason: "protected"` (guardado en el registro, así un reenvío recibe la misma respuesta).
- **Respuesta:** `claimRefused {reason, owner, blocks, placed}` solo al que lo mandó: `blocks` es lo que hay de verdad en las
  celdas (con texto de cartel y demás), para deshacer su copia; `placed`, lo que pidió poner, para devolverle el objeto (solo
  un bloque entero, no la mitad de arriba de una puerta, ni en creativo).
- **Mecanismos:** un empujador solo mueve bloques dentro de su propia zona (nada, la zona de inicio o una parcela): todas las
  celdas que toca, la del brazo y la libre del final incluidas (`mechSameZone`). Un empujador pegajoso no tira de un bloque de
  otra zona (se recoge sin él). Un ascensor se mueve en la columna de su torno, que siempre es una sola zona; sus paradas solo
  cuentan si están en esa zona. El mojón no se mueve (`mechFixed`).
- **Ayudantes:** robot, castor y golem de cobre actúan desde el navegador de su dueño, con sus mensajes: el servidor los trata
  como a él, y además preguntan `claimRefusalAt` antes de actuar.
- **Animales que guarda el servidor** (`animals.go`): uno con dueño solo lo cambia, golpea o quita su dueño (`animalSet`,
  `animalHurt`, `animalGone`); uno sin dueño no lo golpea, quita ni domestica (`animalAdopt`) un extraño dentro de una parcela
  ajena o de la zona de inicio, y nadie deja sentado un animal donde no puede construir (`animalSet` con modo quieto). Al
  rechazado se le vuelve a contar el animal entero, para que su copia quede como es. `animalAt` (dónde se paró la copia de un
  cliente) no se rechaza a nadie, pero en una parcela ajena solo sirve para devolver el animal a donde estaba.
- **Sin proteger, a propósito:** `sampleTake` (el agua o el musgo siguen ahí), `signVote`, `powerCrank`, `powerFeed`,
  `powerProbe`, `soundBlockPlay`. **Imposible de proteger** (lo decide el navegador y el servidor no lo ve): mobs salvajes,
  trampas y jaulas, hormigueros de tarro, objetos tirados, el inventario. Placas de presión y sensores de proximidad reaccionan a
  cualquiera, como deben.
- **Lista:** `claimList {claims, spawn, radius}` al conectar, tras recuperar el jugador y tras cada cambio; cada parcela con su
  cuadrado, el nombre del dueño y `mine`. El id de jugador del dueño no sale nunca del servidor (salvo al administrador).
  `playerHolds` (fase 1) es «tiene parcela», así que un jugador con parcela no se borra al recuperar otro.
- **Cliente:** borde a menos de 12 bloques (líneas en el suelo, columnas en las esquinas; verde la tuya, violeta en la que eres
  invitado, ámbar ajena, azul la zona de inicio), aviso al entrar, panel del mojón (clic derecho del dueño), comprobaciones antes de minar, colocar o abrir
  (un visitante puede usar herramientas que solo miran: multímetro, cinta métrica, termómetro, tubo de muestras…, y leer un cartel con clic derecho).
- **Ir a tu parcela:** «Ir a mi parcela» en la pestaña Juego del menú de pausa (`settings-claim-home`) o `/home`. El cliente pide `claimHome {}`;
  el servidor contesta `claimHomeResult` solo al dueño (`ofOwner`: un invitado o cualquier otro recibe `reason: "none"`) con el
  mojón y el cuadrado, como mucho una vez cada `claimHomeCooldown` (30 s) por jugador estable, sea cual sea la pestaña (antes:
  `reason: "wait"` y `wait` en segundos). No cuesta nada. El cliente baja al jugador del caballo o del asiento (`dismount`,
  `seatStandUp`; un ascensor no hace falta: solo empuja por colisión), lo deja quieto encima del mojón mientras no estén
  cargados los chunks de la parcela (como mucho 8 s si ya está el del mojón; a los 30 s cede a la espera normal de la cámara) y
  entonces lo pone con `claimHomeSpot`: los pies sobre un bloque sólido, dos celdas libres (sin sólido ni agua ni lava) y la
  última palabra de las colisiones de la cámara, en la columna de la parcela más cercana al mojón y a su altura (un bloque de
  altura pesa como 0,3 anillos); si no hay ninguna, encima del mojón; si tampoco, desde arriba y la cámara lo saca del suelo.
- **Invitados** (fase 4): `Claim.Guests` por id de jugador estable (nunca por nombre) con el último nombre que usó y la fecha,
  guardados con la parcela; como mucho `claimMaxGuests` (16). `claimGuest {action: "add", player}` solo del dueño: `player` es
  el id de página de un jugador conectado (lo que los clientes conocen de él, de `playerList`) o, si no, el nombre de un único
  conectado; `{action: "remove", key}`, con la clave que vio el dueño (`claimGuestKey`: hash de la parcela y del id, no el id).
  Contesta `claimGuestResult {action, ok, error (none, self, full, player, unknown), name}`, guarda y manda la lista a todos.
  `claimCheck` deja al dueño y a sus invitados (`checkAt`), así que vale para todos los caminos protegidos; quitar un invitado
  cuenta desde su siguiente mensaje. Solo del dueño: el mojón (`claimMarkerGuard`, razón `ownerOnly`, en `blockBreak`,
  `blockPlace` sobre el mojón y `curtainStrip`), el panel, invitar e ir a la parcela. El cambio de nombre al entrar
  (`claimRenameOwner`) sigue también a los invitados; si el administrador da la parcela a un invitado, deja de serlo. Al cargar
  se descartan ids que no son `plr_…`, el propio dueño y los que pasen de 16 (se quedan los más antiguos). En `claimList` cada
  parcela lleva `mine` o `guest`, y solo el dueño recibe `guests: [{key, name, online}]`. Cliente: borde **violeta** en la
  parcela en la que eres invitado; el panel muestra invitados con «Quitar» y un botón «Invitar a …» por jugador conectado que
  no lo sea ya; a un invitado el mojón solo le dice de quién es.
- **Modo constructor** (fase 3, `js/game/builder.js`, `pkg/network/builder.go`): se enciende solo al entrar en una parcela
  propia o de invitado (`claimIsMember` de la columna del jugador, cada fotograma), sigue en un margen de `BUILDER_MARGIN` = 3
  bloques alrededor del cuadrado (`builderMarginRect`, `builderPlotNear`) y se apaga más allá; nunca en creativo ni muerto.
  Con 8 bloques libres entre parcelas y hasta la zona de inicio, el margen no toca nada ajeno; si dos márgenes propios se
  tocaran (parcelas anteriores a esa regla), manda la parcela en la que estás o la más cercana, sin apagar y encender. El
  margen se dibuja como una línea más tenue, sin columnas (`claimUpdateBorders`, solo parcelas propias o de invitado). Aviso `#builder-indicator` arriba (atenuado si está apagado a mano; en táctil, un toque lo conmuta) y botón
  `settings-builder` en el menú de pausa; la preferencia, en `localStorage` `minecloud-builder` (`on`/`off`).
  - **Paleta** (`builderPaletteOf`): lo que tiene una familia de `BUILDER_FAMILIES` (building, decoration, furniture, light,
    glass, wool, wood, stone) y ninguna de `BUILDER_NOT_FAMILIES` (science, electric, logic, mechanism, chemistry, element,
    microscope, sample, ore, food, drink, tool, weapon, armor, egg, bait, farming, plant, animal), menos `claim_marker` y
    `oven`, y nada `itemOnly`: 294 objetos. Entran los almacenes sencillos (cofre, barril, armario) como muebles; su contenido
    nunca sale de la paleta. El servidor tiene la misma lista literal (`builderPalette`) y `test/js/builder.test.js` comprueba
    que coinciden: un cambio de etiquetas que meta o saque algo falla hasta actualizar las dos.
  - **Inventario:** la paleta no entra nunca en `inventory`/`inventoryCounts`. `builderSelected` es el objeto de la paleta en la
    mano; `builderHotbar` las entradas de la barra (`palette:<tipo>` o las de siempre), solo en memoria. La barra y el panel
    muestran la paleta (∞) y lo propio que no es de la paleta; lo propio de un tipo de la paleta se oculta sin tocarlo. Al salir
    la barra vuelve a ser `hotbarPinnedTypes` tal cual (nunca se tocó) y la mano pasa al montón propio de ese tipo si lo hay.
    Con un objeto de la paleta en la mano, todo uso (mobs, `ITEM_USE_HANDLERS`) va con la mano vacía (`builderWithEmptyHand`)
    y solo después se coloca (`builderPlacingOnly`); tirar, comer y la mano izquierda se niegan; `consumeSelectedBlock` no gasta.
  - **Colocar:** `blockPlace` con `palette: true` (`blockPlaceOutgoing` en `building.js`). El servidor (`builderCheck`, antes que
    el resto de `claimPlaceBlock`) lo acepta solo si `storageBase(tipo)` está en la paleta y la columna es de una parcela donde es
    dueño o invitado: si no, `claimRefused` con `palette`, `builderOutside`, `spawn` o `claim`, sin `placed` (no se devuelve
    nada). Ni el administrador se salta esto (para eso tiene creativo). Las colocaciones normales no cambian. El margen no es
    de la parcela: antes de colocar desde la paleta, `building.js` pregunta `builderPartsAllowed(parts)` y si alguna celda no está
    dentro de una parcela propia o de invitado no se pone ni se envía nada (aviso `refusedMargin`); el servidor, igual que antes.
  - **Romper:** instantáneo dentro de la parcela (`getAdjustedBreakDuration` 0 con la celda que pasa `building.js`, con 0,18 s
    entre bloques); en el margen, como siempre (tarda, suelta lo suyo, la protección de `claims.js` no cambia). Un tipo de la paleta (o un estado suyo)
    roto en modo constructor no crea recogida; lo demás cae como siempre y el contenido de un almacén lo sigue soltando el
    servidor. Las celdas puestas desde la paleta en este navegador (`minecloud-builder-placed`, hasta 8000) tampoco sueltan nada
    con el modo apagado; se olvidan al romperse, al poner encima algo propio, al llegar un `blockBreak` ajeno o un `claimRefused`.
  - **Vuelo:** `flightAllowed` = creativo o modo constructor (`cinematic.js`); doble salto, como en creativo, también en táctil.
    Sin daño de caída dentro ni en el margen. Al salir del margen en el aire: se corta el vuelo en su borde y `builderSafeFall` anula el daño de la primera
    caída (o se borra tras 0,5 s en el suelo o en el agua).
- **Administración** (creativo): `/plots` lista (con el id del dueño), `/plot remove <n>` quita una y su mojón, `/plot owner <n>
  <jugador>` la da a otro (nombre de un jugador conectado o su `plr_…`). `/build` se niega a pisar una parcela ajena o la zona
  de inicio salvo con `force` al final.
- **Visor:** opción «Show plots» (apagada al cargar), de `/viewer-api/claims`: cuadrados, altura del mojón y nombre del dueño, sin
  ids (`js/viewer/claimMarkers.js`).

## Red de portales

Plazas fijas unidas por portales oficiales para llegar muy lejos sin caminar (`js/game/portals.js`, `pkg/network/portals.go`,
tema 306 de la guía).

- **Direcciones:** de 0 a 4 letras entre N, S, E y O, sin N y S juntas ni E y O juntas. La primera letra mueve 1.000 bloques,
  la segunda 10.000, la tercera 100.000 y la cuarta 1.000.000; la plaza está en la suma. Norte es −z y este +x
  (`SHAPE_DIRECTIONS`). La plaza central es la dirección vacía, en (0, 0). La regla da 105 plazas y 104 portales en 4 niveles.
- **Se construyen los 4 niveles** (`portalsLevels` = `PORTALS_LEVELS` = 4): 105 plazas (1 + 4 + 12 + 28 + 60), 104 portales
  de ida y 104 de vuelta, rojos, naranjas, amarillos y verdes. La más lejana, OOOO, está a 1.111.000 bloques del centro, dentro
  de los 2.097.152 a los que un cliente puede pedir chunks (`worldReach`, `chunks.go`; antes era 1.048.576 y el cuarto nivel
  no cabía).
- **Portales:** cada plaza de nivel n < 4 tiene uno por cada letra que da una dirección válida de nivel n+1: 4 en la central, 3
  si su ruta usa un solo eje (N, NN), 2 si no (NE); ninguno en las de nivel 4. El color es el del nivel de la plaza a la que
  lleva: `portal_red`, `portal_orange`, `portal_yellow`, `portal_green`.
- **Portal de vuelta:** toda plaza menos la central tiene además uno que lleva a la plaza de la que se llega (su dirección
  sin la última letra), en el borde contrario a esa letra y del color del salto que deshace: quien llega lo tiene a la
  espalda. La plaza N tiene tres naranjas y uno rojo en su borde sur; las de nivel 4 solo tienen el de vuelta, verde.
  Ese borde siempre está libre, porque su letra nunca da una dirección válida (`portalsDoors` en los dos lados).
- **Forma:** un cuadrado de 31 × 31 centrado en su posición: el núcleo de 17 × 17 (`portalsPlazaRadius` = 8) de `portal_plaza`
  con su anillo exterior del color de la plaza (`portal_trim_<color>`: blanco en la central, si no el del salto que lleva a
  ella, que es el de su portal de vuelta) y alrededor el margen, 7 bloques más por lado (`portalsMargin`) de `portal_paving`,
  para construir tiendas. El suelo está nivelado a la altura de la columna más alta del terreno del generador en toda la
  huella (`ColumnSurface.Height` es su bloque de arriba, y el suelo ocupa su sitio), o del bloque de arriba del agua
  (`WaterLevel`) si nada es más alto: nada natural queda por encima. La primera vez se vacía todo hasta el cielo, se quita
  cualquier bloque `portal_*` que quede debajo del suelo (la plaza de 9 × 9 de la primera versión) y se rellena debajo con
  `cobblestone` a través de aire, plantas y árboles hasta el suelo (24 bloques como mucho, `portalsFoundation`), nunca dentro
  del agua: sobre el mar es una plataforma. En las 105 plazas la mayor caída bajo la huella es de 22 bloques (ONOO) y siempre
  hay una salida con un escalón de 2 bloques como mucho (`TestPortalsPlazasRestOnTheGround`).
- **En el núcleo:** en el centro, a ras del suelo, `portal_compass`, con la rosa de los vientos en su cara de arriba (N, E,
  S, O cada una en su lado, brazo rojo al norte; arriba del dibujo es el norte, `ChunkMesher.boxFaceUV`). Cuatro postes en
  las esquinas del núcleo, justo dentro del anillo de color (centro ± 7, ± 7: el centro queda libre), de abajo arriba: `portal_legend`, la dirección leída de arriba abajo con
  `portal_letter_n` / `_e` / `_s` / `_o` (la primera letra arriba; `portal_star` en la central) y un remate del color de la
  plaza. Cada portal, en el centro de su lado del núcleo, sobre el anillo de color: marco de `portal_plaza` de 5 de ancho y 4
  de alto, cristal de 3 × 3 que no choca, brilla y da luz 10, y encima del dintel la letra de su sentido.
- **Clic derecho:** en la letra de encima de un portal, el chat dice adónde va («Este portal va al norte: 1.000 bloques,
  hasta la plaza N.»); en la rosa, la leyenda, una letra o la estrella de un poste, un panel explica la plaza (dónde estás, los
  cristales y sus letras, los colores y sus saltos, el portal de vuelta, los postes, la rosa, el tema 306). El cliente lo
  calcula de dónde está el bloque, sin nada en el servidor. Agachado se construye contra ellos.
- **Cruzar:** con los pies o el torso en un cristal (`portalsUpdate`, cada fotograma), el jugador va al centro de la plaza a
  la que lleva el portal (`portalsExitAt`), mirando en el sentido en que lo cruzó; se baja de la montura o el asiento y espera
  quieto bajo un efecto a pantalla completa del color del portal (anillos que crecen y 36 vóxeles que salen del centro y pasan
  a toda velocidad junto al ojo, como un salto al hiperespacio: solo animaciones CSS de `transform` y `opacity`, nada de
  JavaScript por fotograma; color liso con `prefers-reduced-motion`) con el nombre de la plaza y el salto, hasta que los chunks del centro y los ocho de alrededor están
  y tienen su malla hecha sin reconstrucción pendiente (`portalsPlaceDrawn`: `columns`, `chunks` y `rebuildQueue` de
  `js/world.js`), como poco medio segundo y como mucho 30. Luego se queda de pie en las dos primeras celdas libres sobre la
  rosa (encima de lo que alguien haya construido). El viaje acaba sin aterrizar si muere, se corta la conexión o algo lo
  lleva a otro sitio (`/tp`, `/spawn`); a los 30 segundos lo posa el asentamiento normal de la cámara, como si no hay plaza
  (red sin construir). El chat dice «Plaza NE: 10.000 al este, 1.000 al norte», o «Plaza central».
- **Protección** (`portalsGuard`, desde `claimBreakAllowed` y `claimPlaceBlock`): ningún bloque `portal_*` se rompe, se tapa ni
  se sustituye, y nadie coloca uno, salvo el administrador (sesión creativa); motivo `plaza` en `claimRefused`. Van en
  `mechFixed`: los pistones no los mueven. En el cliente son `unbreakable` y no sueltan nada; llevan también
  `creativeBreakable`, así que la mano del jugador en modo creativo sí los rompe (`handBreakDurationAt`, `js/game/building.js`),
  y nada más los rompe (ni robots ni el modo constructor); el lecho de roca no se rompe ni en modo creativo.
  Lo que pasa al quitar uno: el destino de un portal sale de la columna (`portalsExitAt`), no del bloque, así que sin un
  cristal por esa celda ya no se cruza y por las demás sí; sin la rosa, quien llega a esa plaza baja con el asentamiento
  normal de la cámara, y el siguiente `/build portals` la trata como una plaza nueva (vacía las columnas de su huella por
  encima del suelo, también lo construido encima, y la rehace). Si falta otro, el siguiente `/build portals` solo repone ese. Construir encima de una plaza de
  la red, en el núcleo o en el margen, es colocar en el aire sobre ella y no se niega; la plaza central, entera, está dentro de
  la zona de inicio, donde nadie construye.
- **Aparición:** los jugadores nuevos empiezan en (0, 20, 0) y bajan hasta lo que haya debajo: la plaza central.
- **Construirla:** `/build portals` en modo creativo envía `portalsBuild`; el servidor lo ignora si la sesión no es creativa.
  Plaza a plaza, con `blockEditMu`, escribe solo las celdas que no son como deben. Una plaza que ya está (`portal_compass` en
  su centro a la altura de su suelo) solo se repara: no se mira ninguna columna ni se vacía nada, así que repetirla no cambia
  nada ni quita lo construido encima. Cada construcción, también de una plaza que ya está, vacía además los bloques `portal_*`
  que queden donde estaban los postes de la segunda versión (centro ± 3, ± 3, del suelo + 1 al suelo + 6: 24 celdas). Las celdas cambiadas de cada plaza van, en mensajes `portalsCells` de 256 celdas como
  mucho (`[[x, y, z, nombre], …]`, `""` para aire), solo a los clientes cuyo flujo de chunks está centrado lo bastante cerca
  como para tener sus chunks (`portalsTell`: su radio más uno); los demás piden esos chunks al llegar y ya vienen como son. El
  cliente las aplica solo en los chunks cargados o pedidos; el administrador recibe `portalsBuilt` con plazas, portales de ida y
  de vuelta, celdas cambiadas y niveles. **Antes de construir nada** mira, con `blockEditMu`, las huellas de las 105 plazas: si
  alguna parcela pisa una (guardada de antes de la regla de las plazas; una nueva no puede), no construye nada y responde
  `portalsBuilt {error: "plots", plots: [{plaza, owner, x, y, z}], count}` con las 10 primeras y cuántas son; el chat dice de
  quién es cada una, sobre qué plaza y dónde está su mojón, y que hay que quitarla antes (su dueño rompe el mojón, o
  `/plot remove`). La del propio administrador también cuenta. Una parcela solo cerca de una plaza no lo impide: la construcción
  no toca ninguna columna fuera de las huellas. Nadie puede reclamar sobre una plaza ni a menos de 5 bloques (ver Parcelas).

## Arenisca, azulejos, estuco y otros bloques; tronos, estandartes, reloj de sol y astrolabio

Bloques de `js/game/palace_decor.js`, que usan los palacios de `/build` y cualquiera que construya. Todos tienen receta de
supervivencia y la guía los cuenta junto a sus parientes:

- **Arenisca** (tema 51, Arena): `sandstone` (4 de arena → 2) y `cut_sandstone` (4 → 4). `sandstone_stairs` (3 → 4) está en
  Escaleras (196) y `sandstone_slab` (1 → 2) en Losas (56).
- **Nieve y hielo** (tema 52, Agua): `snow_block` (2 de hielo) y `packed_ice` (4 de hielo), que no se derriten.
- **Azulejos vidriados** (tema 57, Ladrillos): `<color>_glazed_tile` con `blue`, `white`, `yellow`, `green`, `turquoise` y `red`:
  2 de ladrillo, 1 de arena y el colorante (cobalto, estaño, plomo, cobre, cobre con bicarbonato, ocre rojo) → 4; cada uno con
  `_stairs` (3 → 4, en el tema 196) y `_slab` (1 → 2, en el tema 56). Las losas son medias losas de `world.js` (`slabSource`,
  altura 0,5); las escaleras, la forma `stairs` (`sandstone_stairs:e:top`).
- **Roca de magma** (tema 59, Piedras nobles; y en Luz y oscuridad, 105): `magma_rock` (4 de basalto y 1 de polvo luminoso → 4)
  da luz de nivel 10.
- **Estuco de cal** (tema 183, Cal viva): `white_stucco` (cal viva, 2 de arena y un frasco de agua → 4) y `red_stucco` (4 de
  blanco y 1 de ocre rojo → 4).
- **Tronos** (tema 224, Sillas y sofás): `gilded_throne`, `lacquer_throne`, `jade_throne`, `obsidian_throne`, de dos bloques de
  alto (nombre `gilded_throne:lower:s` / `:upper:s`), con asiento solo en la mitad de abajo.
- **Adornos** (tema 231, Cuadros, reloj y adornos): `<color>_banner` en los 16 colores de la lana (2 de lana y 1 de pan de oro),
  en la pared en que se hace clic y sin colisión; `statue` (Marble Bust, 3 de mármol); `globe` (2 tablas, lana azul, latón);
  `fountain` (4 de mármol y un cubo de agua; un mueble: su agua no es agua).
- **Cosas de encima de la mesa** (tema 231, `js/game/tabletop.js`): `open_book`, `book_stack`, `inkwell` (carta a medias),
  `scroll` (mapa), `meal_plate`, `fruit_bowl`, `tea_set`, `jug`, `chessboard` (partida a medias) y `sewing_basket`, de medio
  bloque de alto como mucho, para el bloque de encima de una mesa. Todos miran al jugador al colocarlos
  (`chessboard:e`) menos el plato, el frutero y la jarra, que no giran. Recetas con cuero, trigo, ladrillo, pan, queso, latón...
- **Celosía y biombo** (tema 198, Ventanas): `lattice_screen` (3 tablas de roble oscuro → 6) y `paper_screen` (1 tabla de abedul
  y 3 de trigo → 4), que se unen como paneles.
- **Reloj de sol y astrolabio** (tema 132, Astronomía): `sundial` (3 de piedra y un lingote de bronce), sin orientación: el
  gnomon apunta siempre al norte (-z). Clic derecho: la hora por el sol, redondeada a cuartos (`palaceDecorSundialHours`, la del
  reloj de pared), y nada si el sol no está arriba (`sunHeight` ≤ 0,05). `astrolabe` (2 de latón), mirando al jugador: clic
  derecho dice la altura del sol en grados (`asin` de `sunDirection.y`), bajo el horizonte de noche.
- **Etiquetas y paleta**: los estandartes son `#lana #decoración` y de su color; los tronos, `#mueble`; los instrumentos, `#mueble
  #ciencia` (fuera de la paleta del modo constructor); los azulejos turquesa, `#cian`. El resto de materiales y muebles entra en la
  paleta del constructor (`builderPalette`).


## Edificios

Grandes edificios del mundo, construidos por `js/game/constructions.js` y sus ficheros `construction_*.js` (temas 307 a 320
de la guía, en la sección «Edificios» del índice, tema 0). Cada uno tiene cofres con lo que se usa en él, carteles que explican
lo que se ve y un rincón de ciencia:

- **Castillo** (307, `construction_castle.js`): murallas de unos 100 bloques por lado, foso, nueve torres con banderas, patio y
  torre del homenaje, todo iluminado sin electricidad. Ciencia: por qué torres de muchos lados y escaleras de caracol, el agua
  del foso que no se escapa, el mortero de cal (183).
- **Instituto de investigación** (308, `construction_lab.js`): 56 × 52 bloques, tres plantas y cúpula de observatorio;
  microscopios, mesas de laboratorio, hornos, fundiciones y ascensor de verdad. Ciencia: la electricidad en diez redes separadas
  (tema 250).
- **Gran biblioteca** (309, `construction_library.js`): 45 × 60, cuatro plantas de galerías alrededor de una sala de lectura y
  una cúpula de vidrieras. Ciencia: por qué una cúpula, la clasificación de Dewey, por qué un mapa plano estira la Tierra.
- **Bloque de pisos** (310, `construction_apartments.js`): 24 × 18, 11 plantas, 31 pisos, jardín en la azotea y un ascensor
  con torno y su propio RTG. Ciencia: por qué para en la planta 11 (48 bloques de cuerda del torno), cuánto terreno ahorra, las
  paradas son señales y no gastan.
- **Casita** (311): una habitación de madera, 11 × 14 con su patio; la nevera (30 W) va con un RTG escondido (80 W). Ciencia:
  el triángulo de la cocina, la cuenta de la energía, la luz de las claraboyas y de los faroles.
- **Salón comunitario** (312): un mercado de ladrillo en una plaza de 32 × 30, con puertas a los cuatro lados y cristal en la
  cumbrera. Ciencia: los tirantes que atan los muros, la luz desde arriba, las cuentas de un día de mercado.
- **Catedral** (313): gótica, 29 × 54, agujas de unos 46 bloques y un rosetón con doce lámparas de neón y argón. Ciencia: el
  vidrio coloreado por metales, las campanas de bronce, cómo se sostiene un arco, el eco.
- **Sala de exposición de muebles** (314): una planta de 56 × 52 con una ruta de un solo sentido por todos los muebles,
  adornos y espejos del juego, cada uno con su cartel. Experimentos: la sala de luz (niveles de cada fuente), cristal y color,
  espejos, uniones, electricidad.
- **Palacio andalusí** (315, `construction_palace_andalusi.js`), el Alcázar del Agua, en el desierto: patios de agua, azulejos
  y luz. Ciencia: la Sala de las Teselas y los 17 grupos de simetría del plano.
- **Palacio barroco** (316, `construction_palace_baroque.js`), en las llanuras, simétrico: la Galería de los Espejos y el
  gabinete de óptica (la ley de la reflexión, dos espejos enfrentados, un prisma).
- **Palacio oriental** (317, `construction_palace_oriental.js`), el Palacio de los Cerezos en Flor: tejados vidriados de aleros
  curvos, el pabellón de las carpas koi y el invernadero, para criar peces y plantas eligiendo a los padres (genética, 130).
- **Palacio de invierno** (318, `construction_palace_nordic.js`), el Palacio de Invierno de la Aurora, en la nieve: cúpulas de
  cebolla, la sala del tiempo con sus instrumentos, la nieve que abriga, el hielo que flota, el observatorio y la aurora.
- **Palacio maya** (319, `construction_palace_maya.js`), en la jungla: gran escalinata, pirámide escalonada y juego de pelota.
  Ciencia: contar de 20 en 20, el cero, los dos calendarios, Venus y el Sol.
- **Palacio volcánico** (320, `construction_palace_volcanic.js`), el Palacio del Volcán: basalto, obsidiana y roca de magma, y
  la sala de los minerales (las tres familias de rocas, las columnas de basalto, menas y elementos).

## Música

El juego tiene música de fondo ambiental (`js/game/music.js`): sonidos largos y suaves, casi sin melodía ni ritmo, pensados
para poder ignorarla durante horas. Se oye después del primer clic o tecla (el navegador no deja sonar nada antes).

- **Apagarla y volumen:** en la pestaña **Sonido** del menú de pausa, «Música: sí / no» y, debajo, **Volumen de la música**
  (que el volumen general también afecta). Apagada, lo que suena se funde en un segundo y medio y no se descarga nada más;
  al encenderla vuelve con el volumen que tenía, tras unos segundos de silencio. El navegador guarda las dos cosas
  (`localStorage` `minecloud-music`). Calla mientras la pestaña está oculta.
- **Lecho:** la música de dónde y cuándo estás. **Día** y **noche** al aire libre (de noche desde la mitad del día del juego
  hasta poco antes del amanecer), **cueva** bajo un techo grueso que es sobre todo roca y tierra (5 bloques o más), e
  **interior** bajo un techo con paredes al menos en tres lados (una casa, un palacio). Las hojas no son techo.
- Cada situación tiene **varias piezas** (6 de día, 3 de las demás) y se elige una al azar, nunca la misma dos veces
  seguidas. Al terminar una pieza hay un **silencio** de 25 a 100 segundos antes de la siguiente.
- Un cambio de situación tiene que durar **6 segundos** antes de que la música lo siga; entonces una pieza se funde con la
  otra en 10 segundos. Asomarse a una cueva no cambia nada.
- **Capas** que suenan encima del lecho mientras dura su situación: **lluvia** (cuando llueve, salvo en cuevas y bajo el
  agua), **peligro** (un mob hostil a menos de 20 bloques; más fuerte cuanto más cerca, del todo a menos de 7) y **agua**
  (con la cabeza bajo el agua: el resto de la música se oye apagado, filtrado por debajo de 650 Hz).
- Las piezas se hicieron con Stable Audio 3 (`tools/music/`): `game_music.json` dice cuáles usa el juego y
  `tools/music/build.py` las prepara en `pkg/web/static/music/` (Opus, y AAC para los navegadores sin Opus).

## Menú de pausa

**Escape** abre el menú de pausa (`js/game/menus.js`). Tiene cuatro pestañas y el botón **Continuar** debajo de todas;
recuerda la última pestaña abierta, también al recargar (`localStorage` `minecloud-pause-tab`). Todo está en el idioma
del juego, salvo «Idioma / Language», que se lee en los dos.

| Pestaña | Qué hay |
|---|---|
| **Juego** | Guía (H), Bestiario (B), Ir a mi parcela, Modo constructor: sí / no |
| **Imagen** | **Calidad** (Básica, Normal, RTX, Ultra), distancia de visión (2 a 7), campo de visión (55 a 100), sensibilidad de la vista (0,5 a 2,5) y pantalla completa |
| **Sonido** | Volumen general, «Música: sí / no» y volumen de la música |
| **Jugador** | Editar jugador, idioma y tu código de jugador |

- **Calidad** es un deslizador de cuatro posiciones; cambia al soltarlo. **Básica** (`applyBasicMode`, `js/game/environment.js`),
  para móviles de gama de entrada, dibuja 0,75 píxeles por píxel de la página (Normal llega a 1,25: en un móvil son unas
  tres veces menos píxeles), pinta las hojas macizas, con los huecos rellenos de su color oscurecido (recortar píxeles es
  caro para las gráficas de los móviles, `isSolidLeaves` en `js/world.js`), y los espejos solo brillan, sin reflejo (cada
  reflejo dibuja el mundo otra vez). Si la distancia de visión pasa de 3, la baja a 3 (49 trozos en vez de 81, y cada trozo
  son unas veinte órdenes de dibujo); se puede volver a subir, y al dejar Básica vuelve a la de antes si no se ha tocado.
  El mundo y la jugabilidad son los mismos. RTX y Ultra la apagan.
- Ultra va encima de RTX: elegirlo enciende los dos, y bajar a RTX deja RTX. La primera vez Ultra descarga código extra; si no puede, el deslizador vuelve a donde estaba. La
  calidad elegida se recuerda para la próxima vez. **/rtx** y **R** tres veces seguidas siguen funcionando.
- El menú mide lo que su pestaña más alta, para no dar saltos al cambiar de pestaña.
- Una función nueva pone su control en una pestaña con `pauseMenuTab('game' | 'view' | 'sound' | 'player')`
  (`js/extensions.js`) desde su `registerGameInit`.
