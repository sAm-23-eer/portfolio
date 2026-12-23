// Public, site-specific salt. Keep it stable across deployments and devices.
const salt='sameerbharti.pages.dev:$(openssl rand -hex 16)'
export async function ownerToken(input){
 const password=input.trim()
 if(/[\r\n]/.test(password)||[...password].length<8||[...password].length>256)
  throw Error('Use one line with 8–256 characters.')
 // Existing randomly generated keys remain usable until the owner changes them.
 if(/^[a-f0-9]{64}$/.test(password))return password
 const bytes=new TextEncoder()
 const material=await crypto.subtle.importKey('raw',bytes.encode(password),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({
  name:'PBKDF2',salt:bytes.encode(salt),iterations:600000,hash:'SHA-256'
 },material,256)
 return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('')
}
