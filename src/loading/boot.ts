/** Runs ahead of the game's own script so that the load screen is up while that is still being read. */
import { mountLoader, remembered } from './loaders';
const box = document.getElementById('boot')!, l = mountLoader(box, remembered());
box.querySelector('.lmsg')!.id = 'bootmsg'; // the labs write their own messages here
(window as any).loader = l;
