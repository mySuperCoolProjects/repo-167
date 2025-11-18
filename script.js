"use strict";

window.addEventListener("load",function() {

/* 
Cells are colored following a simple algorithm which has no reason to lead to a circle.
*/

  let canv, ctx;
  let maxx, maxy;

  let arretAnim;   // flag to stop / continue animation

  let pasCarre = 5; // Cell size, including space between cells
  let coteCarre = pasCarre-1 ; // Cell size, without space

  let nbCasesX;
  let nbCasesY;

  let terrain; // array for cells
  let tbCouleurs;
  let kx0, ky0; // central cell
   let kxCou, kyCou; // current cell

// short names for Math. functions
  const mrandom = Math.random;
  const mfloor = Math.floor;
  const mround = Math.round;
  const mabs = Math.abs;
  const mmin = Math.min;
  const mmax = Math.max;

  const mPI = Math.PI;
  const mPIS2 = Math.PI / 2;
  const m2PI = Math.PI * 2;
  const msin = Math.sin;
  const mcos = Math.cos;
  const matan2 = Math.atan2;

  const mhypot = Math.hypot;
  const msqrt = Math.sqrt;

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
function dimensionner () {
// computes some dimensions


  maxx=window.innerWidth - 16 ; // car on laisse 8 pix de marge
  maxy=window.innerHeight - 16;

  nbCasesX = mfloor((maxx - 1) / pasCarre);
  nbCasesY = mfloor((maxy - 1) / pasCarre);

  kx0 = mfloor(nbCasesX / 2); // central cell
  ky0 = mfloor(nbCasesY / 2);

  canv.width = 1 + nbCasesX * pasCarre;
  canv.height = 1 + nbCasesY * pasCarre;

} // dimensionner

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

function avancer() {

  // moves current Cell

  if (kxCou < 0) return; // out of the screen, do nothing

  if (terrain[kyCou][kxCou] == -1) { // arrive to an empty cell
    terrain[kyCou][kxCou] = 0;  // mark it as direction 0, north
    kxCou = kx0;                // start again from center
    kyCou = ky0;
//    dessiner() ;
  }
  switch (terrain[kyCou][kxCou]) {
    case 0 :                      // north
      terrain[kyCou][kxCou] = 1;  // look eastward
      --kyCou;
      if (kyCou < 0) { kxCou = -1; return; } // kxCou == -1 means stop
      break;
    case 1 :                      // east
      terrain[kyCou][kxCou] = 2; // look southward
      ++kxCou;
      if (kxCou >= nbCasesX) { kxCou = -1; return; } 
      break;
    case 2 :                      // south
      terrain[kyCou][kxCou] = 3;  // look westward
      ++kyCou;
      if (kyCou >= nbCasesY) { kxCou = -1; return; }
      break;
    case 3 :                      // west
      terrain[kyCou][kxCou] = 0;  // look northward
      --kxCou;
      if (kxCou < 0) { kxCou = -1; return; }
      break;
  } // switch
  dessiner()
} // avance

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

function dessiner() {
// à appeler après avoir modifié la couleur d'une case

  ctx.fillStyle = tbCouleurs[terrain[kyCou][kxCou]];
  ctx.fillRect (kxCou * pasCarre +1 , kyCou * pasCarre + 1, coteCarre, coteCarre);

} // dessiner
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

function dessinerXY(kx, ky) {
// à appeler après avoir modifié la couleur d'une case

  ctx.fillStyle = tbCouleurs[terrain[ky][kx]];
  ctx.fillRect (kx * pasCarre +1 , ky * pasCarre + 1, coteCarre, coteCarre);

} // dessinerXY
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
function etatInitial() {
// initial conditions
  terrain=[];
  for (let ky = 0; ky < nbCasesY; ++ky) {
    terrain[ky]=[];
    for (let kx = 0; kx < nbCasesX; ++kx) {
      terrain[ky][kx] = -1; // terrain vide
    } // kx
  } // ky

  kxCou = kx0; // on commence au milieu
  kyCou = ky0;

} // etatInitial

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
function alea (mini,maxi,entier) {
// entrée : mini et maxi nombres, avec maxi > mini (non vérifié)
// rend un nombre théoriquement entre mini inclus et maxi exclu
// si 'entier' absent ou == false :
//   rend un flottant
// si 'entier' == true
//   mini et maxi doivent être des entiers
//   la valeur rendue est entière
  let x=mini + mrandom() * (maxi-mini);
  if (entier) return mfloor(x);
  return x;
} // alea

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
// gestion animation
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -


function clickCanvas(event) {

// parasite one Cell

  let kx = mround(event.offsetX / pasCarre)
  let ky = mround(event.offsetY / pasCarre)
  terrain[ky][kx] = alea(0, 4, true);
  dessinerXY (kx, ky);

} // clickCanvas

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  function enchainer() {

// Animation
    
    if (arretAnim) { // demande d'arrêt
      setTimeout(enchainer,100);
      return; // on attend
    }

    let debut = performance.now();
    do {
      avancer();
    } while (performance.now() - debut < 10);
    if (kxCou == -1) arretAnim = true;
    setTimeout(enchainer,10);
  } // enchainer

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
// début d'exécution

  {
    canv = document.createElement('canvas');
    canv.style.backgroundColor='#222';
    canv.style.position="absolute";
    canv.style.top="8px";
    canv.style.left="8px";
    canv.addEventListener('click',clickCanvas);
    document.body.appendChild(canv);
    ctx=canv.getContext('2d');
  } // création CANVAS

  dimensionner();

// initialisation de la table des couleurs
  tbCouleurs = ['#F00','#08F','#0F0','#FF0'];
  etatInitial();
  enchainer();

}); // window load listener
