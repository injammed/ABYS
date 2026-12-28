import {copyFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const dir=dirname(fileURLToPath(import.meta.resolve('three')))
for(const name of ['three.module.min.js','three.core.min.js'])copyFileSync(join(dir,name),join('out/eye-of-horizons',name))
copyFileSync(join(dir,'../LICENSE'),'out/eye-of-horizons/three-LICENSE.txt')
