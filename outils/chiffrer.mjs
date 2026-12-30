// node outils/chiffrer.mjs cles.json [resultats.json]
// cles.json (NE JAMAIS le mettre sur GitHub) : [{"n":1,"cat":"…","cle":"…"}]
// resultats.json : {"1":{"nom":"…","titre":"…","video":"chemin.mp4","photo":"chemin.jpg"}}
import {readFileSync as lit, writeFileSync as ecrit, mkdirSync} from "node:fs";
import {createHash, randomBytes, createCipheriv} from "node:crypto";
const [,, fc, fr] = process.argv, cles = JSON.parse(lit(fc)), res = fr ? JSON.parse(lit(fr)) : {};
const MIME = {mp4:"video/mp4", m4v:"video/mp4", mov:"video/quicktime", webm:"video/webm", jpg:"image/jpeg", jpeg:"image/jpeg", png:"image/png"};
const type = f => { const t = MIME[f.split(".").pop().toLowerCase()]; if(!t) throw new Error("Format non prévu : " + f); return t; };
for(const d of "dvp") mkdirSync(d, {recursive:true});
for(const {n, cat, cle} of cles){
  if(fr && !res[n]) continue;
  const k = createHash("sha256").update(cle).digest();
  const met = (chemin, data) => { const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", k, iv); ecrit(chemin, Buffer.concat([iv, c.update(data), c.final(), c.getAuthTag()])); };
  const r = res[n] || {}, d = {cat};
  if(r.nom) Object.assign(d, {nom:r.nom, titre:r.titre});
  if(r.video){ d.video = type(r.video); met("v/"+n, lit(r.video)); }
  if(r.photo){ d.photo = type(r.photo); met("p/"+n, lit(r.photo)); }
  met("d/"+n, Buffer.from(JSON.stringify(d).padEnd(400)));   // même taille pour toutes les fiches
}
