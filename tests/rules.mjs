import { readFile } from 'node:fs/promises';
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {getDoc,deleteDoc,setDoc,doc,serverTimestamp} from 'firebase/firestore';
const host = process.env.FIRESTORE_EMULATOR_HOST;
if (!/^127\.0\.0\.1:\d+$/.test(host)) throw Error('Se requiere el emulador local de Firestore');
const rules = await readFile(new URL('../firestore.rules',import.meta.url),'utf8');
const env = await initializeTestEnvironment({projectId:'demo-aracnoteca',firestore:{rules,host:'127.0.0.1',port:Number(host.split(':')[1])}});
const guest = env.unauthenticatedContext().firestore();
const owner = env.authenticatedContext('prueba-a').firestore();
const other = env.authenticatedContext('prueba-b').firestore();
try {
    const snap = db => doc(db,'users/prueba-a/library/snapshot');
    const data = {schemaVersion:1,revision:1,library:{},updatedAt:serverTimestamp()};
    await assertFails(setDoc(snap(guest),data));
    await assertFails(setDoc(snap(other),data));
    await assertFails(setDoc(snap(owner),{...data,revision:5}));
    await assertSucceeds(setDoc(snap(owner),data));
    await assertSucceeds(getDoc(snap(owner)));
    await assertFails(getDoc(snap(other)));
    await assertFails(setDoc(snap(owner),data));
    await assertSucceeds(setDoc(snap(owner),{...data,revision:2}));
    await assertFails(deleteDoc(snap(owner)));
    console.log('OK biblioteca, identidad, revisión y borrado');
} finally { await env.cleanup(); }
