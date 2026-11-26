import {createHash, randomUUID} from 'node:crypto';
import {link, mkdir, open, lstat, realpath, unlink} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {constants} from 'node:fs';
import {BoundaryError, LIMIT} from './backend.mjs';
import {SqliteReceiptStore} from './sqlite-receipts.mjs';
export class FileReceiptStore {
 constructor(root) {this.root = resolve(root); this.recentUris = new Set();}
 async init() {
  await mkdir(this.root, {recursive:true, mode:0o700});
  if ((await lstat(this.root)).isSymbolicLink() || await realpath(this.root) !== this.root) throw new BoundaryError('unsafe_receipt_directory');
  const stat = await lstat(this.root);
  if (process.platform !== 'win32' && (stat.mode & 0o077)) throw new BoundaryError('receipt_directory_must_be_private');
  // Reject unsupported storage before the server can admit an execution.
  await this.syncDirectory(false);
 }
 async syncDirectory(uncertain) {
  let directory;
  try {directory = await open(this.root, 'r'); await directory.sync();}
  catch {throw new BoundaryError(uncertain ? 'receipt_persistence_failed' : 'receipt_storage_durability_unavailable', uncertain);}
  finally {await directory?.close();}
 }
 async put(receipt) {
  const raw = JSON.stringify(receipt), digest = createHash('sha256').update(raw).digest('hex');
  if (Buffer.byteLength(raw) > LIMIT) throw new BoundaryError('receipt_too_large', true);
  const uri = `kujo-receipt://sha256/${digest}`;
  const path = join(this.root, `${digest}.json`);
  const temporary = join(this.root, `.receipt-${randomUUID()}.tmp`);
  let ownsTemporary=false;
  try {
   const fd = await open(temporary, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | constants.O_NOFOLLOW, 0o600);
   ownsTemporary=true;
   try {await fd.writeFile(raw);await fd.sync();}
   finally {await fd.close();}
   try {await link(temporary,path);}
   catch(error) {
    if(error.code!=='EEXIST')throw error;
    try {
     if(JSON.stringify(await this.read(uri))!==raw)throw new Error('mismatched receipt');
    } catch {
     throw new BoundaryError('receipt_integrity_failed',true);
    }
   }
  } catch(error) {
   if(error instanceof BoundaryError)throw error;
   throw new BoundaryError('receipt_persistence_failed',true);
  } finally {
   if(ownsTemporary)await unlink(temporary).catch(()=>{});
  }
  await this.syncDirectory(true);
  this.recentUris.delete(uri);this.recentUris.add(uri);
  if (this.recentUris.size > 32) this.recentUris.delete(this.recentUris.values().next().value);
  return uri;
 }
 // Bounded instance-local index, not a filesystem or cross-user search.
 async recent() {return [...this.recentUris].reverse();}
 async read(uri) {
  const match = /^kujo-receipt:\/\/sha256\/([a-f0-9]{64})$/.exec(uri);
  if (!match) throw new BoundaryError('invalid_receipt_reference');
  const fd = await open(join(this.root, `${match[1]}.json`), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
   const stat = await fd.stat(); if (!stat.isFile() || stat.size > LIMIT) throw new BoundaryError('invalid_receipt_file');
   const buffer=Buffer.allocUnsafe(stat.size+1);
   let size=0;
   while(size<buffer.length) {
    const {bytesRead}=await fd.read(buffer,size,buffer.length-size,null);
    if(bytesRead===0)break;
    size+=bytesRead;
   }
   if(size!==stat.size)throw new BoundaryError('receipt_integrity_failed');
   const raw=buffer.subarray(0,size);
   if (createHash('sha256').update(raw).digest('hex') !== match[1]) throw new BoundaryError('receipt_integrity_failed');
   return JSON.parse(raw.toString('utf8'));
  } finally {await fd.close();}
 }
}

// Both stores expose the same canonical bytes, reference and bounded index contract.
export const ReceiptStore=process.platform==='win32'?SqliteReceiptStore:FileReceiptStore;
