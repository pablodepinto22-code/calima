// Genera js/three.min.js: three.js recortado a lo que usa el juego (three-entrada.js) y con cuatro ahorros de procesador.
//   En una carpeta cualquiera: npm i three@0.187 esbuild
//   Desde la raíz del juego:   node scripts/three.mjs <esa carpeta> [salida.js]
//
// 1. Mallas quietas. three.js repasa en cada imagen, malla por malla, todos sus atributos por si alguien los ha tocado. La isla tiene más de mil mallas que nunca cambian.
// Una geometría con `quieta = 1` se sube, queda en 2 y ya no se repasa. Quien vaya a tocarla tiene que ponerla antes a 0 (js/sueltas.js). Las marca js/quieto.js.
// 2. Valores comunes. Los que comparten todos los materiales (`comun`, js/materiales.js) se mandan una vez por programa y dibujado, no una por material.
// 3. Lista de lo que se ve. Un grupo con `vistas` se recorre por esa lista en vez de por todos sus hijos (js/tapados.js). La isla tiene 2.700 y se dibujan unos 120.
// 4. Los datos que three.js guarda de cada material y textura van en el propio objeto (`__gl`), no en un WeakMap: se consultan mil veces por imagen. Vale para un solo WebGLRenderer, que es lo que hay.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url)), [carpeta, salida = join(AQUI, '..', 'js', 'three.min.js')] = process.argv.slice(2);
if (!carpeta) { console.error('Falta la carpeta donde están three y esbuild'); process.exit(1); }
const esbuild = createRequire(join(resolve(carpeta), 'package.json'))('esbuild'), LISO = process.env.LISO; // LISO=1: sin retoques, para comparar con el original
const CAMBIOS = [
  // Al darse de alta (o de nuevo, si se perdió el contexto) hay que subirla
  [`		geometry.addEventListener( 'dispose', onGeometryDispose );

		geometries[ geometry.id ] =`, `		geometry.addEventListener( 'dispose', onGeometryDispose );

		if ( geometry.quieta === 2 ) geometry.quieta = 1;

		geometries[ geometry.id ] =`],
  [`		if ( updateMap.get( buffergeometry ) !== frame ) {

			geometries.update( buffergeometry );

			updateMap.set( buffergeometry, frame );`, `		if ( buffergeometry.quieta !== 2 && updateMap.get( buffergeometry ) !== frame ) {

			geometries.update( buffergeometry );

			updateMap.set( buffergeometry, frame );

			if ( buffergeometry.quieta === 1 ) buffergeometry.quieta = 2;`],
  // Su lista de atributos en la gráfica (VAO) tampoco cambia una vez hecha
  [`		updateBuffers = needsUpdate( object, geometry, program, index );`, `		if ( geometry.quieta === 2 && state.lista === true && ! forceUpdate ) return;

		updateBuffers = needsUpdate( object, geometry, program, index );`],
  [`				gl.bindBuffer( gl.ELEMENT_ARRAY_BUFFER, attributes.get( index ).buffer );

			}

		}
`, `				gl.bindBuffer( gl.ELEMENT_ARRAY_BUFFER, attributes.get( index ).buffer );

			}

		}

		state.lista = true;
`],
  [`	static upload( gl, seq, values, textures ) {
`, `	// Separa los valores comunes de los propios del material. Si dos materiales con el mismo programa no usan el mismo valor común, deja de serlo para todos
	static separar( seq, values ) {

		for ( const u of seq ) {

			const v = values[ u.id ], de = v.comun === true ? v : null;

			if ( u.de === undefined ) u.de = de;
			else if ( u.de !== de && u.de !== null ) {

				u.de = null;
				WebGLUniforms.corte ++;

			}

		}

		seq.propios = seq.filter( u => u.de === null );
		seq.comunes = seq.filter( u => u.de !== null );
		seq.corte = WebGLUniforms.corte;

	}

	static upload( gl, seq, values, textures ) {

		if ( seq.corte !== WebGLUniforms.corte ) WebGLUniforms.separar( seq, values );

		const c = seq.comunes;

		if ( c.length > 0 && c[ 0 ].vuelta !== WebGLUniforms.vuelta ) {

			c[ 0 ].vuelta = WebGLUniforms.vuelta;

			for ( let i = 0, n = c.length; i !== n; ++ i ) c[ i ].setValue( gl, c[ i ].de.value, textures );

		}

		seq = seq.propios;
`],
  [`function WebGLUniformsGroups( gl, info, capabilities, state ) {`, `WebGLUniforms.vuelta = 0;
WebGLUniforms.corte = 0;

function WebGLUniformsGroups( gl, info, capabilities, state ) {`],
  [`		this.render = function ( scene, camera ) {
`, `		this.render = function ( scene, camera ) {

			WebGLUniforms.vuelta ++;
`],
  ...['			projectObject( children[ i ], camera, groupOrder, sortObjects );', '		renderObject( children[ i ], camera, shadowCamera, light, layers, type );'].map(fin => { const t = fin.match(/^\t+/)[0], cola = `

${t}for ( let i = 0, l = children.length; i < l; i ++ ) {

	${fin}`; return [`const children = object.children;${cola}`, `const children = object.vistas || object.children;${cola}`]; }),
  [`	let properties = new WeakMap();

	function has( object ) {

		return properties.has( object );

	}

	function get( object ) {

		let map = properties.get( object );

		if ( map === undefined ) {

			map = {};
			properties.set( object, map );

		}

		return map;

	}

	function remove( object ) {

		properties.delete( object );

	}

	function update( object, key, value ) {

		properties.get( object )[ key ] = value;

	}

	function dispose() {

		properties = new WeakMap();

	}`, `	let sello = ++ WebGLProperties.sello; // si se pierde el contexto se empieza otro: lo apuntado con uno anterior no vale

	function has( object ) {

		return object.__gl !== undefined && object.__gl.sello >= sello;

	}

	function get( object ) {

		const map = object.__gl;

		return map !== undefined && map.sello >= sello ? map : ( object.__gl = { sello } );

	}

	function remove( object ) {

		object.__gl = undefined;

	}

	function update( object, key, value ) {

		get( object )[ key ] = value;

	}

	function dispose() {

		sello = ++ WebGLProperties.sello;

	}`],
  [`function WebGLProperties() {`, `WebGLProperties.sello = 0;

function WebGLProperties() {`],
];
const retoque = { name: 'ahorros', setup(b) { b.onLoad({ filter: /three\.module\.js$/ }, async ({ path }) => {
  let s = await readFile(path, 'utf8'); for (const [a, c] of LISO ? [] : CAMBIOS) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`three.js ha cambiado: el texto aparece ${n} veces\n${a}`); s = s.replace(a, () => c); } return { contents: s, loader: 'js' };
}); } };
await esbuild.build({ entryPoints: [join(AQUI, 'three-entrada.js')], bundle: true, format: 'esm', minify: true, outfile: salida, nodePaths: [join(resolve(carpeta), 'node_modules')], plugins: [retoque], logLevel: 'info' });
