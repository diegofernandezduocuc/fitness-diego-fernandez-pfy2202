import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../', import.meta.url);
const fotos = JSON.parse(await readFile(new URL('src/data/fotografias.json', raiz), 'utf8'));
const carpeta = new URL('public/images/', raiz);
await mkdir(carpeta, { recursive: true });
let fallos = 0;
for (const foto of fotos) {
  try {
    const archivo = new URL(`${foto.id}.jpg`, carpeta);
    const existente = await readFile(archivo).catch(() => null);
    if (existente && existente[0] === 0xff && existente[1] === 0xd8) {
      console.log(`${foto.id}: fotografía local disponible`);
      continue;
    }
    const url = `https://images.pexels.com/photos/${foto.pexels}/pexels-photo-${foto.pexels}.jpeg?auto=compress&cs=tinysrgb&w=${foto.id === 'portada' ? 1920 : 960}`;
    const respuesta = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!respuesta.ok || !respuesta.headers.get('content-type')?.startsWith('image/')) throw new Error(`Respuesta HTTP ${respuesta.status}`);
    const datos = Buffer.from(await respuesta.arrayBuffer());
    if (datos[0] !== 0xff || datos[1] !== 0xd8) throw new Error('El recurso no es un JPEG.');
    await writeFile(archivo, datos);
    console.log(`${foto.id}: ${datos.length} bytes — ${fileURLToPath(archivo)}`);
  } catch (error) {
    fallos++;
    console.error(`${foto.id}: ${error.message}`);
  }
}
process.exitCode = fallos ? 1 : 0;
