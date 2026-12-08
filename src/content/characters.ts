import { HOURS } from '../engine/clock.ts'
import type { Character } from '../engine/persona.ts'

const routine = (...places: (string|null)[]): Character['schedule'] => {
  if (places.length !== HOURS.length) throw new Error('Incomplete daily routine')
  return Object.fromEntries(HOURS.map((hour,index)=>[hour,places[index]])) as Character['schedule']
}

// Private goals, knowledge and beliefs are authoring metadata, never rendered in the player directory.
export const characters: readonly Character[] = [
  {id:'anselm',name:'Abbot Anselm',role:'Abbot',publicGoal:'Preserve the unity and order of the abbey.',
    privateGoal:'Avoid scandal and unwarranted external intervention.',
    knowledge:['The bell failed to sound.'],beliefs:['A careful inquiry may preserve unity.'],
    relationships:{matthias:'Entrusted with sacred furnishings.',lukas:'A brother entrusted with limited inquiry.'},
    schedule:routine('chapel','chapel','chapter-house','chapter-house','cloister','chapter-house','chapel','chapel'),
    greeting:'Abbot Anselm regards you gravely. “Seek what can be established, Brother Lukas. Do not let suspicion outrun charity.”'},
  {id:'matthias',name:'Brother Matthias',role:'Sacristan',publicGoal:'Care for the sacred furnishings and preparations for worship.',
    privateGoal:'Confront the discrepancy in charitable grain records.',
    knowledge:['He delayed the bell.'],beliefs:['Disclosure could endanger the community.'],
    relationships:{anselm:'Accountable to the abbot.',lukas:'Wary of unsupported accusations.'},
    schedule:routine('chapel','chapel','sacristy','sacristy','cloister','sacristy','chapel','chapel'),
    greeting:'Brother Matthias lowers his voice. “There are matters that require care, brother. I have duties to attend to.”'},
  {id:'edmund',name:'Brother Edmund',role:'Scriptorium keeper',publicGoal:'Preserve manuscripts and accurate records.',
    privateGoal:'Protect the integrity of the abbey’s records.',
    knowledge:['The charitable grain register exists.'],beliefs:['Written records require careful interpretation.'],
    relationships:{lukas:'Assists with manuscripts.',anselm:'Reports on the records.'},
    schedule:routine('chapel','chapel','scriptorium','scriptorium','cloister','scriptorium','chapel','chapel'),
    greeting:'Brother Edmund sets aside his quill. “A written word may be accurate, or it may merely have been written. Remember the difference.”'},
  {id:'thomas',name:'Brother Thomas',role:'Novice',publicGoal:'Learn the Rule and fulfill his duties.',
    privateGoal:'Avoid disappointing the brothers who instruct him.',
    knowledge:['He has been pressured to repeat a false account.'],beliefs:['Disobedience may bring punishment.'],
    relationships:{matthias:'A senior brother.',anselm:'Superior of the community.'},
    schedule:routine('chapel','chapel','cloister','scriptorium','cloister','infirmary','chapel','chapel'),
    greeting:'Brother Thomas folds his hands. “Forgive me, brother. I am still learning what is expected of me.”'},
  {id:'gabriel',name:'Brother Gabriel',role:'Infirmarer',publicGoal:'Care for the sick and vulnerable.',
    privateGoal:'Keep vulnerable brothers from being neglected during the disturbance.',
    knowledge:['The infirmary requires supplies.'],beliefs:['Charity must inform the community’s response.'],
    relationships:{anselm:'Reports the needs of the infirmary.',thomas:'Sometimes assists with care.'},
    schedule:routine('infirmary','infirmary','infirmary','infirmary','infirmary','infirmary','chapel','infirmary'),
    greeting:'Brother Gabriel adjusts the blanket of a resting brother. “We must not forget those who depend upon us while we seek answers.”'},
  {id:'alaric',name:'Lord Alaric',role:'Secular patron',publicGoal:'Maintain the stability of his estates.',
    privateGoal:'Preserve his influence over the surrounding lands.',
    knowledge:['He is the abbey’s patron.'],beliefs:['The abbey depends on its patrons.'],
    relationships:{anselm:'Patronage and institutional obligations.'},
    schedule:routine(null,null,null,null,null,null,null,null),
    greeting:'The lord remains outside the abbey during this stage.'},
]
